export const labels = {
  dashboard: "Dashboard",
  social: "Sosmed Tracker",
  quiet: "Saat Teduh Tracker",
  sleep: "Jam Tidur",
  wake: "Jam Bangun",
  food: "Pola Makan Tracker",
  attach: "Attach Tracker",
  guide: "Panduan",
  group: "Progres Bersama",
};
const paths = {
  brand:
    "M3 20c7-1 12-6 12-14 M11 14C5 14 3 10 3 7c5 0 9 3 8 7 M15 10c0-5 4-8 8-8 0 5-3 9-8 8",
  social: "M8 3h8v18H8z M11 18h2",
  quiet: "M2 5q6-2 10 2 4-4 10-2v14q-6-2-10 2-4-4-10-2z M12 7v14",
  wake: "M3 16h18 M7 15a5 5 0 0 1 10 0 M12 3v4 M3 7l3 3 M21 7l-3 3",
  sleep: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z",
  food: "M5 3v6q0 4 3 4t3-4V3 M8 3v19 M19 22V3q-6 6-4 10h4",
  attach: "M3 12l5-6 5 1 4-1 5 6-7 8-4-1-8-7 M8 6l-5 6 M14 8l-4 4 2 2 4-3 4 4",
};
const svg = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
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
  '<div class="brand"><span class="mark">' +
  svg("brand") +
  "</span>BHAP <small>Growth Tracker</small></div>";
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
export function login(signup) {
  return (
    '<div class="login"><div class="login-grid"><section class="cover">' +
    brand +
    '<h1>Bertumbuh<br><em>bersama.</em></h1></section><section class="login-form"><h2>' +
    (signup ? "Buat akun" : "Selamat datang") +
    '</h2><p class="sub">Catat langkah sehari-hari untuk bertumbuh bersama dalam Kristus.</p><button class="ghost wide" data-go="google">Lanjutkan dengan Google</button><div class="divider">atau gunakan email</div><form class="form" data-form="login">' +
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
    '<button class="main">' +
    (signup ? "Daftar" : "Masuk") +
    '</button></form><button class="text" data-go="signup">' +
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
function ruleText(h, day) {
  const r = h.rule;
  if (!r)
    return h.next ? "Mulai " + fmt(h.next.effective) : "Target belum diatur";
  if (r.cap == null && h.kind === "wake") return "Patokan belum diatur";
  if (r.cap == null) return "Target belum diatur";
  if (h.kind === "social") {
    const n = new Date(day + "T12:00Z").getUTCDay();
    return (
      "Maksimal " +
      ((n === 5 ? r.friday : [0, 6].includes(n) ? r.weekend : null) ?? r.cap) +
      " menit"
    );
  }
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
function dailyResult(h, day) {
  if (!h.entry) return h.label + " · " + ruleText(h, day) + " · Belum diisi";
  const n = h.entry.amount;
  const value =
    h.mode === "clock"
      ? clock(n)
      : h.mode === "minutes"
        ? n + " menit"
        : h.mode === "count"
          ? n + " kali"
          : n
            ? "Dilakukan"
            : "Tidak dilakukan";
  return (
    h.label +
    " · " +
    value +
    (clockStatus(h) ? " · " + clockStatus(h) : "") +
    (complete(h) ? " · Lengkap" : " · Refleksi belum diisi")
  );
}
const noticeTitles = {
  reminder: "Pengingat pengisian",
  week: "Rekap mingguan",
  month: "Laporan bulanan",
};
export function inbox(s, opened) {
  if (!Array.isArray(s.notifications))
    return '<header class="heading"><h1>Notifikasi saya</h1></header><section class="panel"><p>Riwayat notifikasi belum tersedia pada versi server ini.</p></section>';
  return (
    '<header class="heading"><h1>Notifikasi saya</h1></header><div class="stack">' +
    (s.notifications
      .map((n) => {
        const open = n.id === opened;
        return (
          '<article class="panel message ' +
          (n.seen ? "" : "unread") +
          '"><div class="split"><div><small>' +
          fmt(n.day, { day: "numeric", month: "long", year: "numeric" }) +
          " · " +
          (n.seen ? "Sudah dibaca" : "Belum dibaca") +
          "</small><h2>" +
          noticeTitles[n.kind] +
          '</h2></div><button data-open-notice="' +
          n.id +
          '" aria-expanded="' +
          open +
          '">' +
          (open ? "Tutup" : "Baca detail") +
          "</button></div>" +
          (open
            ? "<p>" +
              (n.kind === "reminder"
                ? "Belum lengkap saat pengingat dibuat"
                : "Kelengkapan saat laporan diterbitkan") +
              '</p><p class="notice-body">' +
              esc(n.detail) +
              '</p><div class="controls">' +
              (n.kind === "reminder"
                ? '<button data-reminder="' +
                  n.day +
                  '">Lihat tracker tanggal ini</button>'
                : n.kind === "month"
                  ? '<button data-pdf="' + n.day + '">Unduh PDF</button>'
                  : '<button data-recap="' +
                    n.day +
                    '">Lihat rekap minggu ini</button>') +
              '<button class="ghost" data-remove-notice="' +
              n.id +
              '">Hapus dari riwayat</button></div>'
            : "") +
          "</article>"
        );
      })
      .join("") ||
      '<section class="panel"><p>Riwayat notifikasi kosong.</p></section>') +
    "</div>"
  );
}
export function dashboard(s) {
  const active = s.habits.filter((h) => h.rule),
    done = active.filter(complete).length;
  const chart =
    '<section class="panel ice"><h2>Ritme pengisian</h2><div class="chart">' +
    s.weekDays
      .map((d) => {
        const future = d.date > s.today;
        const percent = (100 * d.filled) / (d.expected || 1);
        return (
          '<button data-date="' +
          d.date +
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
          '</small><span><i style="height:' +
          percent +
          '%"></i></span>' +
          fmt(d.date, { weekday: "narrow" }) +
          "</button>"
        );
      })
      .join("") +
    "</div><small>Jumlah catatan terisi per hari</small></section>";
  const gaps = s.gaps.filter((g) => g.day < s.today);
  return (
    '<section class="hero heading"><div><h1>Shalom, ' +
    esc(s.person) +
    '.</h1><div class="hero-date">' +
    fmt(s.day) +
    "</div><p>" +
    (active.length === done && done
      ? "Semua catatan untuk tanggal ini sudah lengkap."
      : active.length - done + " catatan menunggu untuk diisi.") +
    '</p><button class="main" data-tab="' +
    (active.find((h) => !complete(h))?.kind || "group") +
    '">' +
    (active.some((h) => !complete(h))
      ? "Isi tracker"
      : "Lihat progres bersama") +
    ' →</button></div></section><div class="layout"><section class="panel"><h2>Tracker pribadi</h2>' +
    strip(s) +
    '<div class="stack">' +
    ["social", "quiet", "sleep", "wake", "food", "attach"]
      .map((k) => {
        const list = active.filter((h) => h.kind === k);
        return (
          '<button class="track card" data-tab="' +
          k +
          '">' +
          icon(k) +
          "<span><strong>" +
          labels[k] +
          "</strong><small>" +
          (list.length
            ? list.map((h) => esc(dailyResult(h, s.day))).join("<br>")
            : "Belum ada target aktif") +
          '</small></span><span class="arrow">↗</span></button>'
        );
      })
      .join("") +
    '</div></section><aside class="stack"><section class="panel dark"><h2>Catatan harian</h2><div class="big">' +
    done +
    " / " +
    active.length +
    '</div><small>catatan terisi</small><div class="progress"><i style="width:' +
    (100 * done) / (active.length || 1) +
    '%;background:#b8dfe9"></i></div></section>' +
    chart +
    '<section class="panel"><h2>Progres bersama</h2><p>Lihat pengisian dan refleksi ketujuh anggota minggu ini.</p><button data-tab="group">Buka progres bersama</button></section>' +
    '<section class="panel"><h2>Pengingat</h2>' +
    (gaps.length
      ? gaps
          .map(
            (g) =>
              '<button class="text wide split" data-date="' +
              g.day +
              '">' +
              fmt(g.day, { day: "numeric", month: "short" }) +
              " <span>" +
              g.missing +
              " belum lengkap →</span></button>",
          )
          .join("")
      : "<p>Catatan hari sebelumnya sudah lengkap.</p>") +
    "</section>" +
    (s.me.name === s.person
      ? '<section class="panel"><h2>Notifikasi saya</h2><p>' +
        (Array.isArray(s.notifications) ? s.notifications.filter((n) => !n.seen).length + " belum dibaca" : "Riwayat belum tersedia pada versi server ini.") +
        "</p>" +
        (s.notifications?.[0]
          ? "<small>" +
            noticeTitles[s.notifications[0].kind] +
            " · " +
            fmt(s.notifications?.[0].day) +
            "</small>"
          : "") +
        '<button class="text wide" data-tab="inbox">Lihat riwayat →</button></section>'
      : "") +
    reportLinks(s) +
    "</aside></div>"
  );
}
function reportLinks(s) {
  return s.reports?.length
    ? '<section class="panel"><h2>Laporan bulanan</h2>' +
        s.reports
          .map(
            (d) =>
              '<button class="text wide" data-pdf="' +
              d +
              '">Unduh PDF · ' +
              fmt(d, { month: "long", year: "numeric" }) +
              "</button>",
          )
          .join("") +
        "</section>"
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
    "<button>" +
    (h.kind === "wake"
      ? "Simpan patokan berikutnya"
      : "Simpan target berikutnya") +
    "</button></form></details>"
  );
}
function clockHistory(s, kind) {
  if (!Array.isArray(s.clockHistory)) return "";
  const days = s.clockHistory.filter((row) => row.kind === kind);
  return (
    '<section class="panel section"><h2>Riwayat tujuh hari</h2>' +
    (days.length
      ? days
          .map((row) => {
            const status = clockStatus({
              kind,
              mode: "clock",
              rule: { cap: row.cap },
              entry: row.amount == null ? null : { amount: row.amount },
            });
            return (
              '<button class="history-day" data-date="' +
              row.day +
              '"><span>' +
              fmt(row.day, {
                weekday: "short",
                day: "numeric",
                month: "short",
              }) +
              "</span><span><strong>" +
              (row.amount == null ? "Belum diisi" : clock(row.amount)) +
              "</strong><small>" +
              (row.cap == null
                ? "Patokan belum diatur"
                : "Patokan " + clock(row.cap)) +
              (status ? " · " + status : "") +
              "</small></span></button>"
            );
          })
          .join("")
      : "<p>Belum ada tanggal aktif pada periode ini.</p>") +
    "</section>"
  );
}
export function tracker(s, k) {
  const list = s.habits.filter((h) => h.kind === k);
  return (
    '<header class="heading"><h1>' +
    labels[k] +
    '</h1><p class="sub">' +
    fmt(s.day) +
    "</p></header>" +
    strip(s) +
    '<div class="tiles">' +
    list
      .map((h) => {
        const e = h.entry || {},
          editable = h.rule && (s.me.admin || s.day >= shift(s.today, -7));
        const field =
          h.mode === "clock"
            ? ctl(
                k === "wake" ? "Jam bangun aktual" : "Jam mulai tidur",
                "amount",
                "time",
                e.amount != null ? clock(e.amount) : "",
                "required",
              ) +
              (k === "wake"
                ? "<small>Catat pada tanggal kamu bangun.</small>"
                : "<small>00.30 untuk Senin berarti Selasa dini hari.</small>")
            : h.mode === "minutes" || h.mode === "count"
              ? ctl(
                  h.mode === "minutes" ? "Durasi (menit)" : "Jumlah kali",
                  "amount",
                  "number",
                  e.amount,
                  'min="0" required ' +
                    (h.mode === "minutes" ? 'max="1440"' : ""),
                )
              : '<label class="check"><input type="checkbox" name="amount" ' +
                (e.amount ? "checked" : "") +
                ">" +
                (h.mode === "outreach"
                  ? "Melakukan Attach"
                  : "Mengikuti pola makan") +
                "</label>" +
                (h.mode === "outreach"
                  ? '<label class="check"><input type="checkbox" name="shared" ' +
                    (e.shared ? "checked" : "") +
                    ">Sudah dibagikan ke grup</label>"
                  : "");
        return (
          '<section class="panel stack"><div class="row">' +
          icon(k) +
          "<div><h3>" +
          esc(h.label) +
          "</h3><small>" +
          esc(ruleText(h, s.day)) +
          "</small></div></div>" +
          (clockStatus(h)
            ? '<p class="clock-result">' +
              clock(e.amount) +
              " · " +
              clockStatus(h) +
              "</p>"
            : "") +
          (h.entry && !complete(h)
            ? "<small>Hasil tersimpan · refleksi belum diisi</small>"
            : "") +
          (editable
            ? '<form class="form" data-form="entry" data-id="' +
              h.id +
              '">' +
              field +
              "<label>" +
              (["sleep", "wake"].includes(k) ? clockHistory(s, k) : "") +
              (k === "food"
                ? "Refleksi Pola Makan hari ini (untuk semua jenis)"
                : "Apa yang membantu atau menghambatmu?") +
              '<small>Refleksi bisa dibaca anggota BHAP di Progres Bersama.</small><textarea name="note" maxlength="500">' +
              esc(h.reflection ?? e.note) +
              '</textarea></label><button class="main">' +
              (h.entry ? "Simpan perubahan" : "Simpan catatan") +
              "</button></form>"
            : h.entry
              ? "<p>Isian tersimpan · " +
                esc(h.mode === "clock" ? clock(e.amount) : e.amount) +
                "</p>"
              : "<small>Pengisian untuk tanggal ini belum tersedia.</small>") +
          (h.next
            ? "<small>Target berikutnya mulai " +
              fmt(h.next.effective) +
              "</small>"
            : "") +
          targetForm(h) +
          "</section>"
        );
      })
      .join("") +
    "</div>" +
    (k === "food"
      ? '<section class="panel section"><details><summary>Tambah jenis pola makan</summary><form class="form" data-form="add">' +
        ctl("Nama target", "label", "text", "", 'required maxlength="80"') +
        '<label>Cara mencatat<select name="mode"><option value="count">Hitung jumlah kali</option><option value="check">Centang setiap hari</option></select></label>' +
        ctl("Batas jumlah kali", "cap", "number", 1, 'required min="0"') +
        spanSelect("week", Object.keys(spans)) +
        '<button class="main">Tambah target</button></form></details></section>'
      : "")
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
  return (
    '<header class="heading"><h1>Progres bersama</h1><p class="sub">' +
    fmt(start) +
    " – " +
    fmt(end) +
    ' WIB</p></header><section class="panel ice"><h2>' +
    (live ? "Pengisian minggu berjalan" : "Kelengkapan periode") +
    '</h2><div class="big">' +
    sum(items, "filled") +
    " / " +
    sum(items, "expected") +
    "</div><p>catatan lengkap dari " +
    rows.length +
    ' anggota</p></section><form class="controls section" data-form="group"><label>Tampilan<select name="span">' +
    [
      ...(Array.isArray(state.notifications) ? [["live", "Minggu berjalan"]] : []),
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
    ctl(
      "Tanggal dalam periode",
      "day",
      "date",
      date,
      live ? "disabled" : "required",
    ) +
    '<button class="main">Tampilkan</button></form><div class="tiles section">' +
    rows
      .map(
        (m) =>
          '<section class="panel"><h2>' +
          esc(m.name) +
          "</h2><p>" +
          sum(m.items, "filled") +
          " dari " +
          sum(m.items, "expected") +
          " catatan lengkap</p><details><summary>Rincian tracker</summary>" +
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
                (r.incomplete_days?.length
                  ? "<br>Belum lengkap · " +
                    r.incomplete_days
                      .map((d) => fmt(d, { day: "numeric", month: "short" }))
                      .join(", ")
                  : "") +
                '</small><div class="progress"><i style="width:' +
                (100 * r.filled) / (r.expected || 1) +
                '%"></i></div></div>',
            )
            .join("") +
          "</details><details><summary>Refleksi anggota</summary>" +
          ((m.reflections ?? [])
            .map(
              (r) =>
                "<p><strong>" +
                fmt(r.day) +
                " · " +
                esc(labels[r.kind] || "Mingguan") +
                "</strong><br>" +
                esc(r.body) +
                "</p>",
            )
            .join("") || "<p>Belum ada refleksi.</p>") +
          "</details>" +
          (period === "week" &&
          m.id === state.me.id &&
          weekEnd >= shift(state.today, -7)
            ? '<form class="form" data-form="weeklyReflection" data-day="' +
              weekEnd +
              '"><label>Refleksi mingguan (opsional)<textarea name="note" required maxlength="500">' +
              esc(m.reflections.find((r) => r.kind === "weekly")?.body) +
              "</textarea></label><button>Simpan refleksi mingguan</button></form>"
            : "") +
          "</section>",
      )
      .join("") +
    "</div>"
  );
}
export function profile(s, standalone) {
  const android = /Android/i.test(navigator.userAgent);
  return (
    '<header class="heading"><h1>Profil</h1></header><div class="tiles"><section class="panel stack"><h2>Akun pribadi</h2><p>' +
    esc(s.me.email) +
    '</p><form class="form" data-form="profile">' +
    ctl("Nama", "label", "text", s.me.name, 'required maxlength="60"') +
    '<button class="main">Simpan nama</button></form><button data-go="logout">Keluar</button></section>' +
    (!standalone
      ? '<section class="panel ice"><h2>Pasang BHAP</h2><div class="controls">' +
        (android ? ["Android", "iOS"] : ["iOS", "Android"])
          .map(
            (t) =>
              '<button class="ghost" data-install="' +
              t +
              '">' +
              t +
              "</button>",
          )
          .join("") +
        '</div><p id="instructions" class="section"></p></section>'
      : "") +
    "</div>"
  );
}
export function guide() {
  return (
    '<header class="heading"><h1>Panduan</h1></header><div class="tiles">' +
    [
      [
        "Isi catatan harian",
        "Pilih tanggal dan tracker, isi hasilnya, lalu simpan. Angka nol dan centang yang kosong tetap tercatat setelah disimpan. Catatan lengkap setelah hasil dan refleksi terisi. Refleksi dapat dibaca semua anggota di Progres Bersama. Pengisian ditutup tujuh hari setelah tanggal catatan, pukul 23.59 WIB.",
      ],
      [
        "Malam setelah tengah malam",
        "Pilih Senin untuk mencatat tidur Senin malam. Jam 00.30 dihitung sebagai Selasa dini hari. Jam sebelum 18.00 masuk ke hari kalender berikutnya saat dibandingkan dengan target.",
      ],
      [
        "Perubahan target",
        "Target harian baru berlaku paling cepat besok. Target berperiode mengikuti batas periode berikutnya. Minggu dimulai Senin, dan bulan mengikuti kalender WIB.",
      ],
      [
        "Rekap dan laporan",
        "Ringkasan mingguan dikirim melalui email setiap Minggu. Catatan yang menyusul memperbarui progres bersama. PDF bulanan tersedia setelah tujuh hari pengisian tambahan berakhir.",
      ],
    ]
      .map(
        ([a, b]) =>
          '<section class="panel"><h2>' + a + "</h2><p>" + b + "</p></section>",
      )
      .join("") +
    "</div>"
  );
}
