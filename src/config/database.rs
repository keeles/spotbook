use laravel::config::database::Database;
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let database = Database::from_env(env);

    // database
    //     .add_connection(
    //         "postgres",
    //         ConnectionConfig::new("postgres://postgres@127.0.0.1/laravel"),
    //     )
    //     .apply_env(env);

    database
}
