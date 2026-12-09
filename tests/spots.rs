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
#[ignore = "need to decide if I want to count struct fields, or find way to count spots returned"]
async fn the_single_spot_page_only_returns_one_spot(app: Application) {
    app.get("/spots/1")
        .await
        .assert_inertia()
        //TODO: this fails because this actually counts keys in struct not number of users
        .has_count("spot", 1)
        .first("spot", |spot| spot.satisfies("id", |id: u64| id == 1));
}
