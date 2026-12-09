/** A key Fetch can return next to the page, in one JSON object, when it is listed in `include`. */
export type IncludeValue = "credits";

/** How `CreditsResponse.content` holds the page. */
export type ContentEncoding = "utf8" | "base64";

/**
 * The body Fetch returns for a successful request sent with `include: "credits"`.
 *
 * `content` is the body the same request returns without `include`, as a string. It stays a
 * string when that body is JSON (`extract`, `css_extractor`, `outputs`, `json_response`): parse
 * it yourself. When `encoding` is `"base64"`, it holds a binary body (a screenshot, a PDF)
 * base64-encoded: use `creditsResponseBody()`. `credits` is the number of credits billed for the
 * call, the same value as the `X-Request-Credits` header.
 */
export interface CreditsResponse {
  content: string;
  encoding: ContentEncoding;
  credits: number;
}

/** The response is not the body `include: "credits"` returns: the request did not send it, or the response is an error. */
export class NotCreditsResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotCreditsResponseError";
  }
}

/**
 * Decode the body of a successful request sent with `include: "credits"`. Rejects with
 * `NotCreditsResponseError` for an error response or any other body. It reads the body, so call
 * it instead of `response.json()` or `response.text()`, not after them.
 */
export async function parseCreditsResponse(response: Response): Promise<CreditsResponse> {
  if (!response.ok) {
    throw new NotCreditsResponseError(`status ${response.status} is not a success`);
  }
  let payload: unknown;
  try {
    payload = JSON.parse(await response.text());
  } catch {
    throw new NotCreditsResponseError("body is not JSON");
  }
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload) ||
    typeof (payload as Record<string, unknown>).content !== "string" ||
    ((payload as Record<string, unknown>).encoding !== "utf8" &&
      (payload as Record<string, unknown>).encoding !== "base64") ||
    !Number.isInteger((payload as Record<string, unknown>).credits)
  ) {
    throw new NotCreditsResponseError("body is not an include=credits response");
  }
  const { content, encoding, credits } = payload as CreditsResponse;
  return { content, encoding, credits };
}

/** The page's bytes, decoding `content` when `encoding` is `"base64"`. */
export function creditsResponseBody(response: CreditsResponse): Uint8Array {
  return response.encoding === "base64"
    ? new Uint8Array(Buffer.from(response.content, "base64"))
    : new TextEncoder().encode(response.content);
}
