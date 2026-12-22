use sqlx::{PgPool, postgres::PgPoolOptions};
use std::env;
use tokio::sync::OnceCell;
use vercel_runtime::Error;
pub mod auth;
mod database;
pub mod report;
static POOL: OnceCell<PgPool> = OnceCell::const_new();
pub static HTTP: std::sync::LazyLock<reqwest::Client> =
    std::sync::LazyLock::new(reqwest::Client::new);

pub async fn pool() -> Result<&'static PgPool, Error> {
    POOL.get_or_try_init(|| async {
        let db = PgPoolOptions::new()
            .max_connections(3)
            .connect(&env::var("DATABASE_URL")?)
            .await?;
        if let Ok(email) = env::var("BHAP_DARREN_EMAIL").or_else(|_| env::var("BHAP_ADMIN_EMAIL")) {
            database::initialize(&db, &email).await?;
        }
        Ok(db)
    })
    .await
}
