use laravel::{
    auth::Auth,
    hash::Password,
    inertia::{self, Inertia, Page, props},
    model::create,
    prelude::*,
};

use crate::{http::handlers::welcome, models::User};

pub async fn index() -> Page {
    // if no users, oh well just show nothing and handle in front-end
    let users = User::all().await.unwrap_or_default();

    inertia::render("Users", props! { users => users })
}

pub async fn get(user: User) -> Page {
    inertia::render("User", props! { user })
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn show_register() -> Page {
    inertia::render("auth/Register", props! {})
}

#[laravel::input(fills = User)]
#[validate(anyone)]
pub struct NewUser {
    #[validate(required, max_length(255), unique(User::name))]
    name: String,
    #[validate(required)]
    email: String,
    #[validate(required)]
    password: Password,
}

pub async fn store(auth: Auth<User>, request: Request) -> laravel::Result<Redirect> {
    let user: NewUser = request.parse()?;
    let new_user = create!(User { ..user }).await?;

    auth.login(&new_user).await?;
    Ok(Redirect::intended(welcome::show, ()))
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

pub async fn login(auth: Auth<User>, form: Valid<Login>) -> laravel::Result<Redirect> {
    auth.attempt(&form.email, &form.password)
        .remember(form.remember)
        .await?;

    Ok(Redirect::intended(welcome::show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;

    inertia.clear_history();

    Ok(Redirect::to("/"))
}
