mod spots;
mod users;

use laravel::db::seeder;
pub use spots::spots;
pub use users::users;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    users().await?;
    spots().await?;

    Ok(())
}
