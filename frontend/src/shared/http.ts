export async function request(input: RequestInfo | URL, init?: RequestInit) {
  const req = new Request(input, init);
  if (req.method !== "GET") {
    const response = await fetch("/api/auth/csrf", { signal: req.signal });
    if (!response.ok) throw Error("Cannot verify session");
    const { token } = await response.json();
    req.headers.set("X-CSRF-TOKEN", token);
  }
  const response = await fetch(req);
  if (response.status === 401 && !req.url.includes("/api/auth/"))
    window.location.reload();
  return response;
}
export function post(path: string, body?: BodyInit) {
  return request(new URL("/api/" + path, location.origin), {
    method: "POST",
    body,
    signal: AbortSignal.timeout(15000),
  });
}
