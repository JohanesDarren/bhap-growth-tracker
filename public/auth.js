async function request(action, data, verifier) {
  const query = new URLSearchParams({ action });
  if (verifier) query.set("verifier", verifier);
  const response = await fetch("/api/auth?" + query, {
    method: data ? "POST" : "GET",
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });
  const body = await response.json();
  if (!response.ok) throw Error(body.error || "Layanan login belum terhubung.");
  return body;
}

export async function credentials(email, password, signup) {
  await request(signup ? "signup" : "signin", { email, password });
  return (await request("session")).authenticated;
}

export async function google() {
  const { url } = await request("google", {});
  if (!url) throw Error("Tautan login Google tidak tersedia.");
  const destination = new URL(url);
  if (destination.origin !== "https://accounts.google.com") {
    throw Error("Tautan login Google tidak valid.");
  }
  location.assign(destination.href);
}

export async function callback() {
  const url = new URL(location.href);
  const verifier = url.searchParams.get("neon_auth_session_verifier");
  const loginError = url.searchParams.has("login_error") || url.searchParams.has("error");
  if (verifier || loginError) {
    for (const param of ["neon_auth_session_verifier", "login_error", "error", "error_description"]) {
      url.searchParams.delete(param);
    }
    history.replaceState({}, "", url.pathname + url.search + url.hash);
  }
  if (loginError) throw Error("Login Google gagal. Silakan coba lagi.");
  const status = await request("session", undefined, verifier);
  if (verifier && !status.authenticated) throw Error("Sesi Google belum aktif. Silakan masuk lagi.");
  return status.authenticated;
}

export async function action(payload) {
  const response = await fetch("/api/tracker", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw Error("Layanan sementara tidak tersedia.");
  const result = await response.json();
  if (result.error) throw Error(result.error);
  return result;
}

export async function logout() {
  await request("logout", {});
}
