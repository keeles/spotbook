use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("spot_images", |table| {
            table.id();
            table.foreign_id("user_id").references("users").column("id");
            table.foreign_id("spot_id").nullable().references("spots").column("id");
            table.text("storage_key").unique();
            table.text("mime_type");
            table.integer("width");
            table.integer("height");
            table.integer("size_bytes");
            table.integer("sort_order");
            table.timestamps();
        })
        .await
}
