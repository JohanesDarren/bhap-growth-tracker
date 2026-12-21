use sqlx::{PgPool, postgres::PgPoolOptions};
use std::env;
use tokio::sync::OnceCell;
use vercel_runtime::Error;
pub mod report;
static POOL: OnceCell<PgPool> = OnceCell::const_new();
pub static HTTP: std::sync::LazyLock<reqwest::Client> =
    std::sync::LazyLock::new(reqwest::Client::new);

pub async fn pool() -> Result<&'static PgPool, Error> {
    POOL.get_or_try_init(|| async {
        Ok(PgPoolOptions::new()
            .max_connections(3)
            .connect(&env::var("DATABASE_URL")?)
            .await?)
    })
    .await
}
