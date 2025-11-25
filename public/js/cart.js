async function renderCart() {
  const container = document.getElementById('cart-items');
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  if (cart.length === 0) { container.innerHTML = '<p>Your cart is empty</p>'; return; }
  container.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div style="flex:1">
        <div style="font-weight:700">${item.title}</div>
        <div class="small">₹${item.price.toFixed(2)} x ${item.quantity}</div>
      </div>
      <div style="width:120px; text-align:right">
        <button onclick="changeQty(${item.productId}, -1)">-</button>
        <span style="padding:0 6px">${item.quantity}</span>
        <button onclick="changeQty(${item.productId}, 1)">+</button>
      </div>
    `;
    container.appendChild(div);
  });
  const totalDiv = document.createElement('div');
  totalDiv.style.marginTop = '12px';
  totalDiv.innerHTML = `<strong>Total: ₹${total.toFixed(2)}</strong>`;
  container.appendChild(totalDiv);
}

function changeQty(productId, delta) {
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const item = cart.find(i=>i.productId===productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    const idx = cart.findIndex(i=>i.productId===productId);
    cart.splice(idx,1);
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const count = cart.reduce((s,i)=>s+i.quantity,0);
  const el = document.getElementById('cart-count');
  if (el) el.innerText = count;
}

document.getElementById('checkoutBtn').addEventListener('click', async () => {
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  if (cart.length === 0) { alert('Cart empty'); return; }

  // Check if user is logged in
  const me = await (await fetch('/api/me')).json();
  if (!me.user) {
    if (!confirm('You must login to checkout. Go to login page?')) return;
    window.location = '/login.html';
    return;
  }

  // prepare payload
  const items = cart.map(i => ({ productId: i.productId, quantity: i.quantity }));
  // simple shipping prompt
  const shippingAddress = prompt('Enter shipping address (simple):', 'Street, City, Country') || '';

  const res = await fetch('/api/orders/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, shippingAddress })
  });
  const data = await res.json();
  if (data.success) {
    localStorage.removeItem('cart');
    alert('Order placed! Order ID: ' + data.orderId);
    window.location = '/';
  } else {
    alert('Error: ' + (data.error || 'Could not place order'));
  }
});

renderCart();
updateCartCount();
