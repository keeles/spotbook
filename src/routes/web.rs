use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{spots, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/spots", spots::index);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
