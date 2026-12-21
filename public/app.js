import * as auth from "./auth.js";
import {
  labels,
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
function admin() {
  return (
    '<header class="heading"><h1>Superadmin</h1><p class="sub">Pilih anggota untuk mengelola target dan catatan pribadinya.</p></header><div class="tiles">' +
    state.members
      .map(
        (m) =>
          '<section class="panel stack"><h2>' +
          esc(m.name) +
          '</h2><button data-person="' +
          m.id +
          '">Buka tracker anggota</button><form class="form" data-form="invite" data-id="' +
          m.id +
          '"><label>Email anggota<input type="email" name="email" required value="' +
          esc(m.email) +
          '"></label><button>Simpan email</button></form></section>',
      )
      .join("") +
    "</div>"
  );
}
function render() {
  if (!state) {
    app.innerHTML = login(signup);
    return;
  }
  const s = state;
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
              : tab === "admin"
                ? admin()
                : tracker(s, tab);
  const datePicker = [
    "dashboard",
    "social",
    "quiet",
    "sleep",
    "wake",
    "food",
    "attach",
  ].includes(tab)
    ? '<div class="controls section"><label>Tanggal catatan <input type="date" aria-label="Tanggal catatan" id="day" value="' +
      date +
      '" max="' +
      s.today +
      '"></label></div>'
    : "";
  app.innerHTML =
    '<div class="shell"><header class="bar">' +
    brand +
    '<div class="controls">' +
    '<button class="ghost inbox-button" data-tab="inbox" aria-label="Notifikasi saya"><span aria-hidden="true">✉</span> ' +
    (s.notifications?.filter((n) => !n.seen).length ?? "") +
    "</button>" +
    (s.me.admin
      ? '<button data-tab="admin" class="ghost">Superadmin</button>'
      : "") +
    '<button class="avatar" aria-label="Profil" data-tab="profile">' +
    esc(s.me.name.slice(0, 1)) +
    '</button></div></header><nav class="nav" aria-label="Navigasi utama">' +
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
    (member && member !== s.me.id
      ? '<div class="panel section split">Mengelola ' +
        esc(s.person) +
        ' <button data-person="' +
        s.me.id +
        '">Kembali ke akun saya</button></div>'
      : "") +
    page +
    datePicker +
    "</div>";
  const nav = app.querySelector(".nav"),
    active = nav.querySelector(".active");
  if (active) nav.scrollLeft = active.offsetLeft - nav.offsetLeft - 24;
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
  const b = e.target.closest("button");
  if (!b || (b.closest("form") && !b.dataset.go)) return;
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
    input.disabled = e.target.value === "live";
    if (e.target.value === "week")
      input.value = shift(
        state.today,
        -new Date(state.today + "T12:00Z").getUTCDay(),
      );
    if (e.target.value === "month")
      input.value = shift(shift(state.today, -7).slice(0, 7) + "-01", -1);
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
