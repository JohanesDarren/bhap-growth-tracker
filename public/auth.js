let config;
const key = "bhap-session";
const session = () => JSON.parse(localStorage.getItem(key) || "null");
export const logged = () => Boolean(session()?.access_token);
function store(value) {
  localStorage.setItem(
    key,
    JSON.stringify({
      ...value,
      expires: Date.now() + 1000 * (value.expires_in || 3600),
    }),
  );
}
async function settings() {
  if (!config) {
    const r = await fetch("/api/tracker");
    try {
      config = await r.json();
    } catch {
      throw Error("Layanan login belum terhubung.");
    }
  }
  if (!config?.url || !config?.key)
    throw Error("Layanan login belum terhubung.");
  return config;
}
async function request(path, data, token) {
  const c = await settings();
  const response = await fetch(c.url + "/auth/v1/" + path, {
    method: "POST",
    headers: {
      apikey: c.key,
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(data),
  });
  const body = await response.text();
  const value = body ? JSON.parse(body) : {};
  if (!response.ok)
    throw Error(
      value.msg || value.error_description || value.message || "Gagal masuk.",
    );
  return value;
}
export async function credentials(email, password, signup) {
  const v = await request(signup ? "signup" : "token?grant_type=password", {
    email,
    password,
  });
  if (v.access_token) store(v);
  return logged();
}
export async function google() {
  const c = await settings();
  const encode = (b) =>
    btoa(String.fromCharCode(...b))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replaceAll("=", "");
  const verifier = encode(crypto.getRandomValues(new Uint8Array(48)));
  sessionStorage.setItem("bhap-verifier", verifier);
  const challenge = encode(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
    ),
  );
  const url = new URL(c.url + "/auth/v1/authorize");
  url.search = new URLSearchParams({
    provider: "google",
    redirect_to: location.origin + "/",
    code_challenge: challenge,
    code_challenge_method: "s256",
  });
  location.assign(url);
}
export async function callback() {
  const code = new URLSearchParams(location.search).get("code");
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (code) {
    const verifier = sessionStorage.getItem("bhap-verifier");
    if (!verifier) throw Error("Buka kembali login Google pada perangkat ini.");
    store(
      await request("token?grant_type=pkce", {
        auth_code: code,
        code_verifier: verifier,
      }),
    );
    sessionStorage.removeItem("bhap-verifier");
  } else if (fragment.has("access_token")) store(Object.fromEntries(fragment));
  else return;
  history.replaceState({}, "", location.pathname);
}
let renewing;
export async function action(payload) {
  let s = session();
  if (!s) throw Error("Silakan masuk.");
  if (s.expires < Date.now() + 30000) {
    renewing ??= request("token?grant_type=refresh_token", {
      refresh_token: s.refresh_token,
    })
      .then(store)
      .finally(() => (renewing = null));
    await renewing;
    s = session();
  }
  const r = await fetch("/api/tracker", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + s.access_token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw Error("Layanan sementara tidak tersedia.");
  const v = await r.json();
  if (v.error) throw Error(v.error);
  return v;
}
export async function logout() {
  const s = session();
  localStorage.removeItem(key);
  if (s) await request("logout", {}, s.access_token).catch(() => {});
}
