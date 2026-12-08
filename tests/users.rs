use laravel::testing::prelude::*;

#[laravel::test]
async fn the_users_page_renders(app: Application) {
    app.get("/homies").await.assert_ok();
}
