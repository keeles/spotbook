use laravel::testing::prelude::*;

#[laravel::test]
async fn the_spots_page_renders(app: Application) {
    app.get("/spots").await.assert_ok();
}

#[laravel::test]
async fn the_spots_page_has_spots(app: Application) {
    app.get("/spots")
        .await
        .assert_inertia()
        .has("spots")
        .each("spots", |spot| spot.has("id").etc());
}

#[laravel::test]
async fn the_single_spot_page_returns_the_requested_spot(app: Application) {
    app.get("/spots/1")
        .await
        .assert_inertia()
        .has("spot")
        .satisfies("spot.id", |id: u64| id == 1);
}
