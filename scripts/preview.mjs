// Local-only preview. No external email, OAuth, or production database connection.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { extname, resolve, sep } from "node:path";
const db = await PGlite.create();
for (const f of [
  "001_tracker",
  "002_actions",
  "004_reflections_wake",
  "005_member_activity",
  "006_sleep_duration",
])
  await db.exec(await readFile("db/" + f + ".sql", "utf8"));
await db.exec(
  `update bhap.members set email='anggota'||id||'@example.test',admin=(id=4),joined=bhap.today()-7;
   update bhap.rules set effective=effective-7;`,
);
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";
const fallbackOrigin = "http://127.0.0.1:" + port;
const root = resolve("public");
const reqOrigin = (req) => {
  const proto = String(req.headers["x-forwarded-proto"] || "http")
    .split(",")[0]
    .trim();
  const reqHost = String(
    req.headers["x-forwarded-host"] || req.headers.host || "",
  )
    .split(",")[0]
    .trim();
  if (!reqHost) return fallbackOrigin;
  try {
    return new URL(proto + "://" + reqHost).origin;
  } catch {
    return fallbackOrigin;
  }
};
createServer(async (req, res) => {
  const origin = reqOrigin(req);
  const url = new URL(req.url, origin),
    path = url.pathname;
  const send = (code, obj) => {
    res.writeHead(code, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "private, no-store",
    });
    res.end(JSON.stringify(obj));
  };
  try {
    if (path.startsWith("/auth/") || path === "/api/tracker") {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 16384) throw Error("Permintaan terlalu besar");
      }
      const p = body ? JSON.parse(body) : {};
      if (
        path === "/auth/v1/token" &&
        p.email === "anggota4@example.test" &&
        p.password === "contoh-bhap"
      ) {
        return send(200, { access_token: "preview-local", expires_in: 86400 });
      }
      if (path === "/auth/v1/logout") return send(200, {});
      if (path === "/api/tracker" && req.method === "GET")
        return send(200, { url: origin, key: "local" });
      if (
        path === "/api/tracker" &&
        req.headers.authorization === "Bearer preview-local"
      ) {
        const { rows } = await db.query("select bhap.action($1,$2) result", [
          "anggota4@example.test",
          JSON.stringify(p),
        ]);
        return send(200, rows[0].result);
      }
      return send(400, {
        msg: "Gunakan akun pratinjau yang tercantum di terminal.",
      });
    }
    const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
    if (!file.startsWith(root + sep)) return send(404, {});
    const contents = await readFile(file);
    const headers = {
      "content-type":
        {
          ".html": "text/html; charset=utf-8",
          ".js": "text/javascript; charset=utf-8",
          ".css": "text/css; charset=utf-8",
          ".webmanifest": "application/manifest+json; charset=utf-8",
          ".webp": "image/webp",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".ico": "image/x-icon",
          ".png": "image/png",
        }[extname(file)] || "application/octet-stream",
    };
    if (path === "/sw.js") headers["cache-control"] = "no-cache";
    res.writeHead(200, headers);
    res.end(contents);
  } catch (err) {
    send(400, { error: err.message });
  }
}).listen(port, host, () =>
  console.log(
    "Pratinjau http://" + host + ":" + port + " · anggota4@example.test · contoh-bhap",
  ),
);
