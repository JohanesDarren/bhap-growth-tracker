import * as auth from "./auth.js";
import {
  mountSceneForView,
  celebrate,
  animateNumbers,
  syncNavIndicator,
  bindTilt,
  bindReveals,
  bindGuideHotspots,
} from "./motion.js";
import {
  labels,
  svg,
  brand,
  login,
  dashboard,
  inbox,
  tracker,
  group,
  guide,
  profile,
  esc,
  shift,
  fmt,
} from "./views.js";
const app = document.querySelector("#app");
let state,
  tab = "dashboard",
  date,
  member,
  signup = false,
  period = "live",
  reportDay,
  openedNotice,
  rows = [],
  promptEvent;
let toastTimer;
function notice(m) {
  const el = document.querySelector("#notice");
  el.textContent = m;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.textContent = ""), 6500);
}
async function refresh() {
  const s = await auth.action({ op: "state", day: date, member });
  state = s;
  date = s.day;
  render();
}
function render() {
  if (!state) {
    app.innerHTML = login(signup);
    mountSceneForView(app);
    return;
  }
  const s = state;
  if (tab === "admin") tab = "dashboard";
  const unread = s.notifications?.filter((n) => !n.seen).length ?? 0;
  const page =
    tab === "dashboard"
      ? dashboard(s)
      : tab === "inbox"
        ? inbox(s, openedNotice)
        : tab === "guide"
          ? guide()
          : tab === "group"
            ? group(rows, period, reportDay, s)
            : tab === "profile"
              ? profile(
                  s,
                  matchMedia("(display-mode: standalone)").matches ||
                    navigator.standalone,
                )
              : tracker(s, tab);
  app.innerHTML =
    '<header class="topbar"><div class="topbar-inner">' +
    '<div class="topbar-brand">' +
    brand +
    "</div>" +
    '<nav class="nav" aria-label="Navigasi utama">' +
    Object.entries(labels)
      .map(
        ([k, l]) =>
          '<button data-tab="' +
          k +
          '" class="' +
          (k === tab ? "active" : "") +
          '" ' +
          (k === tab ? 'aria-current="page"' : "") +
          ">" +
          l +
          "</button>",
      )
      .join("") +
    "</nav>" +
    '<div class="topbar-actions">' +
    '<button class="icon-btn ' +
    (tab === "inbox" ? "active" : "") +
    '" data-tab="inbox" aria-label="Notifikasi saya">' +
    svg("inbox") +
    (unread > 0 ? "<span>" + unread + "</span>" : "") +
    "</button>" +
    '<button class="avatar ' +
    (tab === "profile" ? "active" : "") +
    '" aria-label="Profil" data-tab="profile">' +
    esc(s.me.name.slice(0, 1)) +
    "</button></div></div></header>" +
    '<div class="content">' +
    (member && member !== s.me.id
      ? '<div class="impersonate-bar"><span>Mengelola <strong>' +
        esc(s.person) +
        '</strong></span><button class="ghost" data-person="' +
        s.me.id +
        '">Kembali ke akun saya</button></div>'
      : "") +
    page +
    "</div>";
  const nav = app.querySelector(".nav"),
    active = nav?.querySelector(".active");
  if (active) nav.scrollLeft = active.offsetLeft - nav.offsetLeft - 24;
  requestAnimationFrame(() => syncNavIndicator(nav));
  mountSceneForView(app);
  animateNumbers(app);
  bindTilt(app);
  bindReveals(app);
  bindGuideHotspots(app);
}
function updateLiveMeter(input) {
  const card = input.closest("[data-goal-cap]");
  if (!card) return;
  const cap = card.dataset.goalCap === "" ? null : Number(card.dataset.goalCap);
  const kind = card.dataset.goalKind;
  if (cap == null) return;
  const val = Math.max(0, Number(input.value || 0));
  const pct = cap ? Math.min(100, Math.round((val / cap) * 100)) : 0;
  const over = kind === "social" && val > cap;
  const lbl = card.querySelector(".live-meter-lbl");
  const fill = card.querySelector(".live-meter-fill");
  if (lbl) {
    lbl.textContent = val + " / " + cap + " menit";
    lbl.classList.toggle("is-over", over);
  }
  if (fill) {
    fill.style.width = pct + "%";
    fill.classList.toggle("is-over", over);
  }
}
function updateLiveDial(input) {
  const form = input.closest("form");
  const box = form?.querySelector(".dial-box");
  if (!box || !input.value || !input.value.includes(":")) return;
  const [h, m] = input.value.split(":").map(Number);
  const total = h * 60 + m;
  const kind = box.dataset.dialKind;
  const cap = box.dataset.dialCap === "" ? null : Number(box.dataset.dialCap);
  const deg = ((total % 720) / 720) * 360 - 90;
  const rad = (deg * Math.PI) / 180;
  const x = (60 + 38 * Math.cos(rad)).toFixed(1);
  const y = (60 + 38 * Math.sin(rad)).toFixed(1);
  const order = (v) => (kind === "sleep" && v < 1080 ? v + 1440 : v);
  const late = cap != null && order(total) > order(cap);
  const hand = box.querySelector(".dial-act-hand");
  const dot = box.querySelector(".dial-act-dot");
  if (hand) {
    hand.setAttribute("x2", x);
    hand.setAttribute("y2", y);
    hand.style.opacity = "1";
    hand.classList.toggle("is-late", late);
  }
  if (dot) {
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    dot.style.opacity = "1";
    dot.classList.toggle("is-late", late);
  }
  const timeEl = box.querySelector(".dial-time");
  const statusEl = box.querySelector(".dial-status");
  if (timeEl) timeEl.textContent = input.value;
  if (statusEl) {
    statusEl.textContent =
      cap == null ? "Patokan belum diatur" : late ? "Lewat patokan" : "Sesuai patokan";
    statusEl.className =
      "dial-status " + (cap == null ? "" : late ? "is-late" : "is-ok");
  }
}
async function selectTab(k) {
  if (["profile", "inbox"].includes(k) && member && member !== state.me.id) {
    member = undefined;
    await refresh();
  }
  if (k === "group") {
    if (period === "live" && !Array.isArray(state.notifications)) {
      period = "week";
      reportDay = undefined;
    }
    const dow = new Date(state.today + "T12:00Z").getUTCDay();
    if (period === "live") reportDay = state.today;
    reportDay ??= shift(state.today, -dow);
    rows = await auth.action({
      op: period === "live" ? "groupLive" : "group",
      span: period,
      day: reportDay,
    });
  }
  tab = k;
  render();
  window.scrollTo(0, 0);
}
app.addEventListener("click", async (e) => {
  const dateWrap = e.target.closest(".date-nav-trigger, .date-field-wrap");
  if (dateWrap) {
    const inp = dateWrap.querySelector('input[type="date"]');
    if (inp && !inp.disabled && typeof inp.showPicker === "function") {
      try {
        inp.showPicker();
      } catch {
        // Ignore if browser rejects programmatic picker trigger
      }
    }
    return;
  }
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.preset !== undefined || b.dataset.delta !== undefined) {
    const form = b.closest("form");
    const inp = form?.elements?.amount;
    if (inp) {
      const next =
        b.dataset.preset !== undefined
          ? Number(b.dataset.preset)
          : Math.max(0, Number(inp.value || 0) + Number(b.dataset.delta));
      inp.value = Math.min(1440, next);
      updateLiveMeter(inp);
    }
    return;
  }
  if (b.dataset.step !== undefined) {
    const form = b.closest("form");
    const inp = form?.elements?.amount;
    if (inp) {
      inp.value = Math.max(0, Number(inp.value || 0) + Number(b.dataset.step));
    }
    return;
  }
  if (b.closest("form") && !b.dataset.go) return;
  try {
    if (b.dataset.go === "signup") {
      signup = !signup;
      render();
    }
    if (b.dataset.go === "google") await auth.google();
    if (b.dataset.go === "logout") {
      await auth.logout();
      state = null;
      date = member = undefined;
      tab = "dashboard";
      openedNotice = reportDay = undefined;
      period = "live";
      rows = [];
      render();
    }
    if (b.dataset.openNotice) {
      const id = Number(b.dataset.openNotice);
      if (openedNotice === id) {
        openedNotice = undefined;
        render();
      } else {
        await auth.action({ op: "readNotice", id });
        openedNotice = id;
        await refresh();
      }
    }
    if (b.dataset.removeNotice) {
      await auth.action({
        op: "deleteNotice",
        id: Number(b.dataset.removeNotice),
      });
      openedNotice = undefined;
      await refresh();
      notice("Notifikasi dihapus dari riwayat.");
    }
    if (b.dataset.reminder) {
      date = b.dataset.reminder;
      tab = "dashboard";
      await refresh();
    }
    if (b.dataset.recap) {
      period = "week";
      reportDay = b.dataset.recap;
      await selectTab("group");
    }
    if (b.dataset.tab) await selectTab(b.dataset.tab);
    if (b.dataset.date) {
      date = b.dataset.date;
      await refresh();
    }
    if (b.dataset.person) {
      member = Number(b.dataset.person);
      date = undefined;
      tab = "dashboard";
      await refresh();
    }
    if (b.dataset.install) {
      if (b.dataset.install === "Android" && promptEvent) {
        await promptEvent.prompt();
        await promptEvent.userChoice;
        promptEvent = null;
      } else
        document.querySelector("#instructions").textContent =
          b.dataset.install === "iOS"
            ? "Di Safari, ketuk Bagikan → Tambahkan ke Layar Utama → Tambah. Aktifkan Buka sebagai App Web jika ditawarkan."
            : "Di Chrome, buka menu ⋮ → Instal aplikasi atau Tambahkan ke layar utama, lalu konfirmasi.";
    }
    if (b.dataset.pdf) {
      const { pdf } = await auth.action({
        op: "report",
        day: b.dataset.pdf,
        member,
      });
      const blob = new Blob(
        [Uint8Array.from(atob(pdf), (c) => c.charCodeAt(0))],
        { type: "application/pdf" },
      );
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = "BHAP-" + b.dataset.pdf + ".pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 30000);
    }
  } catch (err) {
    notice(err.message);
  }
});
app.addEventListener("change", async (e) => {
  if (e.target.name === "span" && e.target.form?.dataset.form === "group") {
    const input = e.target.form.elements.day;
    const isLive = e.target.value === "live";
    input.disabled = isLive;
    input.closest(".date-field-wrap")?.classList.toggle("is-disabled", isLive);
    if (e.target.value === "week")
      input.value = shift(
        state.today,
        -new Date(state.today + "T12:00Z").getUTCDay(),
      );
    if (e.target.value === "month")
      input.value = shift(shift(state.today, -7).slice(0, 7) + "-01", -1);
    const txt = e.target.form.querySelector(".group-date-text");
    if (txt && input.value)
      txt.textContent = fmt(input.value, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
  }
  if (
    e.target.name === "day" &&
    e.target.form?.dataset.form === "group" &&
    e.target.value
  ) {
    const txt = e.target.form.querySelector(".group-date-text");
    if (txt)
      txt.textContent = fmt(e.target.value, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
  }
  if (e.target.id === "day" && e.target.value) {
    date = e.target.value;
    try {
      await refresh();
    } catch (err) {
      notice(err.message);
    }
  }
  if (
    e.target.name === "mode" &&
    e.target.closest("form")?.dataset.form === "add"
  ) {
    const form = e.target.form,
      check = e.target.value === "check";
    form.elements.cap.disabled = check;
    form.elements.span.disabled = check;
    if (check) {
      form.elements.cap.value = 1;
      form.elements.span.value = "day";
    }
  }
});
app.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target,
    op = form.dataset.form,
    d = Object.fromEntries(new FormData(form)),
    button = form.querySelector("button");
  button.disabled = true;
  try {
    if (op === "login") {
      if (await auth.credentials(d.email, d.password, signup)) await refresh();
      else notice("Periksa email Anda untuk verifikasi akun.");
      return;
    }
    if (op === "weeklyReflection") {
      await auth.action({ op, day: form.dataset.day, note: d.note });
      celebrate(button);
      await selectTab("group");
      notice("Refleksi mingguan tersimpan.");
      return;
    }
    if (op === "group") {
      const next = await auth.action({
        op: d.span === "live" ? "groupLive" : op,
        span: d.span,
        day: d.day,
      });
      rows = next;
      period = d.span;
      reportDay = d.span === "live" ? state.today : d.day;
      render();
      return;
    }
    const p = { ...d, op, member, day: date };
    if (op === "invite") p.member = Number(form.dataset.id);
    if (op === "target" || op === "entry") p.habit = Number(form.dataset.id);
    if (op === "entry") {
      const h = state.habits.find((h) => h.id === p.habit);
      if (["check", "outreach"].includes(h.mode))
        p.amount = Number(d.amount === "on");
      p.shared = d.shared === "on";
    }
    if (op === "add" && p.mode === "check") {
      p.cap = 1;
      p.span = "day";
    }
    for (const k of ["amount", "cap", "friday", "weekend"]) {
      if (p[k] === "") {
        p[k] = null;
        continue;
      }
      if (typeof p[k] === "string")
        p[k] = p[k].includes(":")
          ? p[k]
              .split(":")
              .map(Number)
              .reduce((h, m) => 60 * h + m)
          : Number(p[k]);
    }
    const saved = await auth.action(p);
    if (op === "entry" || op === "add") celebrate(button);
    await refresh();
    notice(
      saved.effective
        ? "Target berlaku mulai " + fmt(saved.effective) + "."
        : "Perubahan tersimpan.",
    );
  } catch (err) {
    notice(err.message);
  } finally {
    button.disabled = false;
  }
});
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  promptEvent = e;
});
app.addEventListener("input", (e) => {
  if (e.target.name === "amount" && e.target.type === "time") {
    updateLiveDial(e.target);
  }
  if (e.target.name === "amount" && e.target.type === "number") {
    updateLiveMeter(e.target);
  }
});
window.addEventListener("resize", () => syncNavIndicator(app.querySelector(".nav")));
window.addEventListener("appinstalled", () => {
  promptEvent = null;
  render();
});
render();
try {
  await auth.callback();
  if (auth.logged()) await refresh();
} catch (err) {
  state = null;
  render();
  notice(err.message);
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
