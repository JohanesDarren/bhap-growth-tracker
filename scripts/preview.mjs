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
])
  await db.exec(await readFile("db/" + f + ".sql", "utf8"));
await db.exec(
  "update bhap.members set email='anggota'||id||'@example.test',admin=(id=4)",
);
const port = Number(process.env.PORT || 4173),
  origin = "http://127.0.0.1:" + port;
const root = resolve("public");
createServer(async (req, res) => {
  const url = new URL(req.url, origin),
    path = url.pathname;
  const send = (code, obj) => {
    res.writeHead(code, {
      "content-type": "application/json",
      "cache-control": "no-store",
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
    res.writeHead(200, {
      "content-type":
        {
          ".html": "text/html",
          ".js": "text/javascript",
          ".css": "text/css",
          ".webmanifest": "application/manifest+json",
          ".webp": "image/webp",
          ".ico": "image/x-icon",
          ".png": "image/png",
        }[extname(file)] || "application/octet-stream",
    });
    res.end(contents);
  } catch (err) {
    send(400, { error: err.message });
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Pratinjau " + origin + " · anggota4@example.test · contoh-bhap"),
);
