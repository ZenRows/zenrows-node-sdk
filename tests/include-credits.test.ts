import { http, HttpResponse } from "msw";
import { describe, expect, test } from "vitest";
import {
  NotCreditsResponseError,
  ZenRows,
  creditsResponseBody,
  parseCreditsResponse,
} from "../src";
import { server } from "./_setup";

describe("include: credits", () => {
  test("is sent as the include query parameter", async () => {
    let include: string | null = "unset";
    server.use(
      http.get("https://api.zenrows.com/v1/", ({ request }) => {
        include = new URL(request.url).searchParams.get("include");
        return HttpResponse.json({ content: "<html></html>", encoding: "utf8", credits: 1 });
      }),
    );

    const client = new ZenRows("API_KEY");
    const response = await client.get("https://example.com", { include: "credits" });

    expect(include).toBe("credits");
    expect(await parseCreditsResponse(response)).toEqual({
      content: "<html></html>",
      encoding: "utf8",
      credits: 1,
    });
  });

  test("an array is sent as a comma-separated list", async () => {
    let include: string | null = "unset";
    server.use(
      http.get("https://api.zenrows.com/v1/", ({ request }) => {
        include = new URL(request.url).searchParams.get("include");
        return HttpResponse.text("ok");
      }),
    );

    await new ZenRows("API_KEY").get("https://example.com", { include: ["credits"] });
    expect(include).toBe("credits");
  });

  test("is not sent by default", async () => {
    let include: string | null = "unset";
    server.use(
      http.get("https://api.zenrows.com/v1/", ({ request }) => {
        include = new URL(request.url).searchParams.get("include");
        return HttpResponse.text("<html></html>");
      }),
    );

    await new ZenRows("API_KEY").get("https://example.com");
    expect(include).toBeNull();
  });
});

describe("parseCreditsResponse", () => {
  test("keeps a JSON body as a string", async () => {
    const body = { content: '{"title":"x"}', encoding: "utf8", credits: 5 };
    const parsed = await parseCreditsResponse(new Response(JSON.stringify(body)));
    expect(parsed.content).toBe('{"title":"x"}');
    expect(new TextDecoder().decode(creditsResponseBody(parsed))).toBe('{"title":"x"}');
  });

  test("decodes a base64 body", async () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff]);
    const body = { content: Buffer.from(png).toString("base64"), encoding: "base64", credits: 0 };
    const parsed = await parseCreditsResponse(new Response(JSON.stringify(body)));
    expect(creditsResponseBody(parsed)).toEqual(png);
    expect(parsed.credits).toBe(0);
  });

  test.each([
    ["a plain page", 200, "<html></html>"],
    ["Extract JSON", 200, '{"title":"x"}'],
    ["a missing key", 200, '{"content":"x","encoding":"utf8"}'],
    ["an unknown encoding", 200, '{"content":"x","encoding":"hex","credits":1}'],
    ["a JSON array", 200, '["content"]'],
    ["an error", 404, '{"code":"RESP002","status":404}'],
  ])("rejects %s", async (_name, status, body) => {
    await expect(parseCreditsResponse(new Response(body, { status }))).rejects.toBeInstanceOf(
      NotCreditsResponseError,
    );
  });
});
