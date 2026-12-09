import { useEffect, useRef, useState } from "react";
import {
  ACCEPTED_IMAGE_EXTENSIONS,
  ACCEPTED_IMAGE_TYPES,
  MAX_CONCURRENT_UPLOADS,
  MAX_FILE_BYTES,
  MAX_IMAGE_COUNT,
  UPLOAD_ENDPOINT,
  UPLOAD_FIELD,
  formatFileSize,
} from "./config";

export type UploadStatus = "queued" | "uploading" | "done" | "error";

export interface UploadItem {
  /** Local identifier used for React keys and request bookkeeping. */
  id: string;
  file: File;
  previewUrl: string;
  status: UploadStatus;
  progress: number;
  /** Server upload id, only set once the upload succeeds. */
  uploadId?: number;
  error?: string;
}

export interface ImageUploads {
  items: UploadItem[];
  /** True while any item is queued or uploading. */
  isBusy: boolean;
  /** Uploaded ids in display order; the first entry is the cover photo. */
  imageIds: number[];
  /** A one-off message about files that were skipped (e.g. over the limit). */
  notice: string | null;
  addFiles: (files: FileList | File[] | null) => void;
  remove: (id: string) => void;
  retry: (id: string) => void;
  reorder: (from: number, to: number) => void;
  /** Flag uploads the server rejected at submit time (422 invalid_image_ids). */
  markInvalid: (uploadIds: number[]) => void;
}

interface UploadResponse {
  id?: unknown;
  message?: unknown;
}

function createItem(file: File, id: string): UploadItem {
  return {
    id,
    file,
    previewUrl: URL.createObjectURL(file),
    status: "queued",
    progress: 0,
  };
}

function validateFile(file: File): string | null {
  const typeAccepted = file.type
    ? (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)
    : ACCEPTED_IMAGE_EXTENSIONS.test(file.name);

  if (!typeAccepted) {
    return "Unsupported format. Use JPEG, PNG, WebP, or HEIC.";
  }

  if (file.size > MAX_FILE_BYTES) {
    return `Too large. Photos must be ${formatFileSize(MAX_FILE_BYTES)} or smaller.`;
  }

  return null;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;

  const match = document.cookie.match(
    new RegExp(
      `(?:^|;\\s*)${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`,
    ),
  );

  return match ? decodeURIComponent(match[1]) : null;
}

function parseJson(text: string): UploadResponse | null {
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === "object") {
      return parsed as UploadResponse;
    }
  } catch {
    // Non-JSON error body; callers fall back to status-based messages.
  }

  return null;
}

function uploadErrorMessage(xhr: XMLHttpRequest): string {
  const body = parseJson(xhr.responseText);
  if (body && typeof body.message === "string" && body.message.trim()) {
    return body.message;
  }

  switch (xhr.status) {
    case 413:
      return "That photo is too large for the server.";
    case 422:
      return "That file isn't a valid image.";
    case 429:
      return "Too many uploads right now. Wait a moment and try again.";
    default:
      return "Upload failed. Please try again.";
  }
}

export default function useImageUploads(): ImageUploads {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const itemsRef = useRef<UploadItem[]>([]);
  const queueRef = useRef<string[]>([]);
  const activeRef = useRef(0);
  const xhrsRef = useRef(new Map<string, XMLHttpRequest>());
  const finishedRef = useRef(new Set<string>());
  const counterRef = useRef(0);

  function commit(next: UploadItem[]) {
    itemsRef.current = next;
    setItems(next);
  }

  function patch(id: string, changes: Partial<UploadItem>) {
    const current = itemsRef.current;
    if (!current.some((item) => item.id === id)) return;

    commit(
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }

  function finish(id: string) {
    if (finishedRef.current.has(id)) return;
    finishedRef.current.add(id);

    xhrsRef.current.delete(id);
    activeRef.current = Math.max(0, activeRef.current - 1);
    pump();
  }

  function pump() {
    while (activeRef.current < MAX_CONCURRENT_UPLOADS) {
      const id = queueRef.current.shift();
      if (id === undefined) return;

      const item = itemsRef.current.find((entry) => entry.id === id);
      if (!item || item.status !== "queued") continue;

      startUpload(item);
    }
  }

  function startUpload(item: UploadItem) {
    finishedRef.current.delete(item.id);
    activeRef.current += 1;
    patch(item.id, { status: "uploading", progress: 0, error: undefined });

    const xhr = new XMLHttpRequest();
    xhrsRef.current.set(item.id, xhr);

    xhr.open("POST", UPLOAD_ENDPOINT, true);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

    // Inertia's requests read this cookie for us; raw XHR must send it itself.
    const token = readCookie("XSRF-TOKEN");
    if (token) {
      xhr.setRequestHeader("X-XSRF-TOKEN", token);
    }

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;

      const percent = Math.min(
        100,
        Math.round((event.loaded / event.total) * 100),
      );
      const current = itemsRef.current.find((entry) => entry.id === item.id);
      if (!current || current.status !== "uploading") return;
      if (current.progress === percent) return;
      patch(item.id, { progress: percent });
    };

    xhr.onload = () => {
      if (!itemsRef.current.some((entry) => entry.id === item.id)) {
        finish(item.id);
        return;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        const body = parseJson(xhr.responseText);
        const uploadId = body?.id;

        if (typeof uploadId === "number") {
          patch(item.id, {
            status: "done",
            progress: 100,
            uploadId,
            error: undefined,
          });
        } else {
          patch(item.id, {
            status: "error",
            progress: 0,
            error: "The server didn't return an upload id. Please try again.",
          });
        }
      } else {
        patch(item.id, {
          status: "error",
          progress: 0,
          error: uploadErrorMessage(xhr),
        });
      }

      finish(item.id);
    };

    xhr.onerror = () => {
      patch(item.id, {
        status: "error",
        progress: 0,
        error:
          "Couldn't reach the upload server. Check your connection and retry.",
      });
      finish(item.id);
    };

    xhr.onabort = () => finish(item.id);

    const body = new FormData();
    body.append(UPLOAD_FIELD, item.file);
    xhr.send(body);
  }

  function addFiles(files: FileList | File[] | null) {
    if (!files) return;

    const incoming = Array.from(files);
    if (incoming.length === 0) return;

    const room = Math.max(0, MAX_IMAGE_COUNT - itemsRef.current.length);
    const accepted = incoming.slice(0, room);
    const skipped = incoming.length - accepted.length;

    setNotice(
      skipped > 0
        ? `You can add up to ${MAX_IMAGE_COUNT} photos. ${skipped} ${
            skipped === 1 ? "file was" : "files were"
          } not added.`
        : null,
    );

    if (accepted.length === 0) return;

    const created = accepted.map((file) => {
      counterRef.current += 1;
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `upload-${counterRef.current}`;
      const item = createItem(file, id);
      const error = validateFile(file);

      if (error) {
        item.status = "error";
        item.error = error;
      }

      return item;
    });

    commit([...itemsRef.current, ...created]);

    for (const item of created) {
      if (item.status === "queued") {
        queueRef.current.push(item.id);
      }
    }

    pump();
  }

  function remove(id: string) {
    const item = itemsRef.current.find((entry) => entry.id === id);
    if (!item) return;

    queueRef.current = queueRef.current.filter((queued) => queued !== id);

    const xhr = xhrsRef.current.get(id);
    if (xhr) {
      xhr.abort();
    }

    if (item.status === "uploading") {
      // Release the slot even if the browser doesn't dispatch `abort` for us.
      finish(id);
    }

    URL.revokeObjectURL(item.previewUrl);
    commit(itemsRef.current.filter((entry) => entry.id !== id));
    setNotice(null);
  }

  function retry(id: string) {
    const item = itemsRef.current.find((entry) => entry.id === id);
    if (!item || item.status !== "error") return;

    const error = validateFile(item.file);
    if (error) {
      patch(id, { status: "error", error });
      return;
    }

    patch(id, {
      status: "queued",
      progress: 0,
      error: undefined,
      uploadId: undefined,
    });
    queueRef.current.push(id);
    pump();
  }

  function reorder(from: number, to: number) {
    const current = itemsRef.current;
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= current.length ||
      to >= current.length
    ) {
      return;
    }

    const next = [...current];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    commit(next);
  }

  function markInvalid(uploadIds: number[]) {
    if (uploadIds.length === 0) return;

    const invalid = new Set(uploadIds);
    commit(
      itemsRef.current.map((item) => {
        if (item.uploadId === undefined || !invalid.has(item.uploadId)) {
          return item;
        }

        return {
          ...item,
          status: "error",
          progress: 0,
          uploadId: undefined,
          error:
            "This photo expired before the spot was saved. Remove it and add it again, or retry the upload.",
        };
      }),
    );
  }

  useEffect(() => {
    const xhrs = xhrsRef.current;
    const queue = queueRef;

    return () => {
      queue.current = [];
      for (const xhr of xhrs.values()) {
        xhr.abort();
      }
      xhrs.clear();

      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const isBusy = items.some(
    (item) => item.status === "queued" || item.status === "uploading",
  );

  const imageIds = items.flatMap((item) =>
    item.status === "done" && item.uploadId !== undefined
      ? [item.uploadId]
      : [],
  );

  return {
    items,
    isBusy,
    imageIds,
    notice,
    addFiles,
    remove,
    retry,
    reorder,
    markInvalid,
  };
}
