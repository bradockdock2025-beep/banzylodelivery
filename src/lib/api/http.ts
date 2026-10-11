import { API_BASE_URL } from "./config";

export class ApiError extends Error {
  status: number;
  code?: string;
  /** Raw error body minus `code`/`message`, when the backend sends extra
   * context (e.g. OFFER_ALREADY_PENDING includes the existing offer's id) —
   * optional, most callers never touch it. */
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "cache"> {
  /** Next.js ISR window in seconds, or false to opt out of the Data Cache entirely (e.g. mutations). */
  revalidate?: number | false;
}

// The only place in the codebase that calls fetch() directly for backend
// requests — every src/lib/api/*.ts service goes through this, so the HTTP
// concerns (base URL, timeouts, error shape) only ever need to change here.
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { revalidate, headers, ...init } = options;
  const url = `${API_BASE_URL}${path}`;

  // FormData bodies (seller submission photos) must NOT get a manual
  // Content-Type — the browser sets multipart/form-data with the right
  // boundary itself only when the header is left unset.
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: isFormData ? headers : { "Content-Type": "application/json", ...headers },
      next: revalidate === false ? undefined : { revalidate: revalidate ?? 60 },
    });
  } catch (err) {
    throw new ApiError(
      `Network error reaching ${url}: ${err instanceof Error ? err.message : String(err)}`,
      0
    );
  }

  if (!res.ok) {
    let code: string | undefined;
    let message = `Request to ${path} failed with status ${res.status}`;
    let details: unknown;
    try {
      const body = await res.json();
      if (typeof body?.code === "string") code = body.code;
      if (typeof body?.message === "string") message = body.message;
      // Nest's class-validator errors (e.g. "property X should not exist")
      // come back as `message: string[]`, not a single string — join them
      // instead of falling through to the generic "failed with status N".
      else if (Array.isArray(body?.message) && body.message.every((m: unknown) => typeof m === "string")) {
        message = body.message.join(" ");
      }
      if (body && typeof body === "object") {
        const rest = Object.fromEntries(
          Object.entries(body).filter(([key]) => key !== "code" && key !== "message")
        );
        if (Object.keys(rest).length > 0) details = rest;
      }
    } catch {
      // Error body wasn't JSON — keep the generic message above.
    }
    throw new ApiError(message, res.status, code, details);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
