import { Link, useForm } from "@inertiajs/react";
import {
  ChangeEvent,
  DragEvent,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import Layout from "@/layout";

interface SpotFormData {
  name: string;
  description: string;
  bust_factor: string;
  lat: string;
  lon: string;
  images: File[];
}

const MAX_IMAGES = 10;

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
  const [notice, setNotice] = useState<string | null>(null);

  const form = useForm<SpotFormData>({
    name: "",
    description: "",
    bust_factor: "0",
    lat: "",
    lon: "",
    images: [],
  });

  const previews = useMemo(() => {
    if (typeof window === "undefined") return [];

    return form.data.images.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
  }, [form.data.images]);

  useEffect(() => {
    return () =>
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [previews]);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;

    const incoming = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/"),
    );
    const remaining = MAX_IMAGES - form.data.images.length;

    setNotice(
      incoming.length > remaining
        ? `You can add up to ${MAX_IMAGES} images.`
        : null,
    );

    form.setData(
      "images",
      [...form.data.images, ...incoming].slice(0, MAX_IMAGES),
    );
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    addFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    addFiles(event.dataTransfer.files);
  }

  function removeImage(index: number) {
    setNotice(null);
    form.setData(
      "images",
      form.data.images.filter((_, current) => current !== index),
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    form.transform((data) => ({
      ...data,
      bust_factor: Number(data.bust_factor),
      lat: data.lat === "" ? null : Number(data.lat),
      lon: data.lon === "" ? null : Number(data.lon),
    }));

    form.post("/spots", { forceFormData: true, preserveScroll: true });
  }

  const atLimit = form.data.images.length >= MAX_IMAGES;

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

              <div>
                <label htmlFor="lat" className="text-sm font-medium">
                  {"Latitude"}
                </label>
                <input
                  id="lat"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={-90}
                  max={90}
                  value={form.data.lat}
                  onChange={(event) => form.setData("lat", event.target.value)}
                  placeholder="e.g. 51.5074"
                  className={`${inputClass} mt-1.5`}
                  required
                />
                {form.errors.lat && (
                  <p className="mt-1 text-xs text-red-600">{form.errors.lat}</p>
                )}
              </div>

              <div>
                <label htmlFor="lon" className="text-sm font-medium">
                  {"Longitude"}
                </label>
                <input
                  id="lon"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={-180}
                  max={180}
                  value={form.data.lon}
                  onChange={(event) => form.setData("lon", event.target.value)}
                  placeholder="e.g. -0.1278"
                  className={`${inputClass} mt-1.5`}
                  required
                />
                {form.errors.lon && (
                  <p className="mt-1 text-xs text-red-600">{form.errors.lon}</p>
                )}
              </div>
            </div>
          </section>

          <section className="border-t border-ink/10 pt-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted">
                {"Photos"}
              </h2>
              <span className="text-xs text-muted">
                {`${form.data.images.length}/${MAX_IMAGES}`}
              </span>
            </div>

            {!atLimit && (
              <label
                htmlFor="images"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-ink/15 bg-paper px-6 py-10 text-center transition hover:border-brand/50 hover:bg-brand/5"
              >
                <span className="text-sm font-medium">{"Add photos"}</span>
                <span className="text-xs text-muted">
                  {"Click to browse or drop images here."}
                </span>
                <input
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={handleFiles}
                />
              </label>
            )}

            {atLimit && (
              <p className="mt-3 rounded-xl border border-dashed border-ink/15 bg-paper px-6 py-6 text-center text-sm text-muted">
                {`You have reached the ${MAX_IMAGES} image limit. Remove one to add another.`}
              </p>
            )}

            {notice && <p className="mt-2 text-xs text-brand">{notice}</p>}

            {form.errors.images && (
              <p className="mt-2 text-xs text-red-600">{form.errors.images}</p>
            )}

            {previews.length > 0 && (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {previews.map((preview, index) => (
                  <li
                    key={preview.url}
                    className="relative overflow-hidden rounded-lg border border-ink/10 bg-paper"
                  >
                    <img
                      src={preview.url}
                      alt={preview.file.name}
                      className="aspect-square w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove ${preview.file.name}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-sm leading-none text-white transition hover:bg-ink"
                    >
                      {"×"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
            <Link
              href="/spots"
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              {"Cancel"}
            </Link>
            <button
              type="submit"
              disabled={form.processing}
              className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {form.processing ? "Adding..." : "Add spot"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
