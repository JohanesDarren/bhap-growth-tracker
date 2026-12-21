use base64::{Engine, engine::general_purpose::STANDARD};
use bhap_growth::{HTTP, pool, report};
use http_body_util::{BodyExt, Limited};
use serde_json::{Value, json};
use std::env;

use vercel_runtime::{Error, Request, run, service_fn};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

async fn handler(req: Request) -> Result<Value, Error> {
    let auth = req
        .headers()
        .get("authorization")
        .and_then(|h| h.to_str().ok())
        .unwrap_or("")
        .to_owned();
    let url = env::var("SUPABASE_URL")?;
    let key = env::var("SUPABASE_ANON_KEY")?;
    if req.method() == "GET" {
        return Ok(json!({"url":url,"key":key}));
    }
    if req.method() != "POST" || !auth.starts_with("Bearer ") {
        return Ok(json!({"error":"Silakan masuk."}));
    }
    let user = HTTP
        .get(format!("{url}/auth/v1/user"))
        .header("apikey", key)
        .header("authorization", auth)
        .send()
        .await?;
    if !user.status().is_success() {
        return Ok(json!({"error":"Sesi berakhir. Silakan masuk lagi."}));
    }
    let profile: Value = user.json().await?;
    let Some(email) = profile["email"]
        .as_str()
        .filter(|_| profile["email_confirmed_at"].is_string())
    else {
        return Ok(json!({"error":"Verifikasi email Anda terlebih dahulu."}));
    };
    let bytes = Limited::new(req.into_body(), 16384)
        .collect()
        .await?
        .to_bytes();
    let payload: Value = serde_json::from_slice(&bytes)?;
    let data = sqlx::query_scalar::<_, Value>("select bhap.action($1,$2)")
        .bind(email)
        .bind(&payload)
        .fetch_one(pool().await?)
        .await;
    match data {
        Ok(v) if payload["op"] == "report" => Ok(json!({"pdf":STANDARD.encode(report::pdf(&v))})),
        Ok(v) => Ok(v),
        Err(sqlx::Error::Database(e)) if e.code().as_deref() == Some("P0001") => {
            Ok(json!({"error":e.message()}))
        }
        Err(sqlx::Error::Database(e)) if e.code().as_deref() == Some("P0002") => {
            Ok(json!({"error":"Akun atau catatan belum terdaftar."}))
        }
        Err(_) => Ok(json!({"error":"Permintaan gagal disimpan atau dimuat."})),
    }
}
