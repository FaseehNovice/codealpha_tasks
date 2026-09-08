function getProductId() {
  return new URLSearchParams(window.location.search).get("id");
}

function detailHtml(p) {
  const img = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />`
    : `<span class="ph">NO IMAGE</span>`;

  return `
    <div class="product-detail">
      <div class="thumb">${img}</div>
      <div>
        <p class="cat">${escapeHtml(p.categoryName)}</p>
        <h1>${escapeHtml(p.name)}</h1>
        <span class="price">${money(p.price)}</span>

        <div class="qty-row">
          <div class="qty-stepper">
            <button type="button" data-qty-down aria-label="Decrease quantity">–</button>
            <input type="text" inputmode="numeric" value="1" data-qty-input aria-label="Quantity" />
            <button type="button" data-qty-up aria-label="Increase quantity">+</button>
          </div>
        </div>

        <div class="detail-actions">
          <button class="btn btn-clay" data-add-to-cart>Add to cart</button>
          <a class="btn btn-outline" href="index.html">Back to shop</a>
        </div>

        <p class="detail-note">Added items go straight to your cart — review quantities and check out from there.</p>
      </div>
    </div>`;
}

function wireQtyStepper(root) {
  const input = root.querySelector("[data-qty-input]");
  root.querySelector("[data-qty-down]").addEventListener("click", () => {
    input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
  });
  root.querySelector("[data-qty-up]").addEventListener("click", () => {
    input.value = (parseInt(input.value, 10) || 1) + 1;
  });
  input.addEventListener("change", () => {
    const n = parseInt(input.value, 10);
    input.value = Number.isFinite(n) && n > 0 ? n : 1;
  });
}

async function loadProduct() {
  const root = document.querySelector("[data-product-root]");
  const id = getProductId();

  if (!id) {
    root.innerHTML = `<p class="state-msg is-error">No product specified.</p>`;
    return;
  }

  try {
    const { data } = await api.products.get(id);
    document.title = `${data.name} — Stockroom`;
    root.innerHTML = detailHtml(data);
    wireQtyStepper(root);

    root.querySelector("[data-add-to-cart]").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const qty = parseInt(root.querySelector("[data-qty-input]").value, 10) || 1;
      btn.disabled = true;
      try {
        await api.cart.add(data.id, qty);
        toast("Added to cart");
        refreshCartCount();
      } catch (err) {
        if (err.status === 401) {
          toast("Log in to add items to your cart", true);
          window.location.href = "login.html";
        } else {
          toast(err.message, true);
        }
      } finally {
        btn.disabled = false;
      }
    });
  } catch (err) {
    if (err.status === 401) {
      root.innerHTML = `<p class="state-msg is-error">Log in to view this product.</p>`;
    } else if (err.status === 404) {
      root.innerHTML = `<p class="state-msg is-error">That product doesn't exist.</p>`;
    } else {
      root.innerHTML = `<p class="state-msg is-error">Couldn't load product: ${escapeHtml(err.message)}</p>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", loadProduct);
