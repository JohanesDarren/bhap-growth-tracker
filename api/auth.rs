use bhap_growth::{auth, pool};
use http_body_util::{BodyExt, Limited};
use reqwest::Url;
use serde_json::{Value, json};
use vercel_runtime::{Error, Request, Response, run, service_fn};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

fn reply(status: u16, data: Value) -> Response<Value> {
    Response::builder()
        .status(status)
        .header("cache-control", "private, no-store")
        .body(data)
        .expect("Valid auth response")
}

async fn handler(req: Request) -> Result<Response<Value>, Error> {
    match authenticate(req).await {
        Ok(response) => Ok(response),
        Err(_) => Ok(reply(
            503,
            json!({"error":"Layanan login sedang tidak tersedia."}),
        )),
    }
}

async fn authenticate(mut req: Request) -> Result<Response<Value>, Error> {
    let url = Url::parse(&format!("http://localhost{}", req.uri()))?;
    let query = url
        .query_pairs()
        .collect::<std::collections::HashMap<_, _>>();
    let action = query.get("action").map(|s| s.as_ref()).unwrap_or("");
    let (endpoint, data) = if action == "session" && req.method() == "GET" {
        ("get-session", None)
    } else {
        if req.method() != "POST" || !auth::same_origin(&req) {
            return Ok(reply(
                403,
                json!({"error":"Permintaan login tidak diizinkan."}),
            ));
        }
        let body = Limited::new(req.body_mut(), 4096)
            .collect()
            .await?
            .to_bytes();
        let input: Value = serde_json::from_slice(&body)?;
        let home = auth::origin() + "/";
        match action {
            "google" => (
                "sign-in/social",
                Some(
                    json!({"provider":"google","callbackURL":home,"errorCallbackURL":home+"?login_error=google","disableRedirect":true}),
                ),
            ),
            "logout" => ("sign-out", Some(json!({}))),
            "signin" | "signup" => {
                let email = input["email"]
                    .as_str()
                    .unwrap_or("")
                    .trim()
                    .to_ascii_lowercase();
                let password = input["password"].as_str().unwrap_or("");
                if email.is_empty() || email.len() > 254 || password.is_empty() {
                    return Ok(reply(400, json!({"error":"Isi email dan kata sandi."})));
                }
                let name: Option<String> =
                    sqlx::query_scalar("select name from bhap.members where email=$1")
                        .bind(&email)
                        .fetch_optional(pool().await?)
                        .await?;
                let Some(name) = name else {
                    return Ok(reply(
                        403,
                        json!({"error":"Email belum terdaftar sebagai anggota BHAP."}),
                    ));
                };
                let endpoint = if action == "signup" {
                    "sign-up/email"
                } else {
                    "sign-in/email"
                };
                (
                    endpoint,
                    Some(json!({"email":email,"password":password,"name":name,"callbackURL":home})),
                )
            }
            _ => return Ok(reply(404, json!({"error":"Aksi login tidak tersedia."}))),
        }
    };
    let verifier = if action == "session" {
        query.get("verifier").map(|s| s.as_ref())
    } else {
        None
    };
    let cookie_header = auth::cookies(&req);
    if action == "session" && verifier.is_none() && cookie_header.is_empty() {
        return Ok(reply(200, json!({"authenticated":false})));
    }
    let upstream = auth::upstream(&cookie_header, endpoint, verifier, data.as_ref()).await?;
    let status = upstream.status();
    let provider_url = upstream.url().clone();
    let cookies = upstream
        .headers()
        .get_all("set-cookie")
        .iter()
        .filter_map(auth::first_party_cookie)
        .collect::<Vec<_>>();
    let value: Value = upstream.json().await.unwrap_or(Value::Null);
    let result = if !status.is_success() {
        let error = match action {
            "google" => "Login Google belum tersedia. Periksa konfigurasi Neon Auth.",
            "signin" => {
                "Email atau kata sandi tidak dapat digunakan. Pastikan email sudah diverifikasi."
            }
            _ => "Permintaan login gagal. Silakan coba lagi.",
        };
        json!({"error":error})
    } else {
        match action {
            "google" => {
                let destination = value["url"]
                    .as_str()
                    .and_then(|value| Url::parse(value).ok());
                let Some(destination) = destination.filter(|url| {
                    url.username().is_empty()
                        && url.password().is_none()
                        && (url.origin().ascii_serialization() == "https://accounts.google.com"
                            || (url.origin() == provider_url.origin()
                                && url.path() == format!("{}/init", provider_url.path())))
                }) else {
                    return Ok(reply(
                        502,
                        json!({"error":"Tautan login Google tidak valid."}),
                    ));
                };
                json!({"url":destination.as_str()})
            }
            "session" => json!({"authenticated":auth::verified_email(&value).is_some()}),
            _ => json!({}),
        }
    };
    let mut response = reply(status.as_u16(), result);
    for cookie in cookies {
        response.headers_mut().append("set-cookie", cookie);
    }
    Ok(response)
}
