import {
  type ChangeEvent,
  type DragEvent as ReactDragEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  ACCEPTED_IMAGE_LABEL,
  MAX_FILE_BYTES,
  MAX_IMAGE_COUNT,
  formatFileSize,
} from "./config";
import type { ImageUploads, UploadItem } from "./use-image-uploads";

interface ImageUploaderProps {
  uploads: ImageUploads;
  /** Server-side error for the submitted image ids, if any. */
  error?: string;
}

function itemStatusText(item: UploadItem): string {
  switch (item.status) {
    case "queued":
      return "Waiting to upload…";
    case "uploading":
      return `Uploading ${item.progress}%`;
    case "done":
      return "Uploaded";
    case "error":
      return item.error ?? "Upload failed.";
  }
}

function announcementFor(item: UploadItem): string {
  switch (item.status) {
    case "queued":
      return `${item.file.name} is waiting to upload.`;
    case "uploading": {
      // Announce quarter steps instead of every progress event.
      const milestone = Math.min(100, Math.floor(item.progress / 25) * 25);
      return `${item.file.name} is uploading, ${milestone} percent.`;
    }
    case "done":
      return `${item.file.name} uploaded.`;
    case "error":
      return `${item.file.name} failed: ${item.error ?? "upload failed"}`;
  }
}

export default function ImageUploader({ uploads, error }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();

  const atLimit = uploads.items.length >= MAX_IMAGE_COUNT;
  const coverId = uploads.items.find((item) => item.status === "done")?.id;

  // A file dropped outside the zone would make the browser navigate to it.
  useEffect(() => {
    const preventNavigation = (event: DragEvent) => event.preventDefault();

    window.addEventListener("dragover", preventNavigation);
    window.addEventListener("drop", preventNavigation);

    return () => {
      window.removeEventListener("dragover", preventNavigation);
      window.removeEventListener("drop", preventNavigation);
    };
  }, []);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    uploads.addFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: ReactDragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    uploads.addFiles(event.dataTransfer.files);
  }

  function handleDragOver(event: ReactDragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(event: ReactDragEvent<HTMLElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null))
      return;
    setDragging(false);
  }

  return (
    <section className="border-t border-ink/10 pt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted">
          {"Photos"}
        </h2>
        <span className="text-xs text-muted">
          {`${uploads.items.length}/${MAX_IMAGE_COUNT}`}
        </span>
      </div>

      <p className="mt-1 text-xs text-muted">
        {
          "Upload photos right away. The first uploaded photo is used as the cover."
        }
      </p>

      {/* Item status changes are announced; progress changes are not spammed. */}
      <p className="sr-only" aria-live="polite">
        {uploads.items.map(announcementFor).join(" ")}
      </p>

      {!atLimit ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-describedby={hintId}
          className={`mt-3 flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
            dragging
              ? "border-brand bg-brand/5"
              : "border-ink/15 bg-paper hover:border-brand/50 hover:bg-brand/5"
          }`}
        >
          <span className="text-sm font-medium">{"Add photos"}</span>
          <span className="text-xs text-muted">
            {"Click to browse or drop images here."}
          </span>
        </button>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-ink/15 bg-paper px-6 py-6 text-center text-sm text-muted">
          {`You have reached the ${MAX_IMAGE_COUNT} photo limit. Remove one to add another.`}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />

      <p id={hintId} className="mt-2 text-xs text-muted">
        {`${ACCEPTED_IMAGE_LABEL} · up to ${formatFileSize(
          MAX_FILE_BYTES,
        )} each · ${MAX_IMAGE_COUNT} photos max`}
      </p>

      {uploads.notice && (
        <p className="mt-2 text-xs text-brand">{uploads.notice}</p>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {uploads.items.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {uploads.items.map((item, index) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-ink/10 bg-paper"
            >
              <div className="relative">
                <img
                  src={item.previewUrl}
                  alt=""
                  className="aspect-square w-full object-cover"
                />

                {item.id === coverId && (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {"Cover"}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => uploads.remove(item.id)}
                  aria-label={`Remove ${item.file.name}`}
                  className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-sm leading-none text-white transition hover:bg-ink"
                >
                  {"×"}
                </button>
              </div>

              <div className="space-y-2 p-2">
                <p
                  className="truncate text-xs font-medium"
                  title={item.file.name}
                >
                  {item.file.name}
                </p>

                {item.status === "uploading" ? (
                  <div>
                    <div
                      role="progressbar"
                      aria-label={`Uploading ${item.file.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.progress}
                      className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
                    >
                      <div
                        className="h-full rounded-full bg-brand transition-[width] duration-150"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-muted">
                      {itemStatusText(item)}
                    </p>
                  </div>
                ) : item.status === "error" ? (
                  <p
                    role="alert"
                    className="text-[11px] leading-snug text-red-600"
                  >
                    {itemStatusText(item)}
                  </p>
                ) : (
                  <p
                    className={`text-[11px] ${
                      item.status === "done" ? "text-green-700" : "text-muted"
                    }`}
                  >
                    {itemStatusText(item)}
                  </p>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => uploads.reorder(index, index - 1)}
                    disabled={index === 0}
                    aria-label={`Move ${item.file.name} earlier`}
                    className="rounded border border-ink/15 px-1.5 py-0.5 text-[11px] leading-none text-muted transition hover:border-ink/30 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {"↑"}
                  </button>
                  <button
                    type="button"
                    onClick={() => uploads.reorder(index, index + 1)}
                    disabled={index === uploads.items.length - 1}
                    aria-label={`Move ${item.file.name} later`}
                    className="rounded border border-ink/15 px-1.5 py-0.5 text-[11px] leading-none text-muted transition hover:border-ink/30 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {"↓"}
                  </button>

                  {item.status === "error" && (
                    <button
                      type="button"
                      onClick={() => uploads.retry(item.id)}
                      aria-label={`Retry upload of ${item.file.name}`}
                      className="ml-auto rounded-full border border-ink/15 px-2 py-0.5 text-[11px] font-medium transition hover:border-ink/30"
                    >
                      {"Retry"}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
