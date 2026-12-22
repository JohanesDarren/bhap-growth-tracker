export const labels = {
  dashboard: "Home",
  social: "Social Media",
  quiet: "Quiet Time",
  sleep: "Sleep & Wake",
  wake: "Wake Up",
  food: "Eating Pattern",
  attach: "Attach",
  group: "Together",
  guide: "Guide",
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
  dashboard: "m3 10.5 9-7.5 9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z",
  checkin: "M13 20H5V4h14v8 M8 8h8 M8 12h4 M14 17l2 2 5-5",
  plus: "M12 5v14 M5 12h14",
  guide: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9.2 9a3 3 0 0 1 5.6 1c0 2-3 2.5-3 4 M12 17h.01",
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

function mascotEyePair(cx1, cx2, cy, r = 5.2) {
  return (
    '<g class="m-eyes">' +
    '<circle cx="' + cx1 + '" cy="' + cy + '" r="' + r + '" fill="#fff"/>' +
    '<circle cx="' + cx2 + '" cy="' + cy + '" r="' + r + '" fill="#fff"/>' +
    '<g class="m-pupil">' +
    '<circle cx="' + cx1 + '" cy="' + cy + '" r="' + (r * 0.56).toFixed(1) + '" fill="#261221"/>' +
    '<circle cx="' + (cx1 + 1.2) + '" cy="' + (cy - 1.2) + '" r="' + (r * 0.22).toFixed(1) + '" fill="#fff"/>' +
    '<circle cx="' + cx2 + '" cy="' + cy + '" r="' + (r * 0.56).toFixed(1) + '" fill="#261221"/>' +
    '<circle cx="' + (cx2 + 1.2) + '" cy="' + (cy - 1.2) + '" r="' + (r * 0.22).toFixed(1) + '" fill="#fff"/>' +
    "</g>" +
    '<g class="m-lids" aria-hidden="true">' +
    '<path d="M' + (cx1 - r + 0.5) + " " + cy + " q" + (r - 0.5) + " 4.2 " + (r * 2 - 1) + ' 0" fill="none" stroke="#261221" stroke-width="2.1" stroke-linecap="round"/>' +
    '<path d="M' + (cx2 - r + 0.5) + " " + cy + " q" + (r - 0.5) + " 4.2 " + (r * 2 - 1) + ' 0" fill="none" stroke="#261221" stroke-width="2.1" stroke-linecap="round"/>' +
    "</g></g>"
  );
}

function loginMascotCrew() {
  return (
    '<div class="crew-stage" aria-hidden="true">' +
    // Continuous ambient floating ornaments & orbits
    '<span class="stage-orb orb-1"></span>' +
    '<span class="stage-orb orb-2"></span>' +
    '<span class="stage-ring ring-a"></span>' +
    '<span class="stage-ring ring-b"></span>' +
    '<span class="crew-zzz z1">z</span><span class="crew-zzz z2">Z</span><span class="crew-zzz z3">z</span>' +
    '<svg class="stage-sparkle sp-1" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>' +
    '<svg class="stage-sparkle sp-2" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>' +
    '<svg class="stage-sparkle sp-3" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>' +
    '<svg class="stage-sparkle sp-4" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>' +
    '<span class="float-dot d1"></span><span class="float-dot d2"></span><span class="float-dot d3"></span><span class="float-dot d4"></span>' +
    // Speech bubble shown playfully when user taps a mascot
    '<div class="crew-bubble" role="status" aria-live="polite" hidden></div>' +
    // 1. Tempo — Social Media buddy (Glacier Squircle w/ glasses & orbiting ring)
    '<button type="button" class="mascot m-tempo" data-say="Yuk batasi scroll hari ini!" tabindex="-1" aria-label="Tempo">' +
    '<svg viewBox="0 0 110 120">' +
    '<ellipse class="m-shadow" cx="55" cy="112" rx="28" ry="6"/>' +
    '<g class="m-body">' +
    '<ellipse class="m-orbit" cx="55" cy="24" rx="28" ry="6" fill="none" stroke="#c8e1ed" stroke-width="2" stroke-dasharray="6 4"/>' +
    '<rect x="20" y="34" width="70" height="66" rx="26" fill="#4e8faf"/>' +
    '<rect x="24" y="38" width="62" height="58" rx="22" fill="#63a4c3"/>' +
    '<path d="M30 48c8-7 22-8 34-4" stroke="rgba(255,255,255,0.45)" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
    '<g class="m-arm-wave"><path d="M88 68c10-6 15-16 11-24" stroke="#4e8faf" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="99" cy="44" r="6" fill="#c8e1ed"/></g>' +
    '<circle cx="22" cy="70" r="6" fill="#3a7a99"/>' +
    '<rect x="33" y="57" width="18" height="14" rx="6" fill="none" stroke="#1e4458" stroke-width="2.5"/>' +
    '<rect x="59" y="57" width="18" height="14" rx="6" fill="none" stroke="#1e4458" stroke-width="2.5"/>' +
    '<line x1="51" y1="64" x2="59" y2="64" stroke="#1e4458" stroke-width="2.5"/>' +
    mascotEyePair(42, 68, 64, 4.6) +
    '<path d="M48 79q7 6 14 0" fill="none" stroke="#1e4458" stroke-width="2.6" stroke-linecap="round"/>' +
    '<rect x="34" y="96" width="14" height="10" rx="5" fill="#1e526c"/>' +
    '<rect x="62" y="96" width="14" height="10" rx="5" fill="#1e526c"/>' +
    "</g></svg></button>" +
    // 2. Dozzy — Sleep & Wake buddy (Burgundy dome w/ nightcap)
    '<button type="button" class="mascot m-dozzy" data-say="Tidur tepat waktu biar segar!" tabindex="-1" aria-label="Dozzy">' +
    '<svg viewBox="0 0 116 128">' +
    '<ellipse class="m-shadow" cx="56" cy="120" rx="30" ry="6"/>' +
    '<g class="m-body">' +
    '<path d="M36 42 Q56 6 92 22 Q74 36 74 48 Z" fill="#8b2847"/>' +
    '<circle class="m-pom" cx="94" cy="23" r="7.5" fill="#c8e1ed"/>' +
    '<rect x="20" y="42" width="72" height="68" rx="34" fill="#6b1a34"/>' +
    '<path d="M28 56c8-10 22-14 36-10" stroke="rgba(255,205,220,0.34)" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    '<path d="M18 48q38-12 76 0" stroke="#f0d5dd" stroke-width="9" stroke-linecap="round" fill="none"/>' +
    '<circle cx="33" cy="83" r="5" fill="rgba(244,168,190,0.45)"/>' +
    '<circle cx="79" cy="83" r="5" fill="rgba(244,168,190,0.45)"/>' +
    mascotEyePair(44, 68, 72, 5.2) +
    '<path d="M51 85q5 4 10 0" fill="none" stroke="#ffdce6" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="19" cy="84" r="7" fill="#521227"/>' +
    '<circle cx="93" cy="84" r="7" fill="#521227"/>' +
    '<rect x="36" y="106" width="14" height="9" rx="4.5" fill="#430e20"/>' +
    '<rect x="62" y="106" width="14" height="9" rx="4.5" fill="#430e20"/>' +
    "</g></svg></button>" +
    // 3. Mochi — Eating Pattern buddy (Warm Berry-Rose bean w/ sprout leaf)
    '<button type="button" class="mascot m-mochi" data-say="Jaga pola makan pelan-pelan~" tabindex="-1" aria-label="Mochi">' +
    '<svg viewBox="0 0 100 112">' +
    '<ellipse class="m-shadow" cx="50" cy="105" rx="25" ry="5.5"/>' +
    '<g class="m-body">' +
    '<g class="m-sprout"><path d="M50 32q0-14 14-18-2 15-14 18Z" fill="#7fc8b8"/><path d="M50 32q-2-11-12-13 2 11 12 13Z" fill="#c8e1ed"/><line x1="50" y1="36" x2="50" y2="27" stroke="#e9f6f8" stroke-width="2.6" stroke-linecap="round"/></g>' +
    '<ellipse cx="50" cy="68" rx="34" ry="30" fill="#a84364"/>' +
    '<ellipse cx="50" cy="66" rx="30" ry="26" fill="#be5577"/>' +
    '<path d="M30 50c7-6 18-7 27-4" stroke="rgba(255,235,241,0.45)" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
    '<circle cx="29" cy="72" r="5" fill="rgba(255,198,214,0.6)"/>' +
    '<circle cx="71" cy="72" r="5" fill="rgba(255,198,214,0.6)"/>' +
    mascotEyePair(39, 61, 64, 4.9) +
    '<path d="M44 74q6 7 12 0" fill="#430e20" stroke="#430e20" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<ellipse cx="36" cy="96" rx="7" ry="5" fill="#7e2846"/>' +
    '<ellipse cx="64" cy="96" rx="7" ry="5" fill="#7e2846"/>' +
    "</g></svg></button>" +
    // 4. Spark — Center Hero / Attach buddy (Luminous Ice-Ivory pill w/ burgundy bow & waving arm)
    '<button type="button" class="mascot m-spark" data-say="Shalom! Bertumbuh bareng yuk!" tabindex="-1" aria-label="Spark">' +
    '<svg viewBox="0 0 124 134">' +
    '<ellipse class="m-shadow" cx="62" cy="126" rx="32" ry="6.5"/>' +
    '<g class="m-body">' +
    '<circle cx="62" cy="22" r="8" fill="#6b1a34"/>' +
    '<path d="M62 22c-10-12-20-6-16 4s16-4 16-4zm0 0c10-12 20-6 16 4s-16-4-16-4z" fill="#8b2847"/>' +
    '<circle cx="62" cy="22" r="4" fill="#f3cad6"/>' +
    '<path d="M24 68c0-24 16-40 38-40s38 16 38 40v12c0 20-16 34-38 34s-38-14-38-34z" fill="#eaf5fa"/>' +
    '<path d="M28 66c0-21 15-35 34-35s34 14 34 35v10c0 17-14 30-34 30s-34-13-34-30z" fill="#ffffff"/>' +
    '<g class="m-arm-left"><path d="M26 78c-10-4-17-12-16-22" stroke="#d9eaf3" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="11" cy="54" r="6" fill="#f3cad6"/></g>' +
    '<g class="m-arm-wave"><path d="M98 76c10-6 16-16 14-27" stroke="#d9eaf3" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="112" cy="49" r="6" fill="#6b1a34"/></g>' +
    '<circle cx="38" cy="76" r="5.5" fill="rgba(168,67,100,0.3)"/>' +
    '<circle cx="86" cy="76" r="5.5" fill="rgba(168,67,100,0.3)"/>' +
    mascotEyePair(48, 76, 66, 5.8) +
    '<path d="M55 80q7 8 14 0" fill="none" stroke="#6b1a34" stroke-width="2.8" stroke-linecap="round"/>' +
    '<path d="M58 95l4 4 4-4c3-3-1-7-4-4-3-3-7 1-4 4z" fill="#6b1a34"/>' +
    '<rect x="40" y="110" width="15" height="10" rx="5" fill="#4e8faf"/>' +
    '<rect x="69" y="110" width="15" height="10" rx="5" fill="#4e8faf"/>' +
    "</g></svg></button>" +
    // 5. Nova — Quiet Time buddy (Glacier-Teal pillow buddy holding open book)
    '<button type="button" class="mascot m-nova" data-say="Waktunya saat teduh sejenak~" tabindex="-1" aria-label="Nova">' +
    '<svg viewBox="0 0 108 118">' +
    '<ellipse class="m-shadow" cx="54" cy="110" rx="26" ry="5.5"/>' +
    '<g class="m-body">' +
    '<rect x="20" y="28" width="68" height="68" rx="28" fill="#1e526c"/>' +
    '<rect x="24" y="32" width="60" height="60" rx="24" fill="#2c6f8f"/>' +
    '<path d="M32 42c8-6 18-7 28-4" stroke="rgba(200,225,237,0.4)" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
    '<circle cx="33" cy="68" r="4.8" fill="rgba(200,225,237,0.35)"/>' +
    '<circle cx="75" cy="68" r="4.8" fill="rgba(200,225,237,0.35)"/>' +
    mascotEyePair(43, 65, 58, 5) +
    '<path d="M48 70q6 4.5 12 0" fill="none" stroke="#e4f3f9" stroke-width="2.4" stroke-linecap="round"/>' +
    // Tiny open book prop
    '<g class="m-book">' +
    '<path d="M30 82q12-4 24 2v16q-12-6-24-2z" fill="#f8f1f3" stroke="#6b1a34" stroke-width="2"/>' +
    '<path d="M78 82q-12-4-24 2v16q12-6 24-2z" fill="#ffffff" stroke="#6b1a34" stroke-width="2"/>' +
    '<line x1="54" y1="84" x2="54" y2="100" stroke="#6b1a34" stroke-width="2"/>' +
    "</g>" +
    '<rect x="34" y="94" width="13" height="9" rx="4.5" fill="#163c4f"/>' +
    '<rect x="61" y="94" width="13" height="9" rx="4.5" fill="#163c4f"/>' +
    "</g></svg></button>" +
    "</div>"
  );
}

export function login(signup) {
  const googleLogo =
    '<svg class="google-logo" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/>' +
    '<path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1A12 12 0 0 0 12 24z"/>' +
    '<path fill="#FBBC05" d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8l4-3.1z"/>' +
    '<path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z"/>' +
    "</svg>";
  return (
    '<div class="login">' +
    '<div class="login-grid"><section class="cover">' +
    '<div class="cover-top">' + brand + "</div>" +
    loginMascotCrew() +
    '<div class="cover-body"><h1>Grow <em>together.</em></h1><p class="cover-desc"></p></div></section>' +
    '<section class="login-form"><div class="login-form-inner"><h2>' +
    (signup ? "Create Account" : "Welcome Back") +
    '</h2><p class="sub">' +
    (signup ? "Daftar untuk mulai mencatat." : "Masuk untuk melanjutkan.") +
    "</p>" +
    '<button class="ghost wide google-btn" data-go="google">' +
    googleLogo +
    "<span>Continue with Google</span></button>" +
    '<div class="divider">atau</div>' +
    '<form class="form" data-form="login">' +
    ctl("Email", "email", "email", "", 'required autocomplete="email"') +
    ctl(
      "Password",
      "password",
      "password",
      "",
      'required minlength="6" autocomplete="' +
      (signup ? "new-password" : "current-password") +
      '"',
    ) +
    '<button class="main wide">' +
    (signup ? "Sign Up" : "Sign In") +
    "</button></form>" +
    '<button class="text login-switch" data-go="signup">' +
    (signup ? "Sudah punya akun? Sign In" : "Belum punya akun? Sign Up") +
    "</button></div></section></div></div>"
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
  reminder: "Daily Reminder",
  week: "Weekly Recap",
  month: "Monthly Report",
};

function weekChartPanel(s) {
  const weekFilled = s.weekDays.reduce((sum, d) => sum + d.filled, 0);
  const weekExpected = s.weekDays.reduce((sum, d) => sum + d.expected, 0);
  return (
    '<section class="panel ice tilt-card"><div class="panel-head"><h2>Weekly Rhythm</h2><small class="tabular">' +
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
    "</div><small>Ketuk salah satu batang buat langsung lompat ke tanggal tersebut.</small></section>"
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
      '<header class="heading"><div><h1 tabindex="-1">Notifications</h1></div></header>' +
      '<section class="panel"><p>Riwayat notifikasi belum tersedia pada versi server ini.</p></section>'
    );
  const unread = list.filter((n) => !n.seen).length;
  const shown = visibleNotices(list, filter, opened);
  return `
    <header class="heading">
      <div>
        <h1 tabindex="-1">Notifications</h1>
        <p class="sub">${unread} belum dibaca · ${list.length} total pesan masuk</p>
      </div>
    </header>
    <section class="panel inbox-panel" aria-label="Riwayat notifikasi">
      <div class="inbox-toolbar" role="group" aria-label="Filter notifikasi">
        <button type="button" data-notice-filter="all" aria-pressed="${filter === "all"}">All</button>
        <button type="button" data-notice-filter="unread" aria-pressed="${filter === "unread"}">Unread</button>
      </div>
      ${shown.length
      ? `<ul class="inbox-list">${shown.map((n) => noticeRow(n, n.id === opened)).join("")}</ul>`
      : `<div class="inbox-empty"><h2>${filter === "unread" ? "All Caught Up" : "No Notifications"}</h2><p class="sub">${filter === "unread" ? "Tidak ada notifikasi yang belum dibaca." : "Riwayat notifikasi kosong."}</p></div>`}
    </section>`;
}

const trayLabels = {
  social: "Social",
  quiet: "Quiet",
  sleep: "Sleep",
  food: "Food",
  attach: "Attach",
};

export function trackerTray(s, activeTab, open) {
  const active = s.habits.filter((h) => h.rule);
  return (
    '<div class="tracker-tray-backdrop' + (open ? " is-open" : "") + '" data-close-tray aria-hidden="true"></div>' +
    '<div class="tracker-tray' + (open ? " is-open" : "") + '" role="dialog" aria-label="Pilih tracker" ' + (open ? "" : "hidden") + '>' +
    '<div class="tracker-tray-head"><span>Quick Track</span><small>' + fmt(s.day, { day: "numeric", month: "short" }) + '</small></div>' +
    '<div class="tracker-tray-grid">' +
    trackerKinds.map((k) => {
      const list = active.filter((h) => h.kind === k || (k === "sleep" && h.kind === "wake"));
      const done = list.filter(complete).length;
      const allDone = list.length > 0 && done === list.length;
      const isActive = activeTab === k || (k === "sleep" && activeTab === "wake");
      return (
        '<button type="button" class="tray-item' +
        (isActive ? " is-active" : "") +
        (allDone ? " is-done" : "") +
        '" data-tab="' + k + '">' +
        '<span class="tray-icon ' + k + '">' + svg(k) +
        '<i class="tray-dot" aria-hidden="true"></i></span>' +
        '<span class="tray-name">' + trayLabels[k] + '</span></button>'
      );
    }).join("") +
    '</div></div>'
  );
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
          ${list.length ? allDone ? "Done" : done + "/" + list.length : "Set"}
        </span><span class="row-arrow" aria-hidden="true">›</span></span>
      </button>`;
  }).join("");
}

export function checkin(s) {
  return '<header class="screen-heading"><h1>Daily Check-in</h1><p class="sub">Pilih kebiasaan yang mau kamu isi buat hari ini.</p></header>' +
    dateNav(s) +
    '<div class="panel checkin-list"><div class="ledger">' +
    trackerRows(s.habits.filter((h) => h.rule), s.day) + '</div></div>';
}

const heroPhotos = [
  { src: "/carousel/01.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/04.jpg", w: 760, h: 428, kind: "wide" },
  { src: "/carousel/02.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/05.jpg", w: 760, h: 570, kind: "landscape" },
  { src: "/carousel/03.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/06.jpg", w: 428, h: 760, kind: "tall" },
  { src: "/carousel/07.jpg", w: 760, h: 570, kind: "landscape" },
  { src: "/carousel/08.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/09.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/10.jpg", w: 760, h: 570, kind: "landscape" },
  { src: "/carousel/11.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/12.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/13.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/14.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/15.jpg", w: 323, h: 760, kind: "tall" },
  { src: "/carousel/16.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/17.jpg", w: 570, h: 760, kind: "portrait" },
  { src: "/carousel/18.jpg", w: 570, h: 760, kind: "portrait" },
];

const heroTilts = [-2.8, 2.1, -1.6, 3.0, -2.2, 1.5, -3.1, 2.4, -1.8, 2.7, -2.4, 1.9, -2.9, 2.3, -1.4, 2.6, -2.1, 1.7];

const clothespinSvg =
  '<svg class="hero-pin" viewBox="0 0 18 32" width="14" height="25" aria-hidden="true" focusable="false">' +
  '<rect x="4" y="1" width="10" height="30" rx="2.5" fill="#d9b082" stroke="rgba(78,48,22,0.58)" stroke-width="0.9"/>' +
  '<rect x="6" y="1.6" width="3" height="28.8" rx="1.2" fill="#f3d8b4" opacity="0.72"/>' +
  '<rect x="11.2" y="1.6" width="2.2" height="28.8" rx="1" fill="#ab7a4b" opacity="0.55"/>' +
  '<line x1="9" y1="1.5" x2="9" y2="30.5" stroke="rgba(96,58,26,0.48)" stroke-width="0.8"/>' +
  '<rect x="3" y="12.5" width="12" height="3.2" rx="1.2" fill="#b7bec8" stroke="rgba(48,54,64,0.55)" stroke-width="0.7"/>' +
  '<rect x="4.5" y="13.2" width="9" height="1" rx="0.5" fill="rgba(255,255,255,0.65)"/>' +
  "</svg>";

function heroCarousel() {
  return (
    '<div class="hero-carousel-slot" aria-hidden="true">' +
    '<svg class="hero-twine" data-hero-twine viewBox="0 0 800 56" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    '<path class="hero-twine-shadow" data-twine-shadow d="M 0,14 Q 400,36 800,14"/>' +
    '<path class="hero-twine-line" data-twine-line d="M 0,14 Q 400,36 800,14"/>' +
    "</svg>" +
    '<div class="hero-carousel" data-hero-carousel>' +
    heroPhotos
      .map((p, i) => {
        const tilt = heroTilts[i % heroTilts.length];
        return (
          '<figure class="hero-hang is-' +
          p.kind +
          '" data-hang="' +
          i +
          '" data-ratio="' +
          (p.w / p.h).toFixed(4) +
          '" data-tilt="' +
          tilt +
          '">' +
          clothespinSvg +
          '<div class="hero-print">' +
          '<img src="' +
          p.src +
          '" alt="" width="' +
          p.w +
          '" height="' +
          p.h +
          '" decoding="async" draggable="false" loading="eager">' +
          "</div>" +
          "</figure>"
        );
      })
      .join("") +
    "</div></div>"
  );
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
    (s.day === s.today ? "Today's Check-in" : "Selected Day") +
    '</div><div class="kpi-value"><span data-count-to="' +
    done +
    '">' + done + "</span> / " + active.length +
    "</div></div>" +
    progressRing(done, active.length, false) +
    '</div><div class="kpi-sub">' +
    (remaining === 0 && active.length
      ? "Semua beres hari ini"
      : remaining + " lagi buat dilengkapi") +
    '</div><progress class="daily-progress" aria-label="Kelengkapan catatan" value="' +
    done + '" max="' + Math.max(1, active.length) + '"></progress></div>' +
    '<div class="kpi-cell is-glacier tilt-card"><div class="kpi-label">Weekly Rhythm</div><div class="kpi-value"><span data-count-to="' +
    weekFilled +
    '">' + weekFilled + "</span> / " + weekExpected +
    '</div><div class="kpi-sub">Total catatan minggu ini</div></div>' +
    '<div class="kpi-cell tilt-card"><div class="kpi-label">Pending Days</div><div class="kpi-value" data-count-to="' +
    gaps.length +
    '">' + gaps.length +
    '</div><div class="kpi-sub">' +
    (gaps.length ? "Hari yang belum lengkap" : "Semua hari sebelumnya aman") +
    "</div></div>" +
    '<div class="kpi-cell tilt-card"><div class="kpi-label">Unread Alerts</div><div class="kpi-value"' +
    (Array.isArray(s.notifications) ? ' data-count-to="' + unreadCount + '"' : "") +
    ">" + (Array.isArray(s.notifications) ? unreadCount : "–") +
    '</div><div class="kpi-sub">' +
    (Array.isArray(s.notifications) ? "Belum dibaca" : "Belum tersedia") +
    "</div></div>" +
    "</div>";

  return (
    '<section class="hero view-enter"><div class="hero-copy"><div class="hero-kicker">' +
    fmt(s.day) +
    " · BHAP Growth Tracker</div><h1>Shalom, " +
    esc(s.person) +
    ".</h1><p>" +
    (active.length === done && done
      ? "Mantap, semua catatan buat tanggal ini sudah lengkap."
      : "Masih ada " + remaining + " catatan buat hari ini — yuk isi pelan-pelan.") +
    '</p><button class="cta-light" data-tab="' +
    nextKind +
    '">' +
    (remaining > 0 ? "Log Today" : "See Together") +
    " →</button></div>" +
    heroCarousel() +
    '<div class="hero-date-slot">' +
    dateNav(s) +
    "</div></section>" +
    kpis +
    '<div class="layout dashboard-layout view-enter"><section class="panel"><div class="panel-head"><h2>Personal Tracker</h2><small>Tracker pribadi · ' +
    fmt(s.day, { day: "numeric", month: "long" }) +
    "</small></div>" +
    strip(s) +
    '<div class="ledger">' +
    trackerRows(active, s.day) +
    '</div></section><aside class="stack">' +
    weekChartPanel(s) +
    '<section class="panel"><h2>Catch-Up Reminders</h2>' +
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
            " belum beres →</span></button>",
        )
        .join("") +
      "</div>"
      : '<p class="sub" style="margin-top:8px">Aman! Catatan hari-hari sebelumnya sudah lengkap semua.</p>') +
    "</section>" +
    '<section class="panel burgundy-panel tilt-card dashboard-shortcut"><h2>Together</h2><p style="margin-top:6px">Intip progres dan refleksi teman-teman minggu ini biar makin saling menguatkan.</p><button class="glacier-btn wide" style="margin-top:14px" data-tab="group">Explore Progress</button></section>' +
    (s.me.name === s.person
      ? '<section class="panel dashboard-shortcut"><h2>Notifications</h2><p class="sub" style="margin-top:6px">Notifikasi saya · ' +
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
      '<div style="margin-top:10px"><button class="text" data-tab="inbox">Open Inbox →</button></div></section>'
      : "") +
    reportLinks(s) +
    "</aside></div>"
  );
}

function reportLinks(s) {
  return s.reports?.length
    ? '<section class="panel"><h2>Monthly Reports</h2><div class="simple-list" style="margin-top:8px">' +
    s.reports
      .map(
        (d) =>
          '<button class="simple-item" data-pdf="' +
          d +
          '"><span>' +
          fmt(d, { month: "long", year: "numeric" }) +
          "</span><span>Download PDF</span></button>",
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
    (h.kind === "wake" ? "Set Wake-up Target" : "Update Target") +
    '</summary><form class="form" data-form="target" data-id="' +
    h.id +
    '">' +
    (h.mode === "check"
      ? '<input type="hidden" name="cap" value="1">'
      : ctl(
        h.mode === "clock"
          ? h.kind === "wake"
            ? "Target Wake-up Time"
            : "Bedtime Limit"
          : h.mode === "minutes"
            ? "Target (minutes)"
            : "Limit per Period",
        "cap",
        h.mode === "clock" ? "time" : "number",
        h.mode === "clock" && r.cap != null ? clock(r.cap) : r.cap,
        h.mode === "clock" ? 'required step="60"' : 'required min="0"',
      )) +
    (h.kind === "social"
      ? ctl(
        "Friday Limit (min)",
        "friday",
        "number",
        r.friday,
        'min="0" max="1440"',
      ) +
      ctl(
        "Weekend Limit (min)",
        "weekend",
        "number",
        r.weekend,
        'min="0" max="1440"',
      )
      : "") +
    spanSelect(r.span, types) +
    '<button class="glacier-btn">' +
    (h.kind === "wake" ? "Save Wake-up Target" : "Save Next Target") +
    "</button></form></details>"
  );
}

function durationText(minutes) {
  return Math.floor(minutes / 60) + " jam " + minutes % 60 + " menit";
}
function sleepHistoryPanel(s) {
  const days = s.sleepHistory || [];
  return '<section class="panel tilt-card"><div class="panel-head"><h2>Sleep History</h2><small>7 malam terakhir</small></div>' +
    (days.map(row => '<button class="history-day" type="button" data-date="' + row.day + '"><span>' +
      fmt(row.day, { weekday: "short", day: "numeric", month: "short" }) + '</span><span><strong>' +
      (row.minutes != null ? durationText(row.minutes) : row.bedtime != null && row.waking != null ? "Cek urutan jam lagi" : "Menunggu pasangan jam") +
      '</strong><small>' + (row.bedtime == null ? "—" : clock(row.bedtime)) + ' → ' + (row.waking == null ? "—" : clock(row.waking)) +
      '</small></span></button>').join("") || '<p class="sub">Belum ada data durasi tidur di periode ini.</p>') + '</section>';
}

function trackerContextAside(s, k, list) {
  const activeCount = list.filter((h) => h.rule).length;
  const doneCount = list.filter((h) => h.rule && complete(h)).length;
  const first = list[0];
  const ruleNotes = {
    social:
      "Batas khusus hari Jumat dan akhir pekan otomatis menyesuaikan target yang kamu pasang. Cukup tulis total menit pemakaianmu hari itu.",
    quiet:
      "Isi angka 0 pun tetap dianggap sudah mencatat. Catatan baru dihitung lengkap kalau durasi dan refleksi singkatnya sama-sama tersimpan.",
    sleep:
      "Pilih tanggal malam saat kamu tidur, nanti jam bangunnya otomatis dipasangkan ke pagi besoknya. Pergantian malam dimulai pukul 18.00 — jadi kalau kamu tulis 00.30, sistem paham itu dini hari berikutnya.",
    wake:
      "Catat jam bangun aktual di tanggal kamu bangun pagi. Bangun pas di jam patokan tetap dinilai sesuai target kok.",
    food:
      "Cukup tulis satu refleksi Pola Makan, otomatis berlaku buat semua target makan di hari yang sama. Target berkala menghitung berapa kali kejadian.",
    attach:
      "Centang kalau kamu sudah melakukan Attach dan apakah sudah dibagikan ke grup. Refleksinya nanti bisa dibaca bareng di halaman Together.",
  };
  const deadline = shift(s.day, 7);
  return (
    '<aside class="stack tracker-context">' +
    (k === "sleep" || k === "wake" ? sleepHistoryPanel(s) : "") +
    '<section class="panel tilt-card"><div class="panel-head"><h2>Target Summary</h2>' +
    progressRing(doneCount, activeCount, false) +
    '</div><div class="meta-list">' +
    '<div class="meta-row"><span>Status tanggal ini</span><strong>' +
    (activeCount && doneCount === activeCount ? "Lengkap" : doneCount + "/" + activeCount + " beres") +
    "</strong></div>" +
    (first
      ? '<div class="meta-row"><span>Aturan aktif</span><strong>' +
      esc(ruleText(first, s.day)) +
      "</strong></div>"
      : "") +
    '<div class="meta-row"><span>Batas isi</span><strong>' +
    fmt(deadline, { day: "numeric", month: "short" }) +
    " · 23.59 WIB</strong></div>" +
    '<div class="meta-row"><span>Update target</span><strong>' +
    (first?.next ? "Mulai " + fmt(first.next.effective, { day: "numeric", month: "short" }) : "Paling cepat besok") +
    "</strong></div>" +
    "</div></section>" +
    weekChartPanel(s) +
    '<section class="panel burgundy-panel tilt-card"><h2>Rules &amp; Notes</h2><p style="margin-top:6px">' +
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
      ctl("Duration (minutes)", "amount", "number", curVal, 'min="0" max="1440" required') +
      '<div class="preset-row" aria-label="Pilihan cepat menit">' +
      [0, 15, 30, 45, 60].map((v) => '<button type="button" class="preset-btn" data-preset="' + v + '">' + v + "m</button>").join("") +
      '<button type="button" class="preset-btn is-add" data-delta="5">+5</button>' +
      '<button type="button" class="preset-btn is-add" data-delta="15">+15</button>' +
      "</div>" +
      (cap != null
        ? '<div class="live-meter"><div class="live-meter-head"><span>Progress vs target</span><strong class="live-meter-lbl ' +
        (isOver ? "is-over" : "") +
        '">' + (curVal === "" ? 0 : curVal) + " / " + cap + " menit</strong></div>" +
        '<div class="live-meter-track"><i class="live-meter-fill ' + (isOver ? "is-over" : "") + '" style="width:' + pct + '%"></i></div></div>'
        : "");
  } else if (h.mode === "count") {
    const val = e.amount ?? 0;
    field =
      '<div class="stepper-wrap"><span class="stepper-label">Times</span><div class="stepper">' +
      '<button type="button" class="step-btn" data-step="-1" aria-label="Kurangi 1">−</button>' +
      '<input class="step-input" name="amount" type="number" min="0" required value="' + esc(val) + '">' +
      '<button type="button" class="step-btn" data-step="1" aria-label="Tambah 1">+</button>' +
      "</div></div>";
  } else {
    field =
      '<label class="check"><input type="checkbox" name="amount" ' +
      (e.amount ? "checked" : "") +
      "><span>" +
      (h.mode === "outreach" ? "Sudah melakukan Attach" : "Sesuai pola makan hari ini") +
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
    esc(h.label) + (h.mode === "clock" ? " · " + fmt(s.day, { weekday: "short", day: "numeric", month: "short" }) : "") +
    "</h3><small>" +
    esc(ruleText(h, s.day)) +
    "</small></div></div>" +
    '<span class="state-text ' +
    (complete(h) ? "" : "is-pending") +
    '">' +
    (complete(h) ? "Done" : h.entry ? "Add Reflection" : "Pending") +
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
        ? "Reflection (berlaku buat semua target makan hari ini)"
        : "Reflection — apa yang bantu atau nahan kamu hari ini?") +
      '<small>Refleksimu nanti bisa dibaca bareng teman-teman di halaman Together.</small><textarea name="note" maxlength="500" placeholder="Ceritakan singkat pengalamanmu hari ini…">' +
      esc(h.reflection ?? e.note) +
      '</textarea></label><button class="main wide">' +
      (h.entry ? "Save Changes" : "Save Entry") +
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
    const title = kind === "wake" ? "Wake-up Time" : "Bedtime";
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
  return '<form class="panel form stack" data-form="sleepSession"><h2>Night Log</h2>' +
    '<div class="sleep-pair">' + clocks.map(c => c.clock).join("") + '</div>' +
    '<div class="meta-row"><strong>Sleep Duration</strong><output data-duration aria-live="polite">' +
    (minutes == null ? 'Menunggu pasangan jam' : durationText(minutes)) + '</output></div>' +
    '<div class="sleep-pair">' + clocks.map(c => c.note).join("") + '</div>' +
    '<small>Catatan tidur dan bangunmu bisa dilihat bareng teman-teman di halaman Together.</small>' +
    '<button class="main wide" type="submit" ' + (clocks.some(c => c.enabled) ? '' : 'disabled') +
    '>Save Sleep Log</button></form>' +
    '<section class="panel stack">' + list.map(h => '<div><h3>' + esc(h.label) + '</h3>' +
      targetForm(h) + '</div>').join("") + '</section>';
}

export function tracker(s, k, compact = false) {
  if (k === "wake") k = "sleep";
  const list = s.habits.filter((h) => h.kind === k);
  if (k === "sleep" && s.morning) list.push(s.morning);
  const addFoodPanel =
    k === "food"
      ? '<section class="panel stack"><h2>Add Eating Goal</h2><p class="sub">Tambahkan target baru — mau dihitung per periode atau sekadar centang harian juga bisa.</p><form class="form" data-form="add">' +
      ctl("Goal Name", "label", "text", "", 'required maxlength="80"') +
      '<label>Tracking Mode<select name="mode"><option value="count">Hitung jumlah kejadian</option><option value="check">Centang setiap hari</option></select></label>' +
      ctl("Limit", "cap", "number", 1, 'required min="0"') +
      spanSelect("week", Object.keys(spans)) +
      '<button class="main">Add Goal</button></form></section>'
      : "";
  return (
    '<header class="heading tracker-heading"><button type="button" class="screen-back" data-tab="checkin">' +
    svg("back") + 'Trackers</button><div><h1>' +
    labels[k] +
    '</h1><p class="sub">' +
    fmt(s.day) +
    " · Ganti tracker lewat tombol + di bawah</p></div>" +
    dateNav(s) +
    "</header>" +
    strip(s) +
    '<div class="tracker-layout view-enter"><div class="stack tracker-form-column">' +
    (k === "sleep" && s.day === s.today ? '<button type="button" class="glacier-btn" data-date="' + shift(s.today, -1) + '">Isi jam bangun pagi ini (malam sebelumnya)</button>' : "") +
    (k === "sleep" ? sleepSessionForm(s, list) : list.map(h => habitCard(s, k, h)).join("")) +
    addFoodPanel +
    "</div>" +
    '<details class="tracker-disclosure" ' + (compact ? "" : "open") +
    '><summary>History &amp; Rules</summary>' + trackerContextAside(s, k, list) + '</details>' +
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
    '<header class="heading"><div><h1>Together</h1><p class="sub">' +
    fmt(start) +
    " – " +
    fmt(end) +
    " WIB</p></div></header>" +
    '<section class="group-hero view-enter" data-crystal-slot><div><h2>' +
    (live ? "Current Week" : "Period Summary") +
    '</h2><div class="big"><span data-count-to="' + totalFilled + '">' +
    totalFilled +
    "</span> / " +
    totalExpected +
    "</div><p>" + (live ? "Pengisian minggu berjalan dari " : "Catatan lengkap dari ") +
    rows.length +
    " anggota</p></div>" +
    progressRing(totalFilled, totalExpected, true) +
    "</section>" +
    '<form class="filter-bar view-enter" data-form="group"><label>Period<select name="span">' +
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
    '<label>Date<span class="date-field-wrap ' +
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
    '<button class="main">Show</button></form>' +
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
          " catatan beres</small></div>" +
          progressRing(mf, me, false) +
          "</div><details><summary>Habit Breakdown</summary>" +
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
          "</details><details><summary>Reflections</summary>" +
          ((m.reflections ?? [])
            .map(
              (r) =>
                '<p class="reflection-note"><strong>' +
                fmt(r.day) +
                " · " +
                esc(labels[r.kind] || "Weekly") +
                "</strong><br>" +
                esc(r.body) +
                "</p>",
            )
            .join("") || '<p class="sub section">Belum ada refleksi yang dibagikan.</p>') +
          "</details>" +
          (period === "week" &&
            m.id === state.me.id &&
            weekEnd >= shift(state.today, -7)
            ? '<form class="form" data-form="weeklyReflection" data-day="' +
            weekEnd +
            '"><label>Weekly Reflection (opsional)<textarea name="note" required maxlength="500">' +
            esc(m.reflections.find((r) => r.kind === "weekly")?.body) +
            '</textarea></label><button class="glacier-btn">Save Reflection</button></form>'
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
    '<header class="heading"><div><h1>Profile</h1><p class="sub">' +
    esc(s.me.email) +
    '</p></div></header><div class="profile-layout view-enter"><section class="panel stack tilt-card"><h2>Account</h2>' +
    '<form class="form" data-form="profile">' +
    ctl("Display Name", "label", "text", s.me.name, 'required maxlength="60"') +
    '<button class="main">Save Name</button></form>' +
    '<div class="meta-list"><div class="meta-row"><span>Email terdaftar</span><strong>' +
    esc(s.me.email) +
    '</strong></div><div class="meta-row"><span>Zona waktu</span><strong>Asia/Jakarta (WIB)</strong></div></div>' +
    '<div class="controls"><button class="glacier-btn" data-tab="guide">App Guide</button><button class="ghost" data-go="logout">Sign Out</button></div></section>' +
    (!standalone
      ? '<section class="panel ice stack tilt-card"><h2>Install App</h2><p class="sub">Pasang ke layar utama HP kamu biar tiap hari tinggal tap sekali kayak aplikasi asli.</p><div class="controls">' +
      (android ? ["Android", "iOS"] : ["iOS", "Android"])
        .map(
          (t) =>
            '<button class="ghost" data-install="' +
            t +
            '">' +
            t +
            " Guide</button>",
        )
        .join("") +
      '</div><p id="instructions" class="sub"></p><div class="meta-list"><div class="meta-row"><span>Akses offline</span><strong>Tampilan aplikasi tersimpan</strong></div><div class="meta-row"><span>Simpan catatan</span><strong>Perlu koneksi internet</strong></div></div></section>'
      : '<section class="panel ice stack tilt-card"><h2>App Installed</h2><p class="sub">Mantap, BHAP sudah berjalan langsung dari layar utama perangkatmu.</p><div class="meta-list"><div class="meta-row"><span>Mode tampilan</span><strong>Standalone App</strong></div><div class="meta-row"><span>Zona waktu</span><strong>Asia/Jakarta (WIB)</strong></div></div></section>') +
    "</div>"
  );
}

export function guide() {
  return (
    '<header class="heading"><button type="button" class="screen-back" data-tab="profile">' +
    svg("back") + 'Profile</button><div><h1>App Guide</h1><p class="sub">Ketuk nomor penanda pada gambar buat lihat penjelasan bagian yang dimaksud.</p></div></header>' +
    '<section class="guide-spread reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Quiet Time</span><span>Sen, 21 Des 2026</span></div><div class="mock-body">' +
    '<div class="mock-field is-highlight" data-pin="1"><div><small>Duration (minutes)</small><br><strong>25</strong></div><span class="callout-pin">1</span></div>' +
    '<div class="mock-textarea" data-pin="2"><span>“Pagi ini lebih tenang karena ponsel ditaruh di luar kamar.”</span><span class="callout-pin glacier">2</span></div>' +
    '<div class="mock-btn-row" data-pin="3"><span class="mock-btn">Save Entry</span><span class="callout-pin">3</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Step 01</div><h2>Log Your Day &amp; Reflect</h2><p>Setiap catatan punya dua bagian — angka dan refleksi singkat — supaya tidak berhenti di skor, tapi benar-benar jadi bahan bertumbuh bareng.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin">1</span><div><strong>Angka nol tetap sah</strong><p>Selama tombol simpan ditekan, nilai 0 atau centang kosong tetap tercatat kalau kamu sudah mengisi.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin glacier">2</span><div><strong>Refleksi bikin catatan lengkap</strong><p>Status berubah jadi Lengkap begitu refleksi tersimpan. Nantinya bisa dibaca bareng di halaman Together.</p></div></div>' +
    '<div class="callout-item" data-pin="3"><span class="callout-pin">3</span><div><strong>Masa tenggang 7 hari</strong><p>Kamu masih bisa edit atau susul catatan sampai jam 23.59 WIB di hari ke-7 setelah tanggal tersebut.</p></div></div>' +
    "</div></div></section>" +
    '<section class="guide-spread is-flipped reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Sleep &amp; Wake</span><span>Patokan 23:30</span></div><div class="mock-body">' +
    '<div class="mock-timeline">' +
    '<div class="mock-slot"><small>Mulai malam</small><strong>18:00</strong><small>Batas pergantian</small></div>' +
    '<div class="mock-slot is-ok"><small>Senin malam</small><strong>23:10</strong><small>Sesuai patokan</small></div>' +
    '<div class="mock-slot is-late"><small>Selasa dini hari</small><strong>00:30</strong><small>Lewat patokan</small></div>' +
    "</div>" +
    '<div class="mock-field is-glacier" data-pin="1"><div><small>Urutan waktu</small><br><strong>18:00 → 23:30 → 00:30</strong></div><span class="callout-pin glacier">1</span></div>' +
    '<div class="mock-field is-highlight" data-pin="2"><div><small>Wake-up Time</small><br><strong>06:00 · Sesuai patokan</strong></div><span class="callout-pin">2</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Step 02</div><h2>The Midnight Rule</h2><p>Tidur lewat jam 12 malam sering bikin bingung tanggalnya. Biar gampang, pergantian malam selalu dihitung mulai jam 18.00 WIB.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin glacier">1</span><div><strong>Jam sebelum 18.00 = dini hari</strong><p>Pilih hari Senin buat catat tidur Senin malam. Kalau kamu isi 00.30, otomatis terbaca sebagai Selasa dini hari.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin">2</span><div><strong>Pasangkan dengan pagi besoknya</strong><p>Jam bangun dicatat bareng tidur malamnya supaya durasi tidurmu langsung terhitung otomatis.</p></div></div>' +
    "</div></div></section>" +
    '<section class="guide-spread reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Update Target</span><span>Eating Pattern</span></div><div class="mock-body">' +
    '<div class="mock-rule-bar">' +
    '<div class="mock-rule-box"><small>Berlaku sekarang</small><strong>Maks 3× / minggu</strong></div>' +
    "<span>→</span>" +
    '<div class="mock-rule-box is-next"><small>Periode berikutnya</small><strong>Maks 2× / minggu</strong></div>' +
    "</div>" +
    '<div class="mock-field is-highlight" data-pin="1"><div><small>Target harian</small><br><strong>Aktif paling cepat besok</strong></div><span class="callout-pin">1</span></div>' +
    '<div class="mock-field is-glacier" data-pin="2"><div><small>Refleksi Eating Pattern</small><br><strong>1 refleksi buat semua jenis</strong></div><span class="callout-pin glacier">2</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Step 03</div><h2>Update Targets Safely</h2><p>Setiap perubahan target selalu berlaku ke depan supaya skor hari-hari yang sudah lewat tetap adil dan rapi.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin">1</span><div><strong>Tanggal aktif otomatis</strong><p>Target harian baru mulai jalan besok. Target mingguan, 14 hari, atau bulanan mulai aktif di awal periode baru.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin glacier">2</span><div><strong>Satu refleksi Pola Makan</strong><p>Nggak perlu tulis ulang di tiap sub-target — cukup satu refleksi makan untuk satu hari yang sama.</p></div></div>' +
    "</div></div></section>" +
    '<section class="guide-spread is-flipped reveal">' +
    '<div class="guide-shot tilt-card"><div class="mock-window"><div class="mock-bar"><span>Together</span><span>This Week</span></div><div class="mock-body">' +
    '<div class="mock-member-row"><strong>Anggota A</strong><span class="mock-mini-prog"><i style="width:92%"></i></span><span>11/12</span></div>' +
    '<div class="mock-member-row"><strong>Anggota B</strong><span class="mock-mini-prog"><i style="width:75%"></i></span><span>9/12</span></div>' +
    '<div class="mock-field is-highlight" data-pin="1"><div><small>Weekly Recap Email</small><br><strong>Tiap hari Minggu</strong></div><span class="callout-pin">1</span></div>' +
    '<div class="mock-field is-glacier" data-pin="2"><div><small>Monthly PDF Report</small><br><strong>Terbit tiap tanggal 8</strong></div><span class="callout-pin glacier">2</span></div>' +
    "</div></div></div>" +
    '<div class="guide-copy"><div class="guide-step-num">Step 04</div><h2>Track Together &amp; Reports</h2><p>Halaman Together otomatis menghitung ulang kalau ada catatan susulan, jadi gambaran kelompok selalu akurat.</p>' +
    '<div class="callout-list">' +
    '<div class="callout-item" data-pin="1"><span class="callout-pin">1</span><div><strong>Rekap mingguan ke email</strong><p>Terkirim tiap hari Minggu sebagai ringkasan minggu itu. Kalau kamu isi susulan, angka di web tetap ikut terupdate.</p></div></div>' +
    '<div class="callout-item" data-pin="2"><span class="callout-pin glacier">2</span><div><strong>PDF bulanan setelah masa tenggang</strong><p>Keluar tiap tanggal 8 agar semua catatan akhir bulan punya waktu 7 hari penuh sebelum dikunci ke PDF.</p></div></div>' +
    "</div></div></section>"
  );
}
