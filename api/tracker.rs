use base64::{Engine, engine::general_purpose::STANDARD};
use bhap_growth::{auth, pool, report};
use http_body_util::{BodyExt, Limited};
use serde_json::{Value, json};

use vercel_runtime::{Error, Request, run, service_fn};

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

async fn handler(req: Request) -> Result<Value, Error> {
    if req.method() == "GET" {
        pool().await?;
        return Ok(json!({"database":"ready"}));
    }
    if req.method() != "POST" || !auth::same_origin(&req) {
        return Ok(json!({"error":"Permintaan tidak diizinkan."}));
    }
    let Some(email) = auth::identity(&auth::cookies(&req)).await? else {
        return Ok(json!({"error":"Silakan masuk dengan email terverifikasi."}));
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
