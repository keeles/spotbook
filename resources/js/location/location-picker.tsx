import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import type { MapFocus } from "./location-map";

const LocationMap = lazy(() => import("./location-map"));

const GEOAPIFY_KEY = (
  import.meta.env.VITE_GEOAPIFY_KEY as string | undefined
)?.trim();

const AUTOCOMPLETE_URL = "https://api.geoapify.com/v1/geocode/autocomplete";
const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;
const MAX_SUGGESTIONS = 5;
const SUGGESTION_ZOOM = 17;

export interface LatLon {
  lat: number;
  lon: number;
}

interface LocationPickerProps {
  value: LatLon | null;
  onChange: (value: LatLon) => void;
  error?: string;
}

interface GeoapifyResult {
  lat?: number;
  lon?: number;
  formatted?: string;
}

interface GeoapifyResponse {
  results?: GeoapifyResult[];
}

interface Suggestion {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

type SearchStatus = "idle" | "loading" | "ready" | "empty" | "error";

const inputClass =
  "w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-ink/40 focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-ink/5";

function optionId(index: number) {
  return `location-suggestion-${index}`;
}

function roundTo6(value: number) {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function normalizeLocation(value: LatLon): LatLon | null {
  const { lat, lon } = value;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90) return null;
  if (lon < -180 || lon > 180) return null;

  return { lat: roundTo6(lat), lon: roundTo6(lon) };
}

function toSuggestions(results: GeoapifyResult[]): Suggestion[] {
  return results.flatMap((result, index) => {
    if (
      typeof result.lat !== "number" ||
      typeof result.lon !== "number" ||
      !result.formatted
    ) {
      return [];
    }

    return [
      {
        id: `${result.lat}-${result.lon}-${index}`,
        label: result.formatted,
        lat: result.lat,
        lon: result.lon,
      },
    ];
  });
}

function MissingKeyNotice() {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <p className="font-medium">Map unavailable: missing Geoapify API key</p>
      <p className="mt-1">
        {"Add "}
        <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
          {"VITE_GEOAPIFY_KEY=your_key"}
        </code>
        {" to your "}
        <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
          {".env"}
        </code>
        {" file and restart Vite. You can create a free key at "}
        <a
          href="https://myprojects.geoapify.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline"
        >
          {"Geoapify"}
        </a>
        {"."}
      </p>
    </div>
  );
}

export default function LocationPicker({
  value,
  onChange,
  error,
}: LocationPickerProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [mounted, setMounted] = useState(false);

  // Selecting a suggestion fills the input with its formatted address. This
  // skips the autocomplete effect that the programmatic query change triggers.
  const skipQueryRef = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!GEOAPIFY_KEY) return;

    if (skipQueryRef.current !== null) {
      if (query === skipQueryRef.current) {
        skipQueryRef.current = null;
        return;
      }

      skipQueryRef.current = null;
    }

    const text = query.trim();

    if (text.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      setActiveIndex(-1);
      setStatus("idle");
      setSearchError(null);
      setOpen(false);
      return;
    }

    const controller = new AbortController();

    setStatus("loading");
    setSearchError(null);
    setOpen(true);

    const timeout = window.setTimeout(async () => {
      try {
        const url = new URL(AUTOCOMPLETE_URL);
        url.searchParams.set("text", text);
        url.searchParams.set("format", "json");
        url.searchParams.set("limit", String(MAX_SUGGESTIONS));
        url.searchParams.set("apiKey", GEOAPIFY_KEY);

        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error(
              "Too many searches right now. Please wait a moment and try again.",
            );
          }

          throw new Error(
            "Place search is unavailable right now. Please try again.",
          );
        }

        const data = (await response.json()) as GeoapifyResponse;

        if (controller.signal.aborted) return;

        const results = toSuggestions(data.results ?? []);

        setSuggestions(results);
        setActiveIndex(results.length > 0 ? 0 : -1);
        setStatus(results.length > 0 ? "ready" : "empty");
      } catch (caught) {
        if (
          controller.signal.aborted ||
          (caught instanceof Error && caught.name === "AbortError")
        ) {
          return;
        }

        setSuggestions([]);
        setActiveIndex(-1);
        setStatus("error");
        setSearchError(
          caught instanceof TypeError
            ? "Couldn't reach the place search service. Check your connection and try again."
            : caught instanceof Error
              ? caught.message
              : "Place search failed. Please try again.",
        );
      }
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  function updateLocation(next: LatLon) {
    const normalized = normalizeLocation(next);
    if (!normalized) return;

    onChange(normalized);
  }

  function selectSuggestion(suggestion: Suggestion) {
    updateLocation({ lat: suggestion.lat, lon: suggestion.lon });

    skipQueryRef.current = suggestion.label;
    setQuery(suggestion.label);
    setSuggestions([]);
    setActiveIndex(-1);
    setOpen(false);
    setStatus("idle");
    setSearchError(null);
    setFocus({
      lat: suggestion.lat,
      lon: suggestion.lon,
      zoom: SUGGESTION_ZOOM,
    });
  }

  function handleMapChange(next: LatLon) {
    updateLocation(next);

    // Once the pin moves by hand, the searched place no longer describes it.
    setQuery("");
    setSuggestions([]);
    setActiveIndex(-1);
    setOpen(false);
    setStatus("idle");
    setSearchError(null);
    setFocus(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      if (suggestions.length === 0) return;

      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
      return;
    }

    if (event.key === "ArrowUp") {
      if (suggestions.length === 0) return;

      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === "Enter" && open && suggestions.length > 0) {
      event.preventDefault();
      const index =
        activeIndex >= 0 && activeIndex < suggestions.length ? activeIndex : 0;
      selectSuggestion(suggestions[index]);
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
    }
  }

  if (!GEOAPIFY_KEY) {
    return <MissingKeyNotice />;
  }

  const showDropdown =
    open &&
    (status === "loading" ||
      status === "error" ||
      status === "empty" ||
      suggestions.length > 0);

  return (
    <div className="space-y-3">
      <div className="relative z-20" onBlur={handleBlur}>
        <label htmlFor="location-search" className="text-sm font-medium">
          {"Search for a place"}
        </label>

        <div className="relative mt-1.5">
          <input
            id="location-search"
            type="text"
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={
              suggestions.length > 0 ? "location-suggestions" : undefined
            }
            aria-autocomplete="list"
            aria-activedescendant={
              showDropdown && activeIndex >= 0
                ? optionId(activeIndex)
                : undefined
            }
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search a city, street or spot..."
            className={`${inputClass} pr-10`}
          />

          {status === "loading" && (
            <span
              aria-hidden="true"
              className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-ink/20 border-t-brand"
            />
          )}
        </div>

        {showDropdown && (
          <div className="absolute left-0 right-0 top-full z-[1100] mt-2 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-lg">
            {status === "loading" && (
              <p role="status" className="px-4 py-3 text-sm text-muted">
                {"Searching…"}
              </p>
            )}

            {status === "error" && (
              <p role="alert" className="px-4 py-3 text-sm text-red-600">
                {searchError}
              </p>
            )}

            {status === "empty" && (
              <p role="status" className="px-4 py-3 text-sm text-muted">
                {"No places found. Try a different search."}
              </p>
            )}

            {suggestions.length > 0 && (
              <ul
                id="location-suggestions"
                role="listbox"
                aria-label="Place suggestions"
                className="max-h-60 overflow-y-auto py-1"
              >
                {suggestions.map((suggestion, index) => (
                  <li
                    id={optionId(index)}
                    key={suggestion.id}
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectSuggestion(suggestion)}
                    className={`cursor-pointer px-4 py-2.5 text-sm transition-colors ${
                      index === activeIndex
                        ? "bg-brand/10 text-ink"
                        : "text-ink/80 hover:bg-ink/5"
                    }`}
                  >
                    {suggestion.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="relative z-0 overflow-hidden rounded-xl border border-ink/10">
        {mounted ? (
          <Suspense
            fallback={
              <div className="flex h-72 w-full items-center justify-center bg-paper text-sm text-muted sm:h-80">
                {"Loading map…"}
              </div>
            }
          >
            <LocationMap
              value={value}
              onChange={handleMapChange}
              focus={focus}
              apiKey={GEOAPIFY_KEY}
            />
          </Suspense>
        ) : (
          <div className="flex h-72 w-full items-center justify-center bg-paper text-sm text-muted sm:h-80">
            {"Loading map…"}
          </div>
        )}
      </div>

      <p className="text-xs text-muted">
        {value
          ? `Pin set at ${value.lat.toFixed(6)}, ${value.lon.toFixed(
              6,
            )}. Drag the pin or click the map to adjust it.`
          : "Search for a place or click the map to drop a pin."}
      </p>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
