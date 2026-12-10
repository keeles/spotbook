use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Image, User};

#[model(table = "spots")]
pub struct Spot {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub description: String,
    pub bust_factor: u8,
    pub lat: f64,
    pub lon: f64,
    pub created_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,

    #[has_many]
    pub images: HasMany<Image>,
}

#[factory(Spot)]
pub struct SpotFactory;

impl SpotFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Spot> {
        create!(Spot {
            user: User::factory(),
            name: fake.name(),
            description: fake.paragraph(),
            bust_factor: fake.number(0..5),
            lat: fake.float(-90.0..90.0),
            lon: fake.float(-180.0..180.0),
            created_at: laravel::now(),
        })
    }
}
