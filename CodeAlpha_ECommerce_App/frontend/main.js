function toast(message, isError = false) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.toggle("is-error", isError);
  el.classList.add("is-visible");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function refreshCartCount() {
  const badge = document.querySelector("[data-cart-count]");
  if (!badge) return;
  try {
    const { data } = await api.cart.get();
    const count = data.items.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = count;
    badge.classList.toggle("hidden", count === 0);
  } catch (_) {
    // Not logged in, or request failed — just hide the badge.
    badge.classList.add("hidden");
  }
}

function renderNavSession() {
  const slot = document.querySelector("[data-nav-user]");
  if (!slot) return;

  const name = sessionStorage.getItem("stockroom_name");

  if (name) {
    slot.innerHTML = `
      <span>${escapeHtml(name)}</span>
      <button type="button" class="btn-link" data-logout>Log out</button>
    `;
    slot.querySelector("[data-logout]").addEventListener("click", async () => {
      try {
        await api.auth.logout();
      } catch (_) {
        // even if this fails, clear local state and send them home
      }
      sessionStorage.removeItem("stockroom_name");
      window.location.href = "index.html";
    });
  } else {
    slot.innerHTML = `<a href="login.html">Log in</a>`;
  }
}

function markActiveNav() {
  const here = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a[href]").forEach((a) => {
    if (a.getAttribute("href") === here) a.classList.add("is-active");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderNavSession();
  refreshCartCount();
  markActiveNav();
});
