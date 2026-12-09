use laravel::model::{BelongsTo, HasOne, model};
use laravel::time::Timestamp;

use crate::models::{Spot, User};

#[model(table = "spot_images")]
pub struct Image {
    pub id: u64,
    pub user_id: u64,
    pub spot_id: Option<u64>,
    pub storage_key: String,
    pub mime_type: String,
    pub width: u64,
    pub height: u64,
    pub size_bytes: u64,
    pub sort_order: u8,
    pub created_at: Timestamp,

    #[has_one(foreign_key = "id", local_key = "user_id")]
    pub user: HasOne<User>,

    #[belongs_to]
    pub spot: BelongsTo<Option<Spot>>,
}
