use laravel::{
    http::Redirect,
    inertia::{self, Page, props},
    model::{create, update},
    prelude::*,
    validation::Valid,
};

use crate::models::{Image, Spot, User};

pub async fn index() -> Page {
    // if no spots, oh well just show nothing and handle in front-end
    let spots = Spot::all().await.unwrap_or_default();

    inertia::render("Spots", props! { spots => spots })
}

pub async fn get(spot: Spot) -> Page {
    // TODO: order images?
    let spot_with_images = Spot::query()
        .with(Spot::images)
        .find_or_fail(spot.id)
        .await
        .unwrap_or(spot);

    inertia::render("Spot", props! { spot => spot_with_images })
}

pub async fn new() -> Page {
    inertia::render("NewSpot", props! {})
}

#[laravel::input]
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
    #[validate(required)]
    pub image_ids: Vec<u64>,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreSpot>,
) -> laravel::Result<Redirect> {
    let StoreSpot {
        name,
        description,
        bust_factor,
        lat,
        lon,
        image_ids,
    } = form;

    // insert spot
    let spot = create!(Spot {
        user_id: user.id,
        name,
        description,
        bust_factor,
        lat,
        lon
    })
    .await?;

    // update all images that were uploaded previously to connect to new spot
    update!(Image::query().filter(Image::user_id.eq(user.id) & Image::id.is_in(image_ids) & Image::spot_id.is_null()) {
        spot_id: spot.id,
    })
    .await?;

    Ok(redirect!(get, spot.id))
}
