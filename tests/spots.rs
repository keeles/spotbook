use laravel::testing::prelude::*;

#[laravel::test]
async fn the_spots_page_renders(app: Application) {
    app.get("/spots").await.assert_ok();
}
