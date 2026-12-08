use laravel::inertia::{self, Page, props};

use crate::models::Spot;

pub async fn index() -> Page {
    // if no spots, oh well just show nothing and handle in front-end
    let spots = Spot::all().await.unwrap_or_default();

    inertia::render("Spots", props! { spots => spots })
}

pub async fn get(spot: Spot) -> Page {
    inertia::render("Spot", props! { spot })
}

pub async fn new() -> Page {
    inertia::render("NewSpot", {})
}
