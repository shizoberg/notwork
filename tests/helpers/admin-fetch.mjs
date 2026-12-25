/** Signs in to a running local server and returns a fetch that posts as that admin. */
export async function adminFetch(base, password) {
  const { origin } = new URL(base);
  const post = (path, body, cookie = "") =>
    fetch(base + path, {
      method: "POST",
      headers: { "content-type": "application/json", origin, cookie },
      body: JSON.stringify(body),
    });
  const response = await post("/api/admin/session", { action: "login", password });
  if (!response.ok) throw new Error(await response.text());
  const cookie = response.headers.get("set-cookie").split(";")[0];
  return (path, body) => post(path, body, cookie);
}
