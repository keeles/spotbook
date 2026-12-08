use laravel::db::seeder;

use crate::models::{Spot, User};

#[seeder]
pub async fn spots() -> laravel::Result<()> {
    let user = User::factory().create().await?;

    Spot::factory().count(10).for_(Spot::user, &user).create().await?;

    Ok(())
}
