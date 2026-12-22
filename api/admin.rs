use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use bhap_growth::{auth, pool};
use http_body_util::{BodyExt, Limited};
use ring::{
    digest::{SHA256, digest},
    pbkdf2,
    rand::{SecureRandom, SystemRandom},
};
use serde_json::{Value, json};
use sqlx::PgPool;
use std::{env, num::NonZeroU32};
use vercel_runtime::{Error, Request, Response, run, service_fn};

const SESSION_NAME: &str = "__Secure-bhap-admin";
const SESSION_SECONDS: i32 = 8 * 60 * 60;
const BAD_CREDENTIALS: &str = "Email atau kata sandi admin salah.";

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

fn reply(status: u16, data: Value) -> Response<Value> {
    Response::builder()
        .status(status)
        .header("cache-control", "private, no-store")
        .body(data)
        .expect("Valid admin response")
}

fn error_reply(status: u16, message: &str) -> Response<Value> {
    reply(status, json!({"error":message}))
}

fn cookie(value: &str, lifetime: i32) -> String {
    format!(
        "{SESSION_NAME}={value}; Path=/api/admin; Secure; HttpOnly; SameSite=Strict; Max-Age={lifetime}"
    )
}

fn session_token(req: &Request) -> Option<String> {
    let mut cookies = req
        .headers()
        .get_all("cookie")
        .iter()
        .filter_map(|header| header.to_str().ok())
        .flat_map(|header| header.split(';'))
        .filter_map(|part| part.trim().split_once('='))
        .filter(|(name, _)| *name == SESSION_NAME);
    let token = cookies.next()?.1;
    if cookies.next().is_some()
        || token.len() != 43
        || !token
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
    {
        return None;
    }
    Some(token.into())
}

fn password_valid(password: &[u8], credentials: &str) -> Result<bool, Error> {
    let (salt, expected) = credentials.split_once('.').ok_or("Invalid admin hash")?;
    let salt = URL_SAFE_NO_PAD.decode(salt)?;
    let expected = URL_SAFE_NO_PAD.decode(expected)?;
    if salt.len() != 16 || expected.len() != 32 {
        return Err("Invalid admin hash".into());
    }
    Ok(pbkdf2::verify(
        pbkdf2::PBKDF2_HMAC_SHA256,
        NonZeroU32::new(600_000).unwrap(),
        &salt,
        password,
        &expected,
    )
    .is_ok())
}

async fn login(
    db: &PgPool,
    input: &Value,
    admin_email: &str,
    credentials: &str,
) -> Result<Response<Value>, Error> {
    let email = input["email"].as_str().unwrap_or("").trim();
    let password = input["password"].as_str().unwrap_or("");
    if !email.eq_ignore_ascii_case(admin_email) || password.is_empty() || password.len() > 256 {
        return Ok(error_reply(401, BAD_CREDENTIALS));
    }
    let mut tx = db.begin().await?;
    let attempts: Option<i32> = sqlx::query_scalar(
        "update bhap.admin_login_limit set
            attempts=case when starts_at<=now()-interval '15 minutes' then 1 else attempts+1 end,
            starts_at=case when starts_at<=now()-interval '15 minutes' then now() else starts_at end
         where id and (attempts<8 or starts_at<=now()-interval '15 minutes') returning attempts",
    )
    .fetch_optional(&mut *tx)
    .await?;
    if attempts.is_none() {
        return Ok(error_reply(
            429,
            "Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.",
        ));
    }
    let password = password.as_bytes().to_vec();
    let hash = credentials.to_owned();
    if !tokio::task::spawn_blocking(move || password_valid(&password, &hash)).await?? {
        tx.commit().await?;
        return Ok(error_reply(401, BAD_CREDENTIALS));
    }
    let mut random = [0u8; 32];
    SystemRandom::new()
        .fill(&mut random)
        .map_err(|_| "Unable to generate session")?;
    let token = URL_SAFE_NO_PAD.encode(random);
    let token_hash = digest(&SHA256, token.as_bytes());
    let tag = digest(&SHA256, credentials.as_bytes());
    sqlx::query("delete from bhap.admin_sessions where expires_at<=now() or credential_tag<>$1")
        .bind(tag.as_ref())
        .execute(&mut *tx)
        .await?;
    sqlx::query("insert into bhap.admin_sessions values ($1, $2, now()+make_interval(secs => $3))")
        .bind(token_hash.as_ref())
        .bind(tag.as_ref())
        .bind(SESSION_SECONDS)
        .execute(&mut *tx)
        .await?;
    sqlx::query("update bhap.admin_login_limit set attempts=0,starts_at=now() where id")
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    let mut response = reply(200, json!({"authenticated":true}));
    response
        .headers_mut()
        .insert("set-cookie", cookie(&token, SESSION_SECONDS).parse()?);
    Ok(response)
}

async fn handler(req: Request) -> Result<Response<Value>, Error> {
    Ok(match dispatch(req).await {
        Ok(response) => response,
        Err(_) => error_reply(503, "Halaman admin sedang tidak tersedia."),
    })
}

async fn dispatch(req: Request) -> Result<Response<Value>, Error> {
    if req.method() != "POST" || !auth::same_origin(&req) {
        return Ok(error_reply(403, "Permintaan tidak diizinkan."));
    }
    let token = session_token(&req);
    let body = Limited::new(req.into_body(), 4096)
        .collect()
        .await?
        .to_bytes();
    let input: Value = serde_json::from_slice(&body)?;
    let op = input["op"].as_str().unwrap_or_default();
    let credentials = env::var("BHAP_PANEL_PASSWORD_HASH")?;
    let email = env::var("BHAP_PANEL_EMAIL")?;
    let db = pool().await?;
    if op == "login" {
        return login(db, &input, &email, &credentials).await;
    }
    let Some(token) = token else {
        return Ok(error_reply(401, "Silakan masuk ke akun admin."));
    };
    let token_hash = digest(&SHA256, token.as_bytes());
    let tag = digest(&SHA256, credentials.as_bytes());
    let session_exists: bool = sqlx::query_scalar(
        "select exists(select from bhap.admin_sessions where token_hash=$1 and credential_tag=$2 and expires_at>now())",
    )
    .bind(token_hash.as_ref()).bind(tag.as_ref()).fetch_one(db).await?;
    if !session_exists {
        return Ok(error_reply(401, "Sesi admin berakhir. Silakan masuk lagi."));
    }
    match op {
        "members" => {
            let members: Value = sqlx::query_scalar(
                "select jsonb_agg(jsonb_build_object('id',id,'name',name,'email',email) order by id) from bhap.members",
            )
            .fetch_one(db).await?;
            Ok(reply(200, json!({"members":members})))
        }
        "invite" => {
            let id = input["member"].as_i64().filter(|id| (1..=7).contains(id));
            let proposed = input["email"]
                .as_str()
                .unwrap_or("")
                .trim()
                .to_ascii_lowercase();
            let valid = proposed.len() <= 254
                && proposed.split_once('@').is_some_and(|(name, domain)| {
                    !name.is_empty() && !domain.contains('@') && domain.contains('.')
                })
                && !proposed.chars().any(char::is_whitespace)
                && !email.eq_ignore_ascii_case(&proposed);
            let Some(id) = id.filter(|_| valid) else {
                return Ok(error_reply(400, "Masukkan email anggota yang valid."));
            };
            let result = sqlx::query("update bhap.members set email=$1 where id=$2")
                .bind(&proposed)
                .bind(id as i32)
                .execute(db)
                .await;
            match result {
                Ok(_) => Ok(reply(200, json!({"saved":true}))),
                Err(sqlx::Error::Database(error)) if error.is_unique_violation() => Ok(
                    error_reply(409, "Email ini sudah terdaftar untuk anggota lain."),
                ),
                Err(error) => Err(error.into()),
            }
        }
        "logout" => {
            sqlx::query("delete from bhap.admin_sessions where token_hash=$1")
                .bind(token_hash.as_ref())
                .execute(db)
                .await?;
            let mut response = reply(200, json!({"authenticated":false}));
            response
                .headers_mut()
                .insert("set-cookie", cookie("", 0).parse()?);
            Ok(response)
        }
        _ => Ok(error_reply(404, "Aksi admin tidak tersedia.")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn password_verification_uses_the_configured_salt() {
        let salt = [0x42; 16];
        let mut expected = [0; 32];
        pbkdf2::derive(
            pbkdf2::PBKDF2_HMAC_SHA256,
            NonZeroU32::new(600_000).unwrap(),
            &salt,
            b"test-only-password",
            &mut expected,
        );
        let config = format!(
            "{}.{}",
            URL_SAFE_NO_PAD.encode(salt),
            URL_SAFE_NO_PAD.encode(expected)
        );
        assert!(password_valid(b"test-only-password", &config).unwrap());
        assert!(!password_valid(b"wrong", &config).unwrap());
    }
}
