use laravel::{http::UploadedFile, model::create, prelude::*};
use serde::Serialize;

use crate::models::{Image, User};

#[derive(Serialize)]
pub struct UploadStatus {
    pub status: u32,
    pub id: Option<u64>,
    pub message: &'static str,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewImage {
    #[validate(image, max_kilobytes(2048))]
    image: Option<UploadedFile>,
}

pub async fn upload(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<NewImage>,
) -> laravel::Result<Json<UploadStatus>> {
    // TODO: decode image, validate metadata, re-encode, generate uuid, store, write to db
    if let Some(image) = form.image {
        let storage_key = image.store("spots").disk("public").await?;
        let mime_type = match storage_key.rsplit('.').next() {
            Some("png") => "image/png",
            Some("webp") => "image/webp",
            _ => "image/jpeg",
        };

        let image = create!(Image {
            storage_key: storage_key.to_owned(),
            mime_type: mime_type,
            user_id: user.id,
            width: 1,
            height: 1,
            size_bytes: 1,
            sort_order: 1,
        })
        .await?;

        return Ok(Json(UploadStatus {
            status: 201,
            id: Some(image.id),
            message: "ok",
        }));
    }

    Ok(Json(UploadStatus {
        status: 422,
        id: None,
        message: "could not read file",
    }))
}
