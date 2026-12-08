use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{spots, users, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/spots", spots::index);
    route.get("/spots/{spot}", spots::get);
    route.get("/homies", users::index);
    route.get("/homies/{user}", users::get);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
