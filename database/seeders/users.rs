use laravel::db::seeder;

use crate::models::User;

#[seeder]
pub async fn users() -> laravel::Result<()> {
    User::factory().count(10).create().await?;

    Ok(())
}
