import { createHash } from "node:crypto";

const inlineScript = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

/**
 * Admin pages only run our own scripts. The page's inline scripts are allowed by their exact
 * content, so text that slips into the page cannot run as code.
 */
export async function secureAdminResponse(request: Request, response: Response, dev = false) {
  const headers = new Headers(response.headers);
  let body: BodyInit | null = response.body;
  let hashes = "";
  if (headers.get("content-type")?.includes("text/html")) {
    const html = await response.text();
    body = html;
    headers.delete("content-length");
    const found = [...html.matchAll(inlineScript)]
      .filter(([, attributes]) => !/\ssrc\s*=/i.test(attributes))
      .map(([, , code]) => {
        // The browser hashes what its HTML parser read, and the parser changes these characters.
        const parsed = code.replace(/\r\n?/g, "\n").replaceAll("\0", "\uFFFD");
        return `'sha256-${createHash("sha256").update(parsed).digest("base64")}'`;
      });
    hashes = [...new Set(found)].map((hash) => ` ${hash}`).join("");
  }
  headers.set(
    "content-security-policy",
    [
      "default-src 'self'",
      `script-src 'self'${hashes}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      `connect-src 'self'${dev ? " ws:" : ""}`,
      "frame-src 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "base-uri 'none'",
      "object-src 'none'",
    ].join("; "),
  );
  headers.set("cache-control", "no-store, private");
  headers.set("x-frame-options", "DENY");
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-robots-tag", "noindex, nofollow");
  headers.set("cross-origin-opener-policy", "same-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=()");
  if (new URL(request.url).protocol === "https:")
    headers.set("strict-transport-security", "max-age=31536000");
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
