let cartState = { items: [], cartTotal: 0 };

function rowHtml(item) {
  const img = item.image
    ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />`
    : `<span class="ph"></span>`;

  return `
    <div class="ledger-row" data-row="${item.cartItemId}">
      <div class="thumb">${img}</div>
      <div>
        <div class="name">${escapeHtml(item.name)}</div>
        <div class="unit-price">${money(item.price)} each</div>
      </div>
      <div class="qty-stepper">
        <button type="button" data-qty-down aria-label="Decrease quantity">–</button>
        <input type="text" inputmode="numeric" value="${item.quantity}" data-qty-input aria-label="Quantity" />
        <button type="button" data-qty-up aria-label="Increase quantity">+</button>
      </div>
      <div class="line-total">${money(item.itemTotal)}</div>
      <button class="btn-link" data-remove aria-label="Remove item">Remove</button>
    </div>`;
}

function renderCart() {
  const body = document.querySelector("[data-cart-body]");
  const summary = document.querySelector("[data-cart-summary]");
  const checkoutSection = document.querySelector("[data-checkout-section]");
  const countEl = document.querySelector("[data-result-count]");

  countEl.textContent = `${cartState.items.length} item${cartState.items.length === 1 ? "" : "s"}`;

  if (cartState.items.length === 0) {
    body.innerHTML = "";
    summary.innerHTML = "";
    checkoutSection.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Add something from the catalog to get started.</p>
        <a class="btn btn-outline" href="index.html">Browse the shop</a>
      </div>`;
    return;
  }

  body.innerHTML = cartState.items.map(rowHtml).join("");

  summary.innerHTML = `
    <div class="summary-block">
      <div class="summary-line total">
        <span>Total</span><span>${money(cartState.cartTotal)}</span>
      </div>
    </div>`;

  checkoutSection.innerHTML = `
    <div class="section-head"><h2>Checkout</h2></div>
    <form data-checkout-form style="max-width:440px;">
      <div class="form-msg" data-checkout-msg></div>
      <div class="field">
        <label for="shippingAddress">Shipping address</label>
        <textarea id="shippingAddress" name="shippingAddress" required placeholder="Street, city, postal code"></textarea>
      </div>
      <button type="submit" class="btn btn-clay btn-block" data-place-order>Place order — ${money(cartState.cartTotal)}</button>
    </form>`;

  wireRowEvents();
  wireCheckoutForm();
}

function wireRowEvents() {
  document.querySelectorAll("[data-row]").forEach((row) => {
    const cartItemId = row.dataset.row;
    const input = row.querySelector("[data-qty-input]");

    const commitQty = async (newQty) => {
      newQty = Math.max(0, newQty);
      try {
        await api.cart.update(cartItemId, newQty);
        await loadCart();
        refreshCartCount();
        if (newQty === 0) toast("Item removed");
      } catch (err) {
        toast(err.message, true);
      }
    };

    row.querySelector("[data-qty-down]").addEventListener("click", () => {
      commitQty((parseInt(input.value, 10) || 1) - 1);
    });
    row.querySelector("[data-qty-up]").addEventListener("click", () => {
      commitQty((parseInt(input.value, 10) || 1) + 1);
    });
    input.addEventListener("change", () => {
      const n = parseInt(input.value, 10);
      commitQty(Number.isFinite(n) ? n : 1);
    });

    row.querySelector("[data-remove]").addEventListener("click", async () => {
      try {
        await api.cart.remove(cartItemId);
        toast("Item removed");
        await loadCart();
        refreshCartCount();
      } catch (err) {
        toast(err.message, true);
      }
    });
  });
}

function wireCheckoutForm() {
  const form = document.querySelector("[data-checkout-form]");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = form.querySelector("[data-checkout-msg]");
    const btn = form.querySelector("[data-place-order]");
    const shippingAddress = form.shippingAddress.value.trim();

    msg.className = "form-msg";
    if (!shippingAddress) {
      msg.textContent = "A shipping address is required.";
      msg.classList.add("is-visible", "is-error");
      return;
    }

    btn.disabled = true;
    try {
      const { data } = await api.orders.place(shippingAddress);
      toast(`Order placed — ${money(data.totalAmount)}`);
      window.location.href = "orders.html";
    } catch (err) {
      msg.textContent = err.message;
      msg.classList.add("is-visible", "is-error");
      btn.disabled = false;
    }
  });
}

async function loadCart() {
  const body = document.querySelector("[data-cart-body]");
  try {
    const { data } = await api.cart.get();
    cartState = data;
    renderCart();
  } catch (err) {
    if (err.status === 401) {
      body.innerHTML = `<p class="state-msg is-error">Log in to see your cart.</p>`;
      document.querySelector("[data-checkout-section]").innerHTML = "";
    } else {
      body.innerHTML = `<p class="state-msg is-error">Couldn't load your cart: ${escapeHtml(err.message)}</p>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", loadCart);
