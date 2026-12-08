use laravel::inertia::{self, Page, props};

use crate::models::Spot;

pub async fn index() -> Page {
    // if no spots, oh well just show nothing and handle in front-end
    let spots = Spot::all().await.unwrap_or_default();

    inertia::render("Spots", props! { spots => spots })
}
