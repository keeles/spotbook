use laravel::testing::prelude::*;

#[laravel::test]
async fn the_users_page_renders(app: Application) {
    app.get("/homies").await.assert_ok();
}

#[laravel::test]
async fn the_users_page_has_users(app: Application) {
    app.get("/homies")
        .await
        .assert_inertia()
        .has("users")
        .each("users", |user| user.has("id").missing("password").etc());
}

#[laravel::test]
async fn the_single_user_page_returns_the_requested_user(app: Application) {
    app.get("/homies/1")
        .await
        .assert_inertia()
        .has("user")
        .satisfies("user.id", |id: u64| id == 1)
        .missing("user.password");
}
