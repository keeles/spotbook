import { Link, useForm } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import LocationPicker, { LatLon } from "@/location/location-picker";
import Layout from "@/layout";
import ImageUploader from "@/uploads/image-uploader";
import useImageUploads from "@/uploads/use-image-uploads";
import { INVALID_IMAGE_IDS_KEY } from "@/uploads/config";

interface SpotFormData {
  name: string;
  description: string;
  bust_factor: string;
  lat: number | null;
  lon: number | null;
  image_ids: number[];
}

interface SubmitErrorBody {
  message?: unknown;
  invalid_image_ids?: unknown;
}

const bustOptions = [
  { value: "0", label: "0 — No worries" },
  { value: "1", label: "1 — Rarely" },
  { value: "2", label: "2 — Sometimes" },
  { value: "3", label: "3 — Often" },
  { value: "4", label: "4 — Usually" },
  { value: "5", label: "5 — Guaranteed" },
];

const inputClass =
  "w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-ink/40 focus:ring-2 focus:ring-brand/20";

export default function NewSpot() {
  const [locationError, setLocationError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const uploads = useImageUploads();

  const form = useForm<SpotFormData>({
    name: "",
    description: "",
    bust_factor: "0",
    lat: null,
    lon: null,
    image_ids: [],
  });

  const location =
    form.data.lat !== null && form.data.lon !== null
      ? { lat: form.data.lat, lon: form.data.lon }
      : null;

  function handleLocationChange(next: LatLon) {
    setLocationError(null);
    form.setData((data) => ({ ...data, lat: next.lat, lon: next.lon }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form.data.lat === null || form.data.lon === null) {
      setLocationError("Drop a pin on the map to set the spot's location.");
      return;
    }

    if (
      form.data.lat < -90 ||
      form.data.lat > 90 ||
      form.data.lon < -180 ||
      form.data.lon > 180
    ) {
      setLocationError(
        "That pin is outside the valid map area. Move it and try again.",
      );
      return;
    }

    setLocationError(null);
    setImageError(null);

    form.transform((data) => ({
      ...data,
      bust_factor: Number(data.bust_factor),
      image_ids: uploads.imageIds,
    }));

    form.post("/spots", {
      forceFormData: true,
      preserveScroll: true,
      onHttpException: (response) => {
        const body =
          typeof response.data === "object" && response.data !== null
            ? (response.data as SubmitErrorBody)
            : null;
        const invalid = body?.[INVALID_IMAGE_IDS_KEY];

        if (response.status !== 422 || !Array.isArray(invalid)) return;

        const invalidIds = invalid.filter(
          (id): id is number => typeof id === "number",
        );

        uploads.markInvalid(invalidIds);
        setImageError(
          typeof body?.message === "string" && body.message.trim()
            ? body.message
            : "Some photos expired before the spot was saved. Remove or retry the highlighted photos.",
        );

        // The upload list now explains the problem, so skip Inertia's dialog.
        return false;
      },
    });
  }

  const hasFailedUploads = uploads.items.some(
    (item) => item.status === "error",
  );
  const hasUploadedImages = uploads.imageIds.length > 0;
  const submitDisabled =
    form.processing || uploads.isBusy || hasFailedUploads || !hasUploadedImages;

  const submitHint = uploads.isBusy
    ? "Waiting for photos to finish uploading…"
    : hasFailedUploads
      ? "Remove or retry the photos that failed."
      : !hasUploadedImages
        ? "Add at least one photo to submit."
        : null;

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-6 py-12">
        <Link
          href="/spots"
          className="text-sm font-medium text-muted transition hover:text-ink"
        >
          {"← All spots"}
        </Link>

        <h1 className="mt-6 font-semibold text-4xl tracking-tight">
          {"Add a spot"}
        </h1>
        <p className="mt-2 text-muted">
          {
            "Share a spot with the community. Add photos so everyone knows what to expect."
          }
        </p>

        <form
          onSubmit={submit}
          className="mt-8 space-y-8 rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
        >
          <section className="space-y-5">
            <div>
              <label htmlFor="name" className="text-sm font-medium">
                {"Name"}
              </label>
              <input
                id="name"
                type="text"
                value={form.data.name}
                onChange={(event) => form.setData("name", event.target.value)}
                placeholder="e.g. The Courthouse Ledges"
                className={`${inputClass} mt-1.5`}
                required
              />
              {form.errors.name && (
                <p className="mt-1 text-xs text-red-600">{form.errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="text-sm font-medium">
                {"Description"}
              </label>
              <textarea
                id="description"
                rows={4}
                value={form.data.description}
                onChange={(event) =>
                  form.setData("description", event.target.value)
                }
                placeholder="What makes this spot worth a session?"
                className={`${inputClass} mt-1.5 resize-y`}
                required
              />
              {form.errors.description && (
                <p className="mt-1 text-xs text-red-600">
                  {form.errors.description}
                </p>
              )}
            </div>
          </section>

          <section className="border-t border-ink/10 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted">
              {"Details"}
            </h2>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="bust_factor" className="text-sm font-medium">
                  {"Bust factor"}
                </label>
                <select
                  id="bust_factor"
                  value={form.data.bust_factor}
                  onChange={(event) =>
                    form.setData("bust_factor", event.target.value)
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  {bustOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-muted">
                  {"How likely you are to get kicked out."}
                </p>
                {form.errors.bust_factor && (
                  <p className="mt-1 text-xs text-red-600">
                    {form.errors.bust_factor}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="border-t border-ink/10 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted">
              {"Location"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {
                "Search for the spot, then drag the pin to fine-tune its position."
              }
            </p>

            <div className="mt-4">
              <LocationPicker
                value={location}
                onChange={handleLocationChange}
                error={locationError ?? form.errors.lat ?? form.errors.lon}
              />
            </div>
          </section>

          <ImageUploader
            uploads={uploads}
            error={imageError ?? form.errors.image_ids}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
            <Link
              href="/spots"
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              {"Cancel"}
            </Link>

            <div className="flex flex-col items-end gap-1.5">
              <button
                type="submit"
                disabled={submitDisabled}
                aria-describedby={submitHint ? "submit-hint" : undefined}
                className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {form.processing ? "Adding..." : "Add spot"}
              </button>
              {submitHint && (
                <p
                  id="submit-hint"
                  aria-live="polite"
                  className="text-right text-xs text-muted"
                >
                  {submitHint}
                </p>
              )}
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
}
