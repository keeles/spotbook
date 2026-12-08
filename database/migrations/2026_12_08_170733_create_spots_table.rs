use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("spots", |table| {
            table.id();
            table.string("name");
            table.text("description");
            table.float("lat");
            table.float("lon");
            table.integer("bust_factor");
            table.foreign_id("user_id").references("users").column("id");
            table.timestamps();
        })
        .await
}
