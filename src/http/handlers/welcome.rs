use laravel::inertia::{self, Page, props};

use crate::models::{Spot, User};

pub async fn show() -> Page {
    let users = User::query()
        .order_by(User::created_at.desc())
        .limit(6)
        .get()
        .await
        .unwrap_or_default();

    let spots = Spot::query()
        .order_by(Spot::created_at.desc())
        .limit(3)
        .get()
        .await
        .unwrap_or_default();

    inertia::render("Welcome", props! { users, spots })
}
