let allProducts = [];
let activeCategory = "all";

function renderCategoryRail() {
  const rail = document.querySelector("[data-category-rail]");
  const seen = new Map();
  allProducts.forEach((p) => seen.set(p.categoryId, p.categoryName));

  const chips = [`<button class="chip${activeCategory === "all" ? " is-active" : ""}" data-cat="all">All</button>`];
  seen.forEach((name, id) => {
    chips.push(
      `<button class="chip${activeCategory === id ? " is-active" : ""}" data-cat="${id}">${escapeHtml(name)}</button>`
    );
  });
  rail.innerHTML = chips.join("");

  rail.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderGrid();
      renderCategoryRail();
    });
  });
}

function renderGrid() {
  const grid = document.querySelector("[data-product-grid]");
  const countEl = document.querySelector("[data-result-count]");

  const visible =
    activeCategory === "all"
      ? allProducts
      : allProducts.filter((p) => p.categoryId === activeCategory);

  countEl.textContent = `${visible.length} item${visible.length === 1 ? "" : "s"}`;

  if (visible.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>Nothing here yet</h3>
        <p>Try a different category, or check back once stock is added.</p>
      </div>`;
    return;
  }

  grid.innerHTML = `<div class="product-grid">${visible.map(cardHtml).join("")}</div>`;

  grid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.disabled = true;
      try {
        await api.cart.add(btn.dataset.add, 1);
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
  });
}

function cardHtml(p) {
  const img = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />`
    : `<span class="ph">NO IMAGE</span>`;

  return `
    <a class="product-card" href="product.html?id=${encodeURIComponent(p.id)}">
      <div class="thumb">${img}</div>
      <p class="cat">${escapeHtml(p.categoryName)}</p>
      <h3>${escapeHtml(p.name)}</h3>
      <div class="row">
        <span class="price">${money(p.price)}</span>
        <button class="btn btn-sm btn-outline" data-add="${p.id}">Add</button>
      </div>
    </a>`;
}

async function loadProducts() {
  const grid = document.querySelector("[data-product-grid]");
  grid.innerHTML = `<p class="state-msg">Loading catalog…</p>`;
  try {
    const { data } = await api.products.list();
    allProducts = data;
    renderCategoryRail();
    renderGrid();
  } catch (err) {
    if (err.status === 401) {
      grid.innerHTML = `<p class="state-msg is-error">Log in to browse the catalog.</p>`;
    } else {
      grid.innerHTML = `<p class="state-msg is-error">Couldn't load products: ${escapeHtml(err.message)}</p>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", loadProducts);
