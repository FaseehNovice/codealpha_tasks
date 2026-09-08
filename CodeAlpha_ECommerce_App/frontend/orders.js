function formatDate(iso) {
  const d = new Date(iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function orderCardHtml(order) {
  const statusClass = (order.status || "pending").toLowerCase();
  return `
    <div class="order-card">
      <div class="head">
        <span class="ref">ORDER #${escapeHtml(order.id).slice(0, 8).toUpperCase()}</span>
        <span class="date">${formatDate(order.createdAt)}</span>
        <span class="status-tag ${statusClass}">${escapeHtml(order.status)}</span>
      </div>
      <div class="body">
        <p class="addr">${escapeHtml(order.shippingAddress)}</p>
        <div class="total-row">
          <span>Total</span>
          <span>${money(order.totalAmount)}</span>
        </div>
      </div>
    </div>`;
}

async function loadOrders() {
  const body = document.querySelector("[data-orders-body]");
  const countEl = document.querySelector("[data-result-count]");

  try {
    const { data } = await api.orders.list();

    countEl.textContent = `${data.length} order${data.length === 1 ? "" : "s"}`;

    if (data.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <h3>No orders yet</h3>
          <p>Once you check out, your orders will show up here.</p>
          <a class="btn btn-outline" href="index.html">Browse the shop</a>
        </div>`;
      return;
    }

    body.innerHTML = data.map(orderCardHtml).join("");
  } catch (err) {
    if (err.status === 401) {
      body.innerHTML = `<p class="state-msg is-error">Log in to see your orders.</p>`;
    } else {
      body.innerHTML = `<p class="state-msg is-error">Couldn't load orders: ${escapeHtml(err.message)}</p>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", loadOrders);
