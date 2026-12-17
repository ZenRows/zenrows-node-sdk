import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, test } from "vitest";
import packageJson from "../package.json" with { type: "json" };
import { ZenRows, ZenRowsBatchClient, ZenRowsCrawlClient } from "../src";
import { server } from "./_setup";

const API = "https://api.zenrows.com/v1/";
const BATCH = "https://async.api.zenrows.com/v1";
const USER_AGENT = `zenrows/${packageJson.version} node`;

// Records every request the SDK sends to the APIs, and answers each one.
let seen: Request[];

beforeEach(() => {
  seen = [];
  const record =
    (answer: () => Response) =>
    ({ request }: { request: Request }) => {
      seen.push(request.clone());
      return answer();
    };
  const status = () =>
    HttpResponse.json({ domain: "example.com", status: "ready" }, { status: 202 });
  server.use(
    http.get(
      API,
      record(() => HttpResponse.json({ ok: true })),
    ),
    http.post(
      API,
      record(() => new HttpResponse()),
    ),
    http.post(`${API}extract/prepared-domains`, record(status)),
    http.get(`${API}extract/prepared-domains/:domain`, record(status)),
    http.get(
      `${BATCH}/jobs/job_1`,
      record(() => HttpResponse.json({ job_id: "job_1" })),
    ),
    http.post(
      `${BATCH}/jobs`,
      record(() => HttpResponse.json({ job_id: "job_1" })),
    ),
    http.get(
      `${API}crawls/c_1`,
      record(() => HttpResponse.json({ crawl_id: "c_1" })),
    ),
    http.post(
      `${API}crawls`,
      record(() => HttpResponse.json({ crawl_id: "c_1" })),
    ),
  );
});

function last(): Request {
  const request = seen.at(-1);
  if (!request) throw new Error("no request was sent");
  return request;
}

/** Every API call the SDK makes, through one `ZenRows` instance. */
const calls: [string, (client: ZenRows) => Promise<unknown>][] = [
  ["fetch()", (c) => c.fetch("https://example.com")],
  ["get()", (c) => c.get("https://example.com")],
  ["extract()", (c) => c.extract("https://example.com")],
  ["post()", (c) => c.post("https://example.com", {}, { data: { a: 1 } })],
  ["prepareDomain()", (c) => c.prepareDomain("example.com", ["https://example.com/p/1"])],
  ["preparedDomainStatus()", (c) => c.preparedDomainStatus("example.com")],
  ["batch.getJob()", (c) => c.batch.getJob("job_1")],
  ["batch.submitJob()", (c) => c.batch.submitJob({ tasks: [{ url: "https://example.com" }] })],
  ["crawl.get()", (c) => c.crawl.get("c_1")],
  ["crawl.create()", (c) => c.crawl.create({ url: "https://example.com/" })],
];

describe("ClientConfig.client", () => {
  test.each(calls)("%s sends X-ZenRows-Client", async (_, call) => {
    await call(new ZenRows("API_KEY", { client: "vercel" }));

    expect(seen).toHaveLength(1);
    expect(last().headers.get("X-ZenRows-Client")).toBe("vercel");
    expect(last().headers.get("User-Agent")).toBe(USER_AGENT);
  });

  test.each(calls)("%s sends no X-ZenRows-Client when client is unset", async (_, call) => {
    await call(new ZenRows("API_KEY"));

    expect(seen).toHaveLength(1);
    expect(last().headers.has("X-ZenRows-Client")).toBe(false);
  });

  test.each([
    ["fetch()", (c: ZenRows) => c.fetch("https://example.com")],
    ["get()", (c: ZenRows) => c.get("https://example.com")],
    ["extract()", (c: ZenRows) => c.extract("https://example.com")],
  ])("%s does not turn on custom_headers", async (_, call) => {
    await call(new ZenRows("API_KEY", { client: "vercel" }));

    const url = new URL(last().url);
    expect(url.searchParams.has("custom_headers")).toBe(false);
    expect(url.searchParams.get("apikey")).toBe("API_KEY");
  });

  // post() sends custom_headers=true with or without `client`: it always adds a Content-Type.
  test.each(calls.slice(0, 4))(
    "%s sends the same query string as without client",
    async (_, call) => {
      await call(new ZenRows("API_KEY"));
      await call(new ZenRows("API_KEY", { client: "vercel" }));

      const [without, withClient] = seen.map((request) => new URL(request.url).search);
      expect(withClient).toBe(without);
    },
  );

  test("per-call headers still turn on custom_headers and keep the client header", async () => {
    const client = new ZenRows("API_KEY", { client: "vercel" });
    await client.fetch("https://example.com", {}, { headers: { Referer: "https://google.com" } });

    expect(new URL(last().url).searchParams.get("custom_headers")).toBe("true");
    expect(last().headers.get("Referer")).toBe("https://google.com");
    expect(last().headers.get("X-ZenRows-Client")).toBe("vercel");
  });

  test("post() with per-call headers still turns on custom_headers", async () => {
    const client = new ZenRows("API_KEY", { client: "vercel" });
    await client.post("https://example.com", {}, { headers: { "X-Test": "1" }, data: "a=1" });

    expect(new URL(last().url).searchParams.get("custom_headers")).toBe("true");
    expect(last().headers.get("X-Test")).toBe("1");
    expect(last().headers.get("Content-Type")).toBe("application/x-www-form-urlencoded");
    expect(last().headers.get("X-ZenRows-Client")).toBe("vercel");
  });

  test("Batch and Crawl requests keep the API key header", async () => {
    const client = new ZenRows("API_KEY", { client: "vercel" });
    await client.batch.getJob("job_1");
    await client.crawl.get("c_1");

    for (const request of seen) {
      expect(request.headers.get("X-API-Key")).toBe("API_KEY");
      expect(request.headers.get("X-ZenRows-Client")).toBe("vercel");
    }
  });

  test("crawl.client overrides the top-level client for client.crawl", async () => {
    const client = new ZenRows("API_KEY", { client: "vercel", crawl: { client: "other" } });
    await client.crawl.get("c_1");
    expect(last().headers.get("X-ZenRows-Client")).toBe("other");

    await client.fetch("https://example.com");
    expect(last().headers.get("X-ZenRows-Client")).toBe("vercel");
  });

  test("the standalone Batch and Crawl clients take client too", async () => {
    await new ZenRowsBatchClient("API_KEY", { client: "vercel" }).getJob("job_1");
    expect(last().headers.get("X-ZenRows-Client")).toBe("vercel");

    await new ZenRowsCrawlClient("API_KEY", { client: "vercel" }).get("c_1");
    expect(last().headers.get("X-ZenRows-Client")).toBe("vercel");
  });

  test("an empty client sends no header", async () => {
    await new ZenRows("API_KEY", { client: "" }).fetch("https://example.com");
    expect(last().headers.has("X-ZenRows-Client")).toBe(false);
  });
});
