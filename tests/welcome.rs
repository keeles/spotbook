use laravel::testing::prelude::*;

#[laravel::test]
async fn the_welcome_page_renders(app: Application) {
    app.get("/").await.assert_ok();
}

#[laravel::test]
async fn the_welcome_page_has_six_new_users(app: Application) {
    app.get("/").await.assert_inertia().has_count("users", 6);
}

#[laravel::test]
async fn the_welcome_page_has_three_new_spots(app: Application) {
    app.get("/").await.assert_inertia().has_count("spots", 3);
}
