use laravel::{
    http::Redirect,
    inertia::{self, Page, props},
    model::create,
    prelude::*,
    validation::Valid,
};

use crate::models::{Spot, User};

pub async fn index() -> Page {
    // if no spots, oh well just show nothing and handle in front-end
    let spots = Spot::all().await.unwrap_or_default();

    inertia::render("Spots", props! { spots => spots })
}

pub async fn get(spot: Spot) -> Page {
    // TODO: send images with spot
    inertia::render("Spot", props! { spot })
}

pub async fn new() -> Page {
    inertia::render("NewSpot", props! {})
}

#[laravel::input(fills = Spot)]
#[validate(anyone)]
pub struct StoreSpot {
    #[validate(required, max_length(255), unique(Spot::name))]
    name: String,
    #[validate(required)]
    description: String,
    #[validate(required)]
    pub bust_factor: u8,
    #[validate(required)]
    pub lat: f64,
    #[validate(required)]
    pub lon: f64,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreSpot>,
) -> laravel::Result<Redirect> {
    let spot = create!(Spot {
        user_id: user.id,
        ..form
    })
    .await?;

    Ok(redirect!(get, spot.id))
}
