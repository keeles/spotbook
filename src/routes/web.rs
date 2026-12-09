use laravel::prelude::*;
use laravel::{auth::RedirectIfAuthenticated, http::middleware::PreventRequestForgery};

use crate::http::handlers::{spots, users, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    // spots
    route.get("/spots", spots::index);
    route.get("/spots/{spot}", spots::get);

    //users
    route.get("/homies", users::index);
    route.get("/homies/{user}", users::get);
    route.get("/spots/new", spots::new);

    // auth
    route.post("/logout", users::logout);
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", users::show_login);
        route.post("/login", users::login);
        route.get("/register", users::show_register);
        route.post("/register", users::store);
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
