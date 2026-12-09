use laravel::auth::Authenticate;
use laravel::prelude::*;
use laravel::{auth::RedirectIfAuthenticated, http::middleware::PreventRequestForgery};

use crate::http::handlers::{images, spots, users, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    // spots
    route.get("/spots", spots::index);
    route.get("/spots/{spot}", spots::get);

    //users
    route.get("/homies", users::index);
    route.get("/homies/{user}", users::get);

    // auth
    route.post("/logout", users::logout);

    // protected
    route.middleware(Authenticate).group(|route| {
        route.post("/uploads", images::upload);
        route.post("/spots", spots::store);
        route.get("/spots/new", spots::new);
    });

    // hidden if logged in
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
