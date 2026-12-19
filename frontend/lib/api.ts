// The base URL of the Laravel API, read from .env.local.
// Local fallback so a fresh clone works with no env file;
// on deployment, set NEXT_PUBLIC_API_URL to the real backend.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// The HTTP methods we use.
type Method = "GET" | "POST" | "PATCH" | "DELETE";

const cache = new Map<string, { expires: number; data: any }>();
const pending = new Map<string, Promise<any>>();

// Send a request to the API and return the JSON answer.
// Call it like: api("/workspaces") or api("/workspaces", "POST", { name: "Acme" }).
export async function api(path: string, method: Method = "GET", body?: object) {
  const key = `${method}:${path}`;
  if (method === "GET") {
    const saved = cache.get(key);
    if (saved && saved.expires > Date.now()) return saved.data;
    const request = pending.get(key);
    if (request) return request;
  }

  const request = fetchApi(path, method, body);
  if (method === "GET") pending.set(key, request);
  let data;
  try {
    data = await request;
  } catch (error) {
    pending.delete(key);
    throw error;
  }
  if (method === "GET") {
    cache.set(key, { expires: Date.now() + 60000, data });
    pending.delete(key);
  } else {
    cache.clear();
  }
  return data;
}

async function fetchApi(path: string, method: Method, body?: object) {
  // Get the saved token from the browser, if there is one.
  const token = localStorage.getItem("token");

  // Call the API with JSON headers and the token (if any).
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method, // GET, POST, PATCH or DELETE.
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}), // Add the token only when we have one.
    },
    body: body ? JSON.stringify(body) : undefined, // Only send a body when we have one.
  });

  // Read the JSON body (works for both success and error).
  const data = await res.json();

  // If the token is no longer valid, forget it and send the user to login.
  // (Login and register also return 401 for a wrong password, so skip those.)
  const isAuthPath = path === "/login" || path === "/register" || path === "/demo-login";
  if (res.status === 401 && token && !isAuthPath) {
    // Remove the dead token so it is not sent again.
    localStorage.removeItem("token");
    // Go to the login page and tell it why.
    window.location.href = "/login?expired=1";
  }

  // Throw an error if the server said no, so pages can show the message.
  if (!res.ok) throw new Error(data.message ?? "Something went wrong");

  // Return the data on success.
  return data;
}
