use base64::{Engine, engine::general_purpose::STANDARD};
use bhap_growth::{HTTP, pool, report};
use serde_json::{Value, json};
use sqlx::PgPool;
use std::env;
use vercel_runtime::{Error, Request, run, service_fn};
#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}
async fn handler(req: Request) -> Result<Value, Error> {
    let secret = env::var("CRON_SECRET")?;
    let auth = req
        .headers()
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if secret.is_empty() || auth != format!("Bearer {secret}") {
        return Err("Akses ditolak".into());
    }
    dispatch(pool().await?).await
}
async fn dispatch(db: &PgPool) -> Result<Value, Error> {
    sqlx::query("select bhap.prepare_reports()")
        .execute(db)
        .await?;
    let key = env::var("RESEND_API_KEY")?;
    let from = env::var("REPORT_FROM")?;
    let mut sent = 0;
    loop {
        let mut tx = db.begin().await?;
        let job=sqlx::query_as::<_,(i32,String,String,Value,String)>(
            "select d.member,d.period,d.ending::text,d.snapshot,m.email from bhap.deliveries d join bhap.members m on m.id=d.member where not d.sent and m.email is not null order by d.ending,d.member limit 1 for update of d skip locked"
        ).fetch_optional(&mut *tx).await?;
        let Some((id, period, end, snapshot, to)) = job else {
            break;
        };
        let monthly = period == "month";
        let title = if monthly {
            "Laporan bulanan"
        } else {
            "Rekap mingguan"
        };
        let mut mail = json!({"from":from,"to":[to],"subject":format!("{title} BHAP · {end}"),"text":if monthly {format!("Laporan bulanan sampai {end} tersedia pada lampiran PDF dan dashboard BHAP.")} else { report::description(&snapshot) }});
        if monthly {
            mail["attachments"] = json!([{"filename":format!("BHAP-{end}.pdf"),"content":STANDARD.encode(report::pdf(&snapshot))}]);
        }
        HTTP.post("https://api.resend.com/emails")
            .bearer_auth(&key)
            .header("Idempotency-Key", format!("bhap-{id}-{period}-{end}"))
            .json(&mail)
            .send()
            .await?
            .error_for_status()?;
        sqlx::query("update bhap.deliveries set sent=true where member=$1 and period=$2 and ending=$3::text::date")
          .bind(id).bind(period).bind(end).execute(&mut *tx).await?;
        tx.commit().await?;
        sent += 1;
    }
    Ok(json!({"sent":sent}))
}
