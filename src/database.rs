use sqlx::PgPool;
use vercel_runtime::Error;

const MIGRATIONS: &[&str] = &[
    include_str!("../db/001_tracker.sql"),
    include_str!("../db/002_actions.sql"),
    include_str!("../db/004_reflections_wake.sql"),
    include_str!("../db/005_member_activity.sql"),
    include_str!("../db/006_sleep_duration.sql"),
];

pub async fn initialize(db: &PgPool, darren_email: &str) -> Result<(), Error> {
    let email = darren_email.trim().to_ascii_lowercase();
    if !email.contains('@') {
        return Err("Email Darren tidak valid".into());
    }
    let mut tx = db.begin().await?;
    sqlx::query("select pg_advisory_xact_lock(614003741)")
        .execute(&mut *tx)
        .await?;
    let schema_exists: bool = sqlx::query_scalar("select to_regnamespace('bhap') is not null")
        .fetch_one(&mut *tx)
        .await?;
    if !schema_exists {
        for migration in MIGRATIONS {
            let sql = migration
                .trim()
                .strip_prefix("begin;")
                .and_then(|script| script.strip_suffix("commit;"))
                .ok_or("Format migrasi BHAP tidak valid")?;
            sqlx::Executor::execute(&mut *tx, sql).await?;
        }
    }
    let schema_ready: bool = sqlx::query_scalar(
        "select to_regclass('bhap.sleep_nights') is not null
            and to_regprocedure('bhap.action(text,jsonb)') is not null",
    )
    .fetch_one(&mut *tx)
    .await?;
    if !schema_ready {
        return Err("Skema BHAP yang ada belum lengkap".into());
    }
    let separate_admin: bool =
        sqlx::query_scalar("select to_regclass('bhap.admin_sessions') is not null")
            .fetch_one(&mut *tx)
            .await?;
    if !separate_admin {
        let sql = include_str!("../db/007_separate_admin.sql")
            .trim()
            .strip_prefix("begin;")
            .and_then(|script| script.strip_suffix("commit;"))
            .ok_or("Format migrasi admin BHAP tidak valid")?;
        sqlx::Executor::execute(&mut *tx, sql).await?;
    }
    let changed = sqlx::query(
        "update bhap.members as m set email=$1
         where m.id=4 and m.email is null and m.name='Darren'
           and not exists (select from bhap.members where email=$1)",
    )
    .bind(email)
    .execute(&mut *tx)
    .await?;
    let records: i64 = sqlx::query_scalar(
        "select (select count(*) from bhap.entries) + (select count(*) from bhap.reflections)",
    )
    .fetch_one(&mut *tx)
    .await?;
    tx.commit().await?;
    eprintln!(
        "BHAP database checked: new_schema={}, darren_seeded={}, tracker_records={records}",
        !schema_exists,
        changed.rows_affected() == 1,
    );
    Ok(())
}
