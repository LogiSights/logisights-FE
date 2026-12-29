import { REQUEST_HEADER } from "./request-header";

/** Fired when the API says the session is over, so the app can return to the login page. */
export const SESSION_ENDED_EVENT = "logisight-session-ended";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const FALLBACK_MESSAGE = "Something went wrong. Try again shortly.";

/** Reads the message from our API errors and from its field validation errors. */
export function messageFrom(body: unknown): string {
  if (typeof body !== "object" || body === null) return FALLBACK_MESSAGE;
  if ("message" in body && typeof body.message === "string") return body.message;
  if ("violations" in body && Array.isArray(body.violations)) {
    const messages = body.violations.map((violation) => violation?.message).filter(Boolean);
    if (messages.length > 0) return messages.join(". ");
  }
  return FALLBACK_MESSAGE;
}

export async function request<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        [REQUEST_HEADER]: "1",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "You appear to be offline. Check your connection and try again.");
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Not JSON, so there is no message in it to show.
  }
  if (!response.ok) throw new ApiError(response.status, messageFrom(data));
  return data as T;
}

/** Calls the LogiSight API through this app's server, which adds the session. */
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  try {
    return await request<T>(`/api/backend${path}`, method, body);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
    }
    throw error;
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : FALLBACK_MESSAGE;
}
