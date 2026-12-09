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
#[ignore = "need to decide if I want to count struct fields, or find way to count users returned"]
async fn the_single_user_page_only_returns_one_user(app: Application) {
    app.get("/homies/1")
        .await
        .assert_inertia()
        //TODO: this fails because this actually counts keys in struct not number of users
        .has_count("user", 1)
        .first("user", |user| user.satisfies("id", |id: u64| id == 1));
}
