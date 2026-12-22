import { esc } from "./views.js";

const status = document.querySelector("#admin-status");
const signin = document.querySelector("#admin-signin");
const login = document.querySelector("#admin-login");
const panel = document.querySelector("#admin-panel");
const members = document.querySelector("#admin-members");
const logout = document.querySelector("#admin-logout");

async function call(op, fields = {}) {
  const response = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...fields }),
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) {
    const error = Error(data.error || "Layanan admin sedang tidak tersedia.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function showLogin() {
  panel.hidden = true;
  members.replaceChildren();
  signin.hidden = false;
}

function showMembers(data) {
  members.innerHTML = data.map((member) => `
    <section class="panel stack">
      <div><h3>${esc(member.name)}</h3><p class="sub">${member.email ? "Email terdaftar" : "Belum diberi akses"}</p></div>
      <form class="form" data-member="${member.id}">
        <label>Email anggota<input name="email" type="email" autocomplete="off" required value="${esc(member.email)}"></label>
        <button class="glacier-btn" type="submit">Simpan email</button>
      </form>
    </section>
  `).join("");
  signin.hidden = true;
  panel.hidden = false;
}

async function loadMembers() {
  const data = await call("members");
  showMembers(data.members);
}

function showError(error) {
  if (error.status === 401) showLogin();
  status.textContent = error.message;
}

login.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = login.querySelector("button");
  button.disabled = true;
  try {
    await call("login", Object.fromEntries(new FormData(login)));
    login.reset();
    await loadMembers();
    logout.focus();
    status.textContent = "";
  } catch (error) {
    login.elements.password.value = "";
    showError(error);
  } finally {
    button.disabled = false;
  }
});

members.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    await call("invite", { member: Number(form.dataset.member), email: form.elements.email.value });
    form.closest("section").querySelector(".sub").textContent = "Email terdaftar";
    status.textContent = "Email anggota tersimpan.";
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
});

logout.addEventListener("click", async () => {
  try {
    await call("logout");
    showLogin();
    login.elements.email.focus();
    status.textContent = "Anda sudah keluar.";
  } catch (error) {
    showError(error);
  }
});

try {
  await loadMembers();
} catch (error) {
  showLogin();
  if (error.status !== 401) status.textContent = error.message;
}
