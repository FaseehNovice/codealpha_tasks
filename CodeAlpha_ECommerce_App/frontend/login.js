document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("[data-login-form]");
  const msg = document.querySelector("[data-form-msg]");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "form-msg";

    const email = form.email.value.trim();
    const password = form.password.value;
    const btn = form.querySelector("button[type=submit]");

    btn.disabled = true;
    try {
      const { data } = await api.auth.login(email, password);
      sessionStorage.setItem("stockroom_name", data.name);
      window.location.href = "index.html";
    } catch (err) {
      msg.textContent = err.message;
      msg.classList.add("is-visible", "is-error");
      btn.disabled = false;
    }
  });
});
