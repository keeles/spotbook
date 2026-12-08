use laravel::inertia::{self, Page, props};

use crate::models::User;

pub async fn index() -> Page {
    // if no users, oh well just show nothing and handle in front-end
    let users = User::all().await.unwrap_or_default();

    inertia::render("Users", props! { users => users })
}

pub async fn get(user: User) -> Page {
    inertia::render("User", props! { user })
}
