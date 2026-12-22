export const labels = {
  dashboard: "Dashboard",
  social: "Sosmed",
  quiet: "Saat Teduh",
  sleep: "Tidur & Bangun",
  wake: "Jam Bangun",
  food: "Pola Makan",
  attach: "Attach",
  group: "Progres Bersama",
  guide: "Panduan",
};
export const trackerKinds = ["social", "quiet", "sleep", "food", "attach"];

const paths = {
  brand:
    "M3 20c7-1 12-6 12-14 M11 14C5 14 3 10 3 7c5 0 9 3 8 7 M15 10c0-5 4-8 8-8 0 5-3 9-8 8",
  social: "M8 3h8v18H8z M11 18h2",
  quiet: "M2 5q6-2 10 2 4-4 10-2v14q-6-2-10 2-4-4-10-2z M12 7v14",
  wake: "M3 16h18 M7 15a5 5 0 0 1 10 0 M12 3v4 M3 7l3 3 M21 7l-3 3",
  sleep: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z",
  food: "M5 3v6q0 4 3 4t3-4V3 M8 3v19 M19 22V3q-6 6-4 10h4",
  attach: "M3 12l5-6 5 1 4-1 5 6-7 8-4-1-8-7 M8 6l-5 6 M14 8l-4 4 2 2 4-3 4 4",
  inbox: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M22 6l-10 7L2 6",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  check: "m5 12 4 4L19 6",
  trash: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7",
  dashboard: "m3 10 9-7 9 7v10H3z M9 20v-6h6v6",
  checkin: "M13 20H5V4h14v8 M8 8h8 M8 12h4 M14 17l2 2 5-5",
  group: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-4 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 3a4 4 0 0 1 0 8",
  profile: "M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  back: "m14 6-6 6 6 6",
  calendar:
    "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M16 2v4 M8 2v4 M3 10h18",
};

export const svg = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';

export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );

export const brand =
  '<div class="brand"><span class="brand-mark">' +
  svg("brand") +
  "</span><span>BHAP</span></div>";

export const icon = (k) => '<span class="icon ' + k + '">' + svg(k) + "</span>";
export const iso = (d) => d.toISOString().slice(0, 10);

export function shift(d, n) {
  const x = new Date(d + "T12:00:00Z");
  x.setUTCDate(x.getUTCDate() + n);
  return iso(x);
}

export function fmt(
  d,
  opts = { weekday: "long", day: "numeric", month: "long" },
) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...opts }).format(
    new Date(d + "T12:00:00Z"),
  );
}

const spans = {
  day: "hari",
  week: "minggu",
  fortnight: "14 hari",
  month: "bulan",
};

const clock = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");

const ctl = (label, name, type, val, limits = "") =>
  "<label>" +
  label +
  '<input name="' +
  name +
  '" type="' +
  type +
  '" value="' +
  esc(val) +
  '" ' +
  limits +
  "></label>";

const spanSelect = (span, types) =>
  '<label>Periode<select name="span">' +
  types
    .map(
      (k) =>
        '<option value="' +
        k +
        '" ' +
        (k === span ? "selected" : "") +
        ">" +
        spans[k] +
        "</option>",
    )
    .join("") +
  "</select></label>";

function dateNav(s) {
  const prev = shift(s.day, -1);
  const next = shift(s.day, 1);
  const isToday = s.day === s.today;
  return (
    '<div class="controls date-controls">' +
    '<div class="date-nav">' +
    '<button type="button" class="date-nav-step" data-date="' +
    prev +
    '" aria-label="Hari sebelumnya">‹</button>' +
    '<label class="date-nav-trigger" aria-label="Pilih tanggal">' +
    svg("calendar") +
    "<span>" +
    fmt(s.day, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) +
    "</span>" +
    '<input type="date" id="day" aria-label="Tanggal catatan" value="' +
    s.day +
    '" max="' +
    s.today +
    '">' +
    "</label>" +
    '<button type="button" class="date-nav-step" data-date="' +
    next +
    '" aria-label="Hari berikutnya" ' +
    (isToday ? "disabled" : "") +
    ">›</button>" +
    "</div>" +
    (isToday
      ? ""
      : '<button type="button" class="date-nav-today" data-date="' +
        s.today +
        '">Hari ini</button>') +
    "</div>"
  );
}

function progressRing(done, total, onDark = false) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct / 100);
  return (
    '<div class="ring-wrap ' +
    (onDark ? "on-dark" : "") +
    '" aria-hidden="true">' +
    '<svg viewBox="0 0 44 44">' +
    '<circle class="track" cx="22" cy="22" r="' +
    r +
    '"/>' +
    '<circle class="fill ring-anim" cx="22" cy="22" r="' +
    r +
    '" style="--circ:' +
    c.toFixed(1) +
    ";--offset:" +
    offset.toFixed(1) +
    '"/>' +
    "</svg>" +
    '<span class="ring-num" data-count-to="' +
    pct +
    '" data-count-suffix="%">' +
    pct +
    "%</span></div>"
  );
}

function clockDial(kind, actualMin, capMin) {
  const toAngle = (m) => ((m % 720) / 720) * 360 - 90;
  const polar = (r, deg) => {
    const rad = (deg * Math.PI) / 180;
    return [60 + r * Math.cos(rad), 60 + r * Math.sin(rad)];
  };
  const hasCap = capMin != null;
  const hasAct = actualMin != null;
  const capPt = hasCap ? polar(42, toAngle(capMin)) : null;
  const actPt = hasAct ? polar(38, toAngle(actualMin)) : null;
  const order = (m) => (kind === "sleep" && m < 1080 ? m + 1440 : m);
  const late = hasCap && hasAct && order(actualMin) > order(capMin);
  return (
    '<div class="dial-box" data-dial-kind="' +
    kind +
    '" data-dial-cap="' +
    (capMin ?? "") +
    '">' +
    '<svg class="clock-dial" viewBox="0 0 120 120" aria-hidden="true">' +
    '<circle class="dial-ring" cx="60" cy="60" r="46"/>' +
    Array.from({ length: 12 }, (_, i) => {
      const [x1, y1] = polar(41, i * 30 - 90);
      const [x2, y2] = polar(46, i * 30 - 90);
      return '<line class="dial-tick" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
    }).join("") +
    (hasCap
      ? '<line class="dial-cap-hand" x1="60" y1="60" x2="' + capPt[0].toFixed(1) + '" y2="' + capPt[1].toFixed(1) + '"/><circle class="dial-cap-dot" cx="' + capPt[0].toFixed(1) + '" cy="' + capPt[1].toFixed(1) + '" r="4"/>'
      : "") +
    (hasAct
      ? '<line class="dial-act-hand ' + (late ? "is-late" : "") + '" x1="60" y1="60" x2="' + actPt[0].toFixed(1) + '" y2="' + actPt[1].toFixed(1) + '"/><circle class="dial-act-dot ' + (late ? "is-late" : "") + '" cx="' + actPt[0].toFixed(1) + '" cy="' + actPt[1].toFixed(1) + '" r="5"/>'
      : '<line class="dial-act-hand" x1="60" y1="60" x2="60" y2="22" style="opacity:0.2"/><circle class="dial-act-dot" cx="60" cy="22" r="4" style="opacity:0.2"/>') +
    '<circle class="dial-center" cx="60" cy="60" r="3.5"/>' +
    "</svg>" +
    '<div class="dial-meta">' +
    '<strong class="dial-time">' + (hasAct ? clock(actualMin) : "--:--") + "</strong>" +
    '<small class="dial-cap-lbl">' + (hasCap ? "Patokan " + clock(capMin) : "Patokan belum diatur") + "</small>" +
    '<span class="dial-status ' + (late ? "is-late" : hasAct && hasCap ? "is-ok" : "") + '">' +
    (hasAct && hasCap ? (late ? "Lewat patokan" : "Sesuai patokan") : "Geser jam untuk pratinjau") +
    "</span></div></div>"
  );
}

export function login(signup) {
  return (
    '<div class="login"><div class="login-ambient" aria-hidden="true"></div>' +
    '<div class="login-grid"><section class="cover" data-crystal-slot>' +
    brand +
    '<div class="cover-body"><h1>Bertumbuh<br><em>bersama.</em></h1><p>Ruang refleksi dan konsistensi harian untuk tujuh sahabat dalam Kristus.</p><small class="cover-hint">Arahkan kursor atau ketuk kristal 3D untuk memutarnya.</small></div></section>' +
    '<section class="login-form"><h2>' +
    (signup ? "Buat akun" : "Selamat datang") +
    '</h2><p class="sub">Catat langkah sehari-hari dan bagikan progres bersama.</p>' +
    '<button class="ghost wide" data-go="google">Lanjutkan dengan Google</button>' +
    '<div class="divider">atau gunakan email</div>' +
    '<form class="form" data-form="login">' +
    ctl("Alamat email", "email", "email", "", 'required autocomplete="email"') +
    ctl(
      "Kata sandi",
      "password",
      "password",
      "",
      'required minlength="6" autocomplete="' +
        (signup ? "new-password" : "current-password") +
        '"',
    ) +
    '<button class="main wide">' +
    (signup ? "Daftar" : "Masuk") +
    "</button></form>" +
    '<button class="text login-switch" data-go="signup">' +
    (signup ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar") +
    "</button></section></div></div>"
  );
}

export function strip(s) {
  const monday = shift(
    s.day,
    -((new Date(s.day + "T12:00Z").getUTCDay() + 6) % 7),
  );
  return (
    '<div class="date-strip">' +
    Array.from({ length: 7 }, (_, i) => {
      const d = shift(monday, i);
      return (
        '<button data-date="' +
        d +
        '" class="' +
        (s.day === d ? "active" : "") +
        '" ' +
        (d > s.today ? "disabled" : "") +
        "><small>" +
        fmt(d, { weekday: "short" }) +
        "</small><strong>" +
        Number(d.slice(-2)) +
        "</strong></button>"
      );
    }).join("") +
    "</div>"
  );
}

function activeCap(h, day) {
  if (!h.rule || h.rule.cap == null) return null;
  if (h.kind === "social") {
    const n = new Date(day + "T12:00Z").getUTCDay();
    return (n === 5 ? h.rule.friday : [0, 6].includes(n) ? h.rule.weekend : null) ?? h.rule.cap;
  }
  return h.rule.cap;
}

function ruleText(h, day) {
  const r = h.rule;
  if (!r)
    return h.next ? "Mulai " + fmt(h.next.effective) : "Target belum diatur";
  if (r.cap == null && h.kind === "wake") return "Patokan belum diatur";
  if (r.cap == null) return "Target belum diatur";
  if (h.kind === "social") return "Maksimal " + activeCap(h, day) + " menit";
  return {
    quiet: "Minimal " + r.cap + " menit",
    wake: "Patokan bangun " + clock(r.cap),
    sleep: "Paling lambat " + clock(r.cap),
    food:
      h.mode === "check"
        ? "Ikuti pola makan"
        : "Maksimal " + r.cap + " kali per " + spans[r.span],
    attach: "Minimal " + r.cap + " kali per " + spans[r.span],
  }[h.kind];
}

const complete = (h) =>
  Boolean(h.entry && (h.reflection || h.entry.note?.trim()));

function clockStatus(h) {
  if (h.mode !== "clock" || !h.entry || h.rule?.cap == null) return "";
  const order = (minutes) =>
    h.kind === "sleep" && minutes < 1080 ? minutes + 1440 : minutes;
  return order(h.entry.amount) <= order(h.rule.cap)
    ? "Sesuai patokan"
    : "Lewat patokan";
}

function entryValue(h) {
  const n = h.entry.amount;
  return h.mode === "clock"
    ? clock(n)
    : h.mode === "minutes"
      ? n + " menit"
      : h.mode === "count"
        ? n + " kali"
        : n
          ? "Dilakukan"
          : "Tidak dilakukan";
}

function dailyResult(h, day) {
  if (!h.entry) return ruleText(h, day) + " · Belum diisi";
  return (
    entryValue(h) +
    (clockStatus(h) ? " · " + clockStatus(h) : "") +
    (complete(h) ? " · Lengkap" : " · Refleksi belum diisi")
  );
}

const noticeTitles = {
  reminder: "Pengingat pengisian",
  week: "Rekap mingguan",
  month: "Laporan bulanan",
};

function weekChartPanel(s) {
  const weekFilled = s.weekDays.reduce((sum, d) => sum + d.filled, 0);
  const weekExpected = s.weekDays.reduce((sum, d) => sum + d.expected, 0);
  return (
    '<section class="panel ice tilt-card"><div class="panel-head"><h2>Ritme pengisian</h2><small class="tabular">' +
    weekFilled +
    " / " +
    weekExpected +
    '</small></div><div class="chart">' +
    s.weekDays
      .map((d, i) => {
        const future = d.date > s.today;
        const percent = d.expected ? Math.round((100 * d.filled) / d.expected) : 0;
        const selected = d.date === s.day;
        const tip = fmt(d.date, { weekday: "short", day: "numeric" }) + " · " + d.filled + "/" + d.expected + " (" + percent + "%)";
        return (
          '<button class="' +
          (selected ? "is-selected" : "") +
          '" style="--i:' +
          i +
          '" data-date="' +
          d.date +
          '" data-tip="' +
          esc(future ? "Belum tiba" : tip) +
          '" ' +
          (future ? "disabled" : "") +
          ' aria-label="' +
          fmt(d.date) +
          ", " +
          d.filled +
          " dari " +
          d.expected +
          ' terisi"><small>' +
          (future ? "–" : d.filled) +
          '</small><span class="chart-track"><i class="chart-fill" style="--h:' +
          percent +
          '%"></i></span>' +
          fmt(d.date, { weekday: "short" }) +
          "</button>"
        );
      })
      .join("") +
    "</div><small>Arahkan kursor atau ketuk batang untuk membuka tanggal tersebut.</small></section>"
  );
}

const noticeIcons = { reminder: "bell", week: "calendar", month: "inbox" };

function noticeLink(n) {
  if (n.kind === "reminder")
    return '<button class="glacier-btn" data-reminder="' + n.day + '">Lihat tracker tanggal ini</button>';
  if (n.kind === "month")
    return '<button class="glacier-btn" data-pdf="' + n.day + '">Unduh PDF</button>';
  return '<button class="glacier-btn" data-recap="' + n.day + '">Lihat rekap minggu ini</button>';
}

function noticeRow(n, expanded) {
  const title = noticeTitles[n.kind];
  const date = fmt(n.day, { day: "numeric", month: "short", year: "numeric" });
  const context = esc(title + ", " + date);
  const detailId = "notice-detail-" + n.id;
  const detail = n.detail?.split("\n").filter((line) => line.trim()) ?? [];
  return `
    <li class="inbox-row${n.seen ? "" : " is-unread"}">
      <div class="inbox-row-main">
        <span class="inbox-kind inbox-kind-${n.kind}">${svg(noticeIcons[n.kind])}</span>
        <div class="inbox-summary">
          <h2>${title}</h2>
          ${expanded || !detail.length ? "" : `<p class="inbox-preview">${esc(detail.join(" · "))}</p>`}
          <div class="inbox-meta">
            <time datetime="${n.day}">${date}</time>
            ${n.seen ? "" : '<span class="inbox-unread">Belum dibaca</span>'}
          </div>
        </div>
        <div class="inbox-actions">
          ${n.seen ? "" : `<button type="button" class="inbox-action" data-read-notice="${n.id}" aria-label="Tandai sudah dibaca: ${context}">
            ${svg("check")}<span>Tandai dibaca</span>
          </button>`}
          <button type="button" class="inbox-action inbox-delete" data-remove-notice="${n.id}" aria-label="Hapus dari riwayat: ${context}">
            ${svg("trash")}<span>Hapus</span>
          </button>
          <button type="button" class="inbox-detail-toggle" data-open-notice="${n.id}" aria-expanded="${expanded}" aria-controls="${detailId}"
            aria-label="${expanded ? "Tutup detail" : "Baca detail"}: ${context}">
            ${expanded ? "Tutup detail" : "Baca detail"}
          </button>
        </div>
      </div>
      <div class="inbox-detail" id="${detailId}" ${expanded ? "" : "hidden"}>
        ${expanded ? `<ul class="inbox-detail-lines">${detail.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>${noticeLink(n)}` : ""}
      </div>
    </li>`;
}

export const visibleNotices = (list, filter, opened) =>
  filter === "unread" ? list.filter((n) => !n.seen || n.id === opened) : list;

export function inbox(s, opened, filter = "all") {
  const list = s.notifications;
  if (!Array.isArray(list))
    return (
      '<header class="heading"><div><h1 tabindex="-1">Notifikasi saya</h1></div></header>' +
      '<section class="panel"><p>Riwayat notifikasi belum tersedia pada versi server ini.</p></section>'
    );
  const unread = list.filter((n) => !n.seen).length;
  const shown = visibleNotices(list, filter, opened);
  return `
    <header class="heading">
      <div>
        <h1 tabindex="-1">Notifikasi saya</h1>
        <p class="sub">${unread} belum dibaca · ${list.length} total pesan</p>
      </div>
    </header>
    <section class="panel inbox-panel" aria-label="Riwayat notifikasi">
      <div class="inbox-toolbar" role="group" aria-label="Filter notifikasi">
        <button type="button" data-notice-filter="all" aria-pressed="${filter === "all"}">Semua</button>
        <button type="button" data-notice-filter="unread" aria-pressed="${filter === "unread"}">Belum dibaca</button>
      </div>
      ${shown.length
        ? `<ul class="inbox-list">${shown.map((n) => noticeRow(n, n.id === opened)).join("")}</ul>`
        : `<div class="inbox-empty"><h2>${filter === "unread" ? "Tidak ada notifikasi yang belum dibaca" : "Riwayat notifikasi kosong"}</h2></div>`}
    </section>`;
}

function trackerRows(active, day, selected) {
  return trackerKinds.map((k, i) => {
    const list = active.filter((h) => h.kind === k || (k === "sleep" && h.kind === "wake"));
    const done = list.filter(complete).length;
    const allDone = list.length > 0 && done === list.length;
    return `
      <button class="ledger-row" style="--i:${i}" data-tab="${k}"${k === selected ? ' aria-current="page"' : ""}>
        ${icon(k)}
        <span class="ledger-main"><span class="ledger-title">${labels[k]}</span>
          <span class="ledger-sub">${list.length
            ? list.map((h) => esc(list.length > 1 ? h.label + " · " : "") + esc(dailyResult(h, day))).join("<br>")
            : "Belum ada target aktif"}</span>
        </span>
        <span class="ledger-right"><span class="state-text${allDone ? "" : " is-pending"}">
          ${list.length ? allDone ? "Lengkap" : done + "/" + list.length : "Atur"}
        </span><span class="row-arrow" aria-hidden="true">›</span></span>
      </button>`;
  }).join("");
}

export function checkin(s) {
  return '<header class="screen-heading"><h1>Catat</h1></header>' +
    dateNav(s) +
    '<div class="panel checkin-list"><div class="ledger">' +
    trackerRows(s.habits.filter((h) => h.rule), s.day) + '</div></div>';
}

export function dashboard(s) {
  const active = s.habits.filter((h) => h.rule);
  const done = active.filter(complete).length;
  const remaining = active.length - done;
  const unreadCount = Array.isArray(s.notifications)
    ? s.notifications.filter((n) => !n.seen).length
    : 0;
  const gaps = s.gaps.filter((g) => g.day < s.today);
  const weekFilled = s.weekDays.reduce((sum, d) => sum + d.filled, 0);
  const weekExpected = s.weekDays.reduce((sum, d) => sum + d.expected, 0);
  const nextKind = active.find((h) => !complete(h))?.kind || "group";

  const kpis =
    '<div class="kpi-strip view-enter">' +
    '<div class="kpi-cell is-primary tilt-card"><div class="kpi-top"><div><div class="kpi-label">' +
    (s.day === s.today ? "Catatan hari ini" : "Catatan tanggal ini") +
    '</div><div class="kpi-value"><span data-count-to="' +
    done +
    '">' + done + "</span> / " + active.length +
    "</div></div>" +
    progressRing(done, active.length, false) +
    '</div><div class="kpi-sub">' +
    (remaining === 0 && active.length
      ? "Semua lengkap"
      : remaining + " menunggu diisi") +
    '</div><progress class="daily-progress" aria-label="Kelengkapan catatan" value="' +
    done + '" max="' + Math.max(1, active.length) + '"></progress></div>' +
    '<div class="kpi-cell is-glacier tilt-card"><div class="kpi-label">Ritme pekan ini</div><div class="kpi-value"><span data-count-to="' +
    weekFilled +
    '">' + weekFilled + "</span> / " + weekExpected +
    '</div><div class="kpi-sub">Akumulasi catatan lengkap</div></div>' +
    '<div class="kpi-cell tilt-card"><div class="kpi-label">Pengingat tertunda</div><div class="kpi-value" data-count-to="' +
    gaps.length +
    '">' + gaps.length +
    '</div><div class="kpi-sub">' +
    (gaps.length ? "Hari belum lengkap" : "Semua hari sebelumnya lengkap") +
    "</div></div>" +
    '<div class="kpi-cell tilt-card"><div class="kpi-label">Notifikasi baru</div><div class="kpi-value"' +
    (Array.isArray(s.notifications) ? ' data-count-to="' + unreadCount + '"' : "") +
    ">" + (Array.isArray(s.notifications) ? unreadCount : "–") +
    '</div><div class="kpi-sub">' +
    (Array.isArray(s.notifications) ? "Belum dibaca" : "Belum tersedia") +
    "</div></div>" +
    "</div>";

  return (
    '<section class="hero view-enter" data-crystal-slot><div class="hero-copy"><div class="hero-kicker">' +
    fmt(s.day) +
    " · BHAP Growth Tracker</div><h1>Shalom, " +
    esc(s.person) +
    ".</h1><p>" +
    (active.length === done && done
      ? "Semua catatan untuk tanggal ini sudah lengkap."
      : remaining + " catatan menunggu untuk diisi hari ini.") +
    '</p><button class="cta-light" data-tab="' +
    nextKind +
    '">' +
    (remaining > 0 ? "Isi tracker" : "Lihat progres bersama") +
    ' →</button></div><div class="hero-date-slot">' +
    dateNav(s) +
    "</div></section>" +
    kpis +
    '<div class="layout dashboard-layout view-enter"><section class="panel"><div class="panel-head"><h2>Tracker pribadi</h2><small>' +
    fmt(s.day, { day: "numeric", month: "long" }) +
    "</small></div>" +
    strip(s) +
    '<div class="ledger">' +
    trackerRows(active, s.day) +
    '</div></section><aside class="stack">' +
    weekChartPanel(s) +
    '<section class="panel"><h2>Pengingat</h2>' +
    (gaps.length
      ? '<div class="simple-list section" style="margin-top:8px">' +
        gaps
          .map(
            (g) =>
              '<button class="simple-item" data-date="' +
              g.day +
              '"><span>' +
              fmt(g.day, { day: "numeric", month: "short" }) +
              "</span><span>" +
              g.missing +
              " belum lengkap →</span></button>",
          )
          .join("") +
        "</div>"
      : '<p class="sub" style="margin-top:8px">Catatan hari sebelumnya sudah lengkap.</p>') +
    "</section>" +
    '<section class="panel burgundy-panel tilt-card dashboard-shortcut"><h2>Progres bersama</h2><p style="margin-top:6px">Pantau kelengkapan dan refleksi ketujuh anggota minggu ini.</p><button class="glacier-btn wide" style="margin-top:14px" data-tab="group">Buka progres bersama</button></section>' +
    (s.me.name === s.person
      ? '<section class="panel dashboard-shortcut"><h2>Notifikasi saya</h2><p class="sub" style="margin-top:6px">' +
        (Array.isArray(s.notifications)
          ? unreadCount + " belum dibaca"
          : "Riwayat belum tersedia pada versi server ini.") +
        "</p>" +
        (s.notifications?.[0]
          ? '<small style="display:block;margin-top:4px">' +
            noticeTitles[s.notifications[0].kind] +
            " · " +
            fmt(s.notifications[0].day) +
            "</small>"
          : "") +
        '<div style="margin-top:10px"><button class="text" data-tab="inbox">Lihat riwayat →</button></div></section>'
      : "") +
    reportLinks(s) +
    "</aside></div>"
  );
}

function reportLinks(s) {
  return s.reports?.length
    ? '<section class="panel"><h2>Laporan bulanan</h2><div class="simple-list" style="margin-top:8px">' +
        s.reports
          .map(
            (d) =>
              '<button class="simple-item" data-pdf="' +
              d +
              '"><span>' +
              fmt(d, { month: "long", year: "numeric" }) +
              "</span><span>Unduh PDF</span></button>",
          )
          .join("") +
        "</div></section>"
    : "";
}

function targetForm(h) {
  const r = h.next || h.rule || {},
    types = ["clock", "minutes", "check"].includes(h.mode)
      ? ["day"]
      : Object.keys(spans);
  return (
    "<details><summary>" +
    (h.kind === "wake" ? "Atur patokan bangun" : "Atur target") +
    '</summary><form class="form" data-form="target" data-id="' +
    h.id +
    '">' +
    (h.mode === "check"
      ? '<input type="hidden" name="cap" value="1">'
      : ctl(
          h.mode === "clock"
            ? h.kind === "wake"
              ? "Paling lambat bangun"
              : "Batas waktu tidur"
            : h.mode === "minutes"
              ? "Target dalam menit"
              : "Jumlah per periode",
          "cap",
          h.mode === "clock" ? "time" : "number",
          h.mode === "clock" && r.cap != null ? clock(r.cap) : r.cap,
          h.mode === "clock" ? 'required step="60"' : 'required min="0"',
        )) +
    (h.kind === "social"
      ? ctl(
          "Jumat (menit)",
          "friday",
          "number",
          r.friday,
          'min="0" max="1440"',
        ) +
        ctl(
          "Sabtu dan Minggu (menit)",
          "weekend",
          "number",
          r.weekend,
          'min="0" max="1440"',
        )
      : "") +
    spanSelect(r.span, types) +
    '<button class="glacier-btn">' +
    (h.kind === "wake"
      ? "Simpan patokan berikutnya"
      : "Simpan target berikutnya") +
    "</button></form></details>"
  );
}

function durationText(minutes) {
  return Math.floor(minutes / 60) + " jam " + minutes % 60 + " menit";
}
function sleepHistoryPanel(s) {
  const days = s.sleepHistory || [];
  return '<section class="panel tilt-card"><div class="panel-head"><h2>Durasi tidur</h2><small>Tujuh malam</small></div>' +
    (days.map(row => '<button class="history-day" type="button" data-date="' + row.day + '"><span>' +
      fmt(row.day,{weekday:"short",day:"numeric",month:"short"}) + '</span><span><strong>' +
      (row.minutes != null ? durationText(row.minutes) : row.bedtime != null && row.waking != null ? "Periksa urutan jam" : "Menunggu pasangan jam") +
      '</strong><small>' + (row.bedtime == null ? "—" : clock(row.bedtime)) + ' → ' + (row.waking == null ? "—" : clock(row.waking)) +
      '</small></span></button>').join("") || '<p class="sub">Belum ada durasi pada periode ini.</p>') + '</section>';
}

function trackerContextAside(s, k, list) {
  const activeCount = list.filter((h) => h.rule).length;
  const doneCount = list.filter((h) => h.rule && complete(h)).length;
  const first = list[0];
  const ruleNotes = {
    social:
      "Batas khusus hari Jumat serta Sabtu–Minggu berlaku otomatis sesuai target yang Anda simpan. Catat total durasi hari tersebut dalam menit.",
    quiet:
      "Angka 0 tetap tercatat sebagai sudah diisi. Catatan dianggap lengkap setelah durasi dan refleksi tersimpan.",
    sleep:
      "Pilih tanggal malam tidur. Jam bangun dipasangkan dengan pagi berikutnya. Patokan pergantian malam adalah pukul 18.00. Jam sebelum 18.00 (misalnya 00.30) dibaca sebagai hari kalender berikutnya untuk malam yang dipilih.",
    wake:
      "Catat jam bangun aktual pada tanggal Anda bangun. Tepat pada patokan tetap dihitung sesuai patokan.",
    food:
      "Satu refleksi Pola Makan berlaku untuk semua jenis pola makan pada tanggal yang sama. Target berperiode menghitung jumlah kejadian.",
    attach:
      "Tandai apakah Attach dilakukan dan apakah sudah dibagikan ke grup. Refleksi dapat dibaca bersama di menu Progres Bersama.",
  };
  const deadline = shift(s.day, 7);
  return (
    '<aside class="stack tracker-context">' +
    (k === "sleep" || k === "wake" ? sleepHistoryPanel(s) : "") +
    '<section class="panel tilt-card"><div class="panel-head"><h2>Ringkasan target</h2>' +
    progressRing(doneCount, activeCount, false) +
    '</div><div class="meta-list">' +
    '<div class="meta-row"><span>Status tanggal ini</span><strong>' +
    (activeCount && doneCount === activeCount ? "Lengkap" : doneCount + "/" + activeCount + " selesai") +
    "</strong></div>" +
    (first
      ? '<div class="meta-row"><span>Aturan aktif</span><strong>' +
        esc(ruleText(first, s.day)) +
        "</strong></div>"
      : "") +
    '<div class="meta-row"><span>Batas pengisian</span><strong>' +
    fmt(deadline, { day: "numeric", month: "short" }) +
    " · 23.59 WIB</strong></div>" +
    '<div class="meta-row"><span>Perubahan target</span><strong>' +
    (first?.next ? "Mulai " + fmt(first.next.effective, { day: "numeric", month: "short" }) : "Paling cepat besok") +
    "</strong></div>" +
    "</div></section>" +
    weekChartPanel(s) +
    '<section class="panel burgundy-panel tilt-card"><h2>Catatan aturan</h2><p style="margin-top:6px">' +
    ruleNotes[k] +
    "</p></section>" +
    "</aside>"
  );
}

function habitCard(s, k, h) {
  const e = h.entry || {};
  const editable = h.rule && s.day <= s.today && (s.me.admin || s.day >= shift(s.today, -7));
  const cap = activeCap(h, s.day);
  const status = clockStatus(h);
  let field = "";
  if (h.mode === "clock") {
    field =
      clockDial(k, e.amount != null ? e.amount : null, cap) +
      ctl(
        k === "wake" ? "Jam bangun aktual" : "Jam mulai tidur",
        "amount",
        "time",
        e.amount != null ? clock(e.amount) : "",
        "required",
      ) +
      (k === "wake"
        ? "<small>Catat pada tanggal kamu bangun.</small>"
        : "<small>00.30 untuk Senin berarti Selasa dini hari.</small>");
  } else if (h.mode === "minutes") {
    const curVal = e.amount ?? "";
    const pct = cap ? Math.min(100, Math.round((Number(curVal || 0) / cap) * 100)) : 0;
    const isOver = k === "social" && cap != null && Number(curVal || 0) > cap;
    field =
      ctl("Durasi (menit)", "amount", "number", curVal, 'min="0" max="1440" required') +
      '<div class="preset-row" aria-label="Pilihan cepat menit">' +
      [0, 15, 30, 45, 60].map((v) => '<button type="button" class="preset-btn" data-preset="' + v + '">' + v + "m</button>").join("") +
      '<button type="button" class="preset-btn is-add" data-delta="5">+5</button>' +
      '<button type="button" class="preset-btn is-add" data-delta="15">+15</button>' +
      "</div>" +
      (cap != null
        ? '<div class="live-meter"><div class="live-meter-head"><span>Pratinjau terhadap target</span><strong class="live-meter-lbl ' +
          (isOver ? "is-over" : "") +
          '">' + (curVal === "" ? 0 : curVal) + " / " + cap + " menit</strong></div>" +
          '<div class="live-meter-track"><i class="live-meter-fill ' + (isOver ? "is-over" : "") + '" style="width:' + pct + '%"></i></div></div>'
        : "");
  } else if (h.mode === "count") {
    const val = e.amount ?? 0;
    field =
      '<div class="stepper-wrap"><span class="stepper-label">Jumlah kali</span><div class="stepper">' +
      '<button type="button" class="step-btn" data-step="-1" aria-label="Kurangi 1">−</button>' +
      '<input class="step-input" name="amount" type="number" min="0" required value="' + esc(val) + '">' +
      '<button type="button" class="step-btn" data-step="1" aria-label="Tambah 1">+</button>' +
      "</div></div>";
  } else {
    field =
      '<label class="check"><input type="checkbox" name="amount" ' +
      (e.amount ? "checked" : "") +
      "><span>" +
      (h.mode === "outreach" ? "Melakukan Attach" : "Mengikuti pola makan") +
      "</span></label>" +
      (h.mode === "outreach"
        ? '<label class="check"><input type="checkbox" name="shared" ' +
          (e.shared ? "checked" : "") +
          "><span>Sudah dibagikan ke grup</span></label>"
        : "");
  }
  return (
    '<section class="panel stack" data-goal-cap="' + (cap ?? "") + '" data-goal-kind="' + k + '"><div class="split"><div class="row">' +
    icon(k) +
    "<div><h3>" +
    esc(h.label) + (h.mode === "clock" ? " · " + fmt(s.day,{weekday:"short",day:"numeric",month:"short"}) : "") +
    "</h3><small>" +
    esc(ruleText(h, s.day)) +
    "</small></div></div>" +
    '<span class="state-text ' +
    (complete(h) ? "" : "is-pending") +
    '">' +
    (complete(h) ? "Lengkap" : h.entry ? "Perlu refleksi" : "Belum diisi") +
    "</span></div>" +
    (status
      ? '<p class="clock-result ' +
        (status === "Lewat patokan" ? "is-late" : "") +
        '"><span>' +
        clock(e.amount) +
        "</span><span>" +
        status +
        "</span></p>"
      : "") +
    (editable
      ? '<form class="form" data-form="entry" data-day="' + s.day + '" data-id="' +
        h.id +
        '">' +
        field +
        "<label>" +
        (k === "food"
          ? "Refleksi Pola Makan hari ini (untuk semua jenis)"
          : "Refleksi — apa yang membantu atau menghambatmu?") +
        '<small>Refleksi dapat dibaca anggota BHAP di Progres Bersama.</small><textarea name="note" maxlength="500" placeholder="Tulis refleksi singkat Anda hari ini…">' +
        esc(h.reflection ?? e.note) +
        '</textarea></label><button class="main wide">' +
        (h.entry ? "Simpan perubahan" : "Simpan catatan") +
        "</button></form>"
      : h.entry
        ? '<p class="sub">Isian tersimpan · <strong>' +
          esc(h.mode === "clock" ? clock(e.amount) : e.amount) +
          "</strong></p>"
        : s.day > s.today && k === "wake" ? field.replace("required", "disabled") + '<small>Pengisian dibuka pada tanggal bangun.</small>' : '<small>Pengisian untuk tanggal ini belum tersedia.</small>') +
    (h.next
      ? "<small>Target berikutnya mulai " + fmt(h.next.effective) + "</small>"
      : "") +
    targetForm(h) +
    "</section>"
  );
}

function sleepSessionForm(s, list) {
  if (!s.morning) {
    const currentLocation = globalThis.location;
    const localPreview = currentLocation?.port === "4173" &&
      ["localhost", "127.0.0.1"].includes(currentLocation.hostname);
    return '<section class="panel stack"><h2>Jam bangun</h2>' +
      (localPreview
        ? '<p>Untuk mengisi kedua jam sekaligus, gunakan pratinjau lokal terbaru. Data uji di sana tersimpan terpisah di browser ini.</p><a class="glacier-btn" href="http://127.0.0.1:4317/">Buka formulir tidur dan bangun</a>'
        : '<p>Pengisian jam bangun memerlukan pembaruan database oleh pengelola (migrasi 006).</p>') +
      '</section>' + list.map(h => habitCard(s, "sleep", h)).join("");
  }
  const clocks = ["sleep", "wake"].map(kind => {
    const habit = list.find(h => h.kind === kind);
    const day = kind === "wake" ? shift(s.day, 1) : s.day;
    const enabled = habit?.rule && day <= s.today &&
      (s.me.admin || day >= shift(s.today, -7));
    const title = kind === "wake" ? "Jam bangun" : "Jam tidur";
    const time = habit?.entry?.amount;
    const note = habit?.reflection ?? habit?.entry?.note;
    return {
      enabled,
      clock: '<section class="stack" data-clock-field="' + kind + '"><div class="row">' +
        icon(kind) + '<div><h3>' + title + '</h3><small>' + fmt(day) + ' · WIB</small></div></div>' +
        clockDial(kind, time ?? null, habit?.rule?.cap ?? null) +
        ctl(title, kind, "time", time == null ? "" : clock(time), enabled ? "" : "disabled") +
        (day > s.today ? '<small>Isi setelah bangun pada ' + fmt(day) + '.</small>' : '') + '</section>',
      note: '<label>Catatan ' + title.toLowerCase() + '<textarea name="' + kind + 'Note" maxlength="500" ' +
        (enabled ? "" : "disabled") + '>' + esc(note) + '</textarea></label>',
    };
  });
  const minutes = s.sleepHistory?.[0]?.minutes;
  return '<form class="panel form stack" data-form="sleepSession"><h2>Catatan satu malam</h2>' +
    '<div class="sleep-pair">' + clocks.map(c => c.clock).join("") + '</div>' +
    '<div class="meta-row"><strong>Durasi tidur</strong><output data-duration aria-live="polite">' +
    (minutes == null ? 'Menunggu pasangan jam' : durationText(minutes)) + '</output></div>' +
    '<div class="sleep-pair">' + clocks.map(c => c.note).join("") + '</div>' +
    '<small>Catatan tidur dan bangun dapat dibaca anggota BHAP di Progres Bersama.</small>' +
    '<button class="main wide" type="submit" ' + (clocks.some(c => c.enabled) ? '' : 'disabled') +
    '>Simpan catatan tidur dan bangun</button></form>' +
    '<section class="panel stack">' + list.map(h => '<div><h3>' + esc(h.label) + '</h3>' +
      targetForm(h) + '</div>').join("") + '</section>';
}

export function tracker(s, k, compact = false) {
  if (k === "wake") k = "sleep";
  const list = s.habits.filter((h) => h.kind === k);
  if (k === "sleep" && s.morning) list.push(s.morning);
  const addFoodPanel =
    k === "food"
      ? '<section class="panel stack"><h2>Tambah jenis pola makan</h2><p class="sub">Buat target baru berbasis hitungan kejadian per periode atau centang harian.</p><form class="form" data-form="add">' +
        ctl("Nama target", "label", "text", "", 'required maxlength="80"') +
        '<label>Cara mencatat<select name="mode"><option value="count">Hitung jumlah kali</option><option value="check">Centang setiap hari</option></select></label>' +
        ctl("Batas jumlah kali", "cap", "number", 1, 'required min="0"') +
        spanSelect("week", Object.keys(spans)) +
        '<button class="main">Tambah target</button></form></section>'
      : "";
  return (
    '<header class="heading tracker-heading"><button type="button" class="screen-back" data-tab="checkin">' +
    svg("back") + 'Semua tracker</button><div><h1>' +
    labels[k] +
    '</h1><p class="sub">' +
    fmt(s.day) +
    "</p></div>" +
    dateNav(s) +
    "</header>" +
    strip(s) +
    '<div class="tracker-layout view-enter"><nav class="panel tracker-rail" aria-label="Pilih tracker"><div class="ledger">' +
    trackerRows(s.habits.filter((h) => h.rule), s.day, k) +
    '</div></nav><div class="stack tracker-form-column">' +
    (k === "sleep" && s.day === s.today ? '<button type="button" class="glacier-btn" data-date="' + shift(s.today,-1) + '">Isi jam bangun pagi ini · malam sebelumnya</button>' : "") +
    (k === "sleep" ? sleepSessionForm(s, list) : list.map(h => habitCard(s, k, h)).join("")) +
    addFoodPanel +
    "</div>" +
    '<details class="tracker-disclosure" ' + (compact ? "" : "open") +
    '><summary>Riwayat dan aturan</summary>' + trackerContextAside(s, k, list) + '</details>' +
    "</div>"
  );
}

export function group(rows, period, date, state) {
  const weekEnd = shift(date, (7 - new Date(date + "T12:00Z").getUTCDay()) % 7);
  const live = period === "live";
  const start =
    period === "month" ? date.slice(0, 7) + "-01" : shift(weekEnd, -6);
  const lastMonthDay = new Date(date + "T12:00Z");
  lastMonthDay.setUTCMonth(lastMonthDay.getUTCMonth() + 1, 0);
  const end = live
    ? state.today
    : period === "week"
      ? weekEnd
      : iso(lastMonthDay);
  const sum = (items, key) => items.reduce((n, r) => n + r[key], 0);
  const items = rows.flatMap((m) => m.items);
  const totalFilled = sum(items, "filled");
  const totalExpected = sum(items, "expected");

  return (
    '<header class="heading"><div><h1>Progres bersama</h1><p class="sub">' +
    fmt(start) +
    " – " +
    fmt(end) +
    " WIB</p></div></header>" +
    '<section class="group-hero view-enter" data-crystal-slot><div><h2>' +
    (live ? "Pengisian minggu berjalan" : "Kelengkapan periode") +
    '</h2><div class="big"><span data-count-to="' + totalFilled + '">' +
    totalFilled +
    "</span> / " +
    totalExpected +
    "</div><p>catatan lengkap dari " +
    rows.length +
    " anggota</p></div>" +
    progressRing(totalFilled, totalExpected, true) +
    "</section>" +
    '<form class="filter-bar view-enter" data-form="group"><label>Tampilan<select name="span">' +
    [
      ...(Array.isArray(state.notifications)
        ? [["live", "Minggu berjalan"]]
        : []),
      ["week", "Rekap mingguan"],
      ["month", "Rekap bulanan"],
    ]
      .map(
        ([k, v]) =>
          '<option value="' +
          k +
          '" ' +
          (k === period ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    "</select></label>" +
    '<label>Tanggal dalam periode<span class="date-field-wrap ' +
    (live ? "is-disabled" : "") +
    '">' +
    svg("calendar") +
    '<span class="group-date-text">' +
    fmt(date, { day: "numeric", month: "long", year: "numeric" }) +
    '</span><input type="date" name="day" value="' +
    esc(date) +
    '" ' +
    (live ? "disabled" : "required") +
    "></span></label>" +
    '<button class="main">Tampilkan</button></form>' +
    '<div class="tiles section view-enter">' +
    rows
      .map((m, i) => {
        const mf = sum(m.items, "filled");
        const me = sum(m.items, "expected");
        return (
          '<section class="panel stack tilt-card" style="--i:' + i + '"><div class="split"><div><h2>' +
          esc(m.name) +
          '</h2><small class="tabular">' +
          mf +
          " dari " +
          me +
          " catatan lengkap</small></div>" +
          progressRing(mf, me, false) +
          "</div><details><summary>Rincian tracker</summary>" +
          m.items
            .map(
              (r) =>
                '<div class="memberline"><strong>' +
                esc(r.label) +
                "</strong><small>" +
                r.filled +
                "/" +
                r.expected +
                (live
                  ? " hari lengkap"
                  : " hari lengkap · " +
                    r.met +
                    " tercapai · " +
                    r.missed +
                    " terlewat · " +
                    r.pending +
                    " belum dinilai") +
                (r.average_minutes != null ? "<br>Rata-rata tidur · " + durationText(r.average_minutes) + " (" + r.nights + " malam)" : "") +
                (r.incomplete_days?.length
                  ? "<br>Belum lengkap · " +
                    r.incomplete_days
                      .map((d) => fmt(d, { day: "numeric", month: "short" }))
                      .join(", ")
                  : "") +
                '</small><div class="progress"><i style="--w:' +
                (100 * r.filled) / (r.expected || 1) +
                '%"></i></div></div>',
            )
            .join("") +
          "</details><details><summary>Refleksi anggota</summary>" +
          ((m.reflections ?? [])
            .map(
              (r) =>
                '<p class="reflection-note"><strong>' +
                fmt(r.day) +
                " · " +
                esc(labels[r.kind] || "Mingguan") +
                "</strong><br>" +
                esc(r.body) +
                "</p>",
            )
            .join("") || '<p class="sub section">Belum ada refleksi.</p>') +
          "</details>" +
          (period === "week" &&
          m.id === state.me.id &&
          weekEnd >= shift(state.today, -7)
            ? '<form class="form" data-form="weeklyReflection" data-day="' +
              weekEnd +
              '"><label>Refleksi mingguan (opsional)<textarea name="note" required maxlength="500">' +
              esc(m.reflections.find((r) => r.kind === "weekly")?.body) +
              '</textarea></label><button class="glacier-btn">Simpan refleksi mingguan</button></form>'
            : "") +
          "</section>"
        );
      })
      .join("") +
    "</div>"
  );
}

export function profile(s, standalone) {
  const android = /Android/i.test(navigator.userAgent);
  return (
    '<header class="heading"><div><h1>Profil</h1><p class="sub">' +
    esc(s.me.email) +
    '</p></div></header><div class="profile-layout view-enter"><section class="panel stack tilt-card"><h2>Akun pribadi</h2>' +
    '<form class="form" data-form="profile">' +
    ctl("Nama tampilan", "label", "text", s.me.name, 'required maxlength="60"') +
    '<button class="main">Simpan nama</button></form>' +
    '<div class="meta-list"><div class="meta-row"><span>Email terdaftar</span><strong>' +
    esc(s.me.email) +
    '</strong></div><div class="meta-row"><span>Zona waktu laporan</span><strong>Asia/Jakarta (WIB)</strong></div></div>' +
    '<div class="controls"><button class="glacier-btn" data-tab="guide">Panduan BHAP</button><button class="ghost" data-go="logout">Keluar dari akun</button></div></section>' +
    (!standalone
      ? '<section class="panel ice stack tilt-card"><h2>Pasang BHAP di perangkat</h2><p class="sub">Tambahkan ke layar utama agar mudah dibuka setiap hari seperti aplikasi bawaan.</p><div class="controls">' +
        (android ? ["Android", "iOS"] : ["iOS", "Android"])
          .map(
            (t) =>
              '<button class="ghost" data-install="' +
              t +
              '">Panduan ' +
              t +
              "</button>",
          )
          .join("") +
        '</div><p id="instructions" class="sub"></p><div class="meta-list"><div class="meta-row"><span>Akses offline</span><strong>Kerangka aplikasi tersimpan</strong></div><div class="meta-row"><span>Simpan catatan</span><strong>Memerlukan koneksi internet</strong></div></div></section>'
      : '<section class="panel ice stack tilt-card"><h2>Aplikasi terpasang</h2><p class="sub">BHAP sedang dijalankan dalam mode aplikasi layar utama.</p><div class="meta-list"><div class="meta-row"><span>Status tampilan</span><strong>Mandiri (Standalone)</strong></div><div class="meta-row"><span>Zona waktu</span><strong>Asia/Jakarta (WIB)</strong></div></div></section>') +
    "</div>"
  );
}

export function guide() {
  return (
    '<header class="heading"><button type="button" class="screen-back" data-tab="profile">' +
    svg("back") + 'Profil</button><div><h1>Panduan penggunaan</h1><p class="sub">Ketuk nomor penanda untuk menyorot bagian antarmuka terkait.</p></div></header>' +
    '<section class="guide-spread reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Saat Teduh</span><span>Sen, 21 Des 2026</span></div><div class="mock-body">' +
    '<div class="mock-field is-highlight" data-pin="1"><div><small>Durasi (menit)</small><br><strong>25</strong></div><span class="callout-pin">1</span></div>' +
    '<div class="mock-textarea" data-pin="2"><span>“Pagi ini lebih tenang karena ponsel ditaruh di luar kamar.”</span><span class="callout-pin glacier">2</span></div>' +
    '<div class="mock-btn-row" data-pin="3"><span class="mock-btn">Simpan catatan</span><span class="callout-pin">3</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Langkah 01</div><h2>Isi hasil dan refleksi harian</h2><p>Setiap catatan harian terdiri dari dua bagian agar tidak berhenti pada angka semata, melainkan menjadi bahan pertumbuhan bersama.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin">1</span><div><strong>Angka nol &amp; centang kosong tetap sah</strong><p>Selama tombol simpan ditekan, nilai 0 atau centang kosong tercatat sebagai sudah diisi.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin glacier">2</span><div><strong>Refleksi melengkapi catatan</strong><p>Status berubah menjadi Lengkap setelah refleksi diisi. Refleksi dapat dibaca seluruh anggota di Progres Bersama.</p></div></div>' +
    '<div class="callout-item" data-pin="3"><span class="callout-pin">3</span><div><strong>Batas pengisian 7 hari WIB</strong><p>Catatan dapat diubah atau dilengkapi hingga pukul 23.59 WIB pada hari ke-7 setelah tanggal tersebut.</p></div></div>' +
    "</div></div></section>" +
    '<section class="guide-spread is-flipped reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Jam Tidur · Malam Senin</span><span>Patokan 23:30</span></div><div class="mock-body">' +
    '<div class="mock-timeline">' +
    '<div class="mock-slot"><small>Mulai hari malam</small><strong>18:00</strong><small>Batas pergantian</small></div>' +
    '<div class="mock-slot is-ok"><small>Senin malam</small><strong>23:10</strong><small>Sesuai patokan</small></div>' +
    '<div class="mock-slot is-late"><small>Selasa dini hari</small><strong>00:30</strong><small>Lewat patokan</small></div>' +
    "</div>" +
    '<div class="mock-field is-glacier" data-pin="1"><div><small>Perbandingan urutan waktu</small><br><strong>18:00 → 23:30 → 00:30</strong></div><span class="callout-pin glacier">1</span></div>' +
    '<div class="mock-field is-highlight" data-pin="2"><div><small>Jam Bangun (tanggal bangun)</small><br><strong>06:00 · Sesuai patokan</strong></div><span class="callout-pin">2</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Langkah 02</div><h2>Pahami aturan tengah malam</h2><p>Tidur yang melewati pukul 00.00 sering membingungkan jika tidak memiliki batas pergantian. Sistem menggunakan patokan pukul 18.00 WIB.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin glacier">1</span><div><strong>Jam sebelum 18.00 masuk dini hari</strong><p>Pilih Senin untuk mencatat tidur Senin malam. Isian 00.30 otomatis dibaca sebagai Selasa dini hari dan dibandingkan dengan target Senin.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin">2</span><div><strong>Jam Bangun mengikuti hari Anda bangun</strong><p>Bangun tepat pada jam patokan tetap dinilai sesuai patokan pribadi Anda.</p></div></div>' +
    "</div></div></section>" +
    '<section class="guide-spread reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Atur target</span><span>Pola Makan · Mingguan</span></div><div class="mock-body">' +
    '<div class="mock-rule-bar">' +
    '<div class="mock-rule-box"><small>Berlaku saat ini</small><strong>Maks 3× / minggu</strong></div>' +
    "<span>→</span>" +
    '<div class="mock-rule-box is-next"><small>Mulai periode baru</small><strong>Maks 2× / minggu</strong></div>' +
    "</div>" +
    '<div class="mock-field is-highlight" data-pin="1"><div><small>Target harian (Sosmed / Teduh / Tidur)</small><br><strong>Aktif paling cepat besok</strong></div><span class="callout-pin">1</span></div>' +
    '<div class="mock-field is-glacier" data-pin="2"><div><small>Refleksi Pola Makan</small><br><strong>1 refleksi untuk semua jenis</strong></div><span class="callout-pin glacier">2</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Langkah 03</div><h2>Mengubah target tanpa merusak riwayat</h2><p>Perubahan target selalu berlaku ke depan agar penilaian hari-hari sebelumnya tetap adil dan konsisten.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin">1</span><div><strong>Tanggal efektif otomatis</strong><p>Target harian baru mulai berlaku besok. Target mingguan, 14 hari, dan bulanan mengikuti awal periode berikutnya (Senin / tanggal 1).</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin glacier">2</span><div><strong>Kuota makanan &amp; refleksi tunggal</strong><p>Kuota menghitung jumlah kejadian. Satu refleksi Pola Makan otomatis berlaku untuk semua jenis pola makan pada hari tersebut.</p></div></div>' +
    "</div></div></section>" +
    '<section class="guide-spread is-flipped reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Progres Bersama</span><span>Minggu Berjalan</span></div><div class="mock-body">' +
    '<div class="mock-member-row"><strong>Anggota A</strong><span class="mock-mini-prog"><i style="width:92%"></i></span><span>11/12</span></div>' +
    '<div class="mock-member-row"><strong>Anggota B</strong><span class="mock-mini-prog"><i style="width:75%"></i></span><span>9/12</span></div>' +
    '<div class="mock-field is-highlight" data-pin="1"><div><small>Email rekap mingguan</small><br><strong>Setiap hari Minggu · Snapshot</strong></div><span class="callout-pin">1</span></div>' +
    '<div class="mock-field is-glacier" data-pin="2"><div><small>Laporan PDF bulanan</small><br><strong>Tersedia tiap tanggal 8</strong></div><span class="callout-pin glacier">2</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Langkah 04</div><h2>Pantau kebersamaan &amp; laporan berkala</h2><p>Halaman Progres Bersama menghitung ulang data yang masuk terlambat sehingga gambaran kelompok selalu akurat.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin">1</span><div><strong>Rekap mingguan lewat email</strong><p>Dikirim setiap Minggu sebagai ringkasan (snapshot) minggu tersebut. Pengisian susulan tetap memperbarui angka di web.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin glacier">2</span><div><strong>PDF bulanan setelah masa tenggang</strong><p>Diterbitkan setiap tanggal 8 agar seluruh catatan akhir bulan memiliki 7 hari pengisian tambahan sebelum dikunci ke PDF.</p></div></div>' +
    "</div></div></section>"
  );
}
