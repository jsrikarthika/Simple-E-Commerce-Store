async function fetchProducts() {
  const res = await fetch('/api/products');
  const data = await res.json();
  const container = document.getElementById('products');
  container.innerHTML = '';
  data.products.forEach(p => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <img src="${p.imageUrl || 'https://via.placeholder.com/400x300'}" alt="${p.title}">
      <h4>${p.title}</h4>
      <p class="small">${p.description.substring(0,80)}...</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
        <div><strong>₹${p.price.toFixed(2)}</strong></div>
        <div>
          <a href="/product.html?id=${p.id}" class="btn">View</a>
          <button class="btn" onclick="addToCart(${p.id}, '${p.title}', ${p.price})">Add</button>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}
function saveCart(c) { localStorage.setItem('cart', JSON.stringify(c)); updateCartCount(); }
function addToCart(productId, title, price) {
  const cart = getCart();
  const found = cart.find(i => i.productId === productId);
  if (found) found.quantity++;
  else cart.push({ productId, title, price, quantity: 1 });
  saveCart(cart);
  alert('Added to cart');
}
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((s,i)=>s+i.quantity,0);
  const el = document.getElementById('cart-count');
  if (el) el.innerText = count;
}

fetchProducts();
updateCartCount();
