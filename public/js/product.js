(async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) { document.getElementById('product-detail').innerText = 'No product selected'; return; }
  const res = await fetch('/api/products/' + id);
  const data = await res.json();
  if (data.error) { document.getElementById('product-detail').innerText = 'Product not found'; return; }
  const p = data.product;
  const el = document.getElementById('product-detail');
  el.innerHTML = `
    <div class="card">
      <img src="${p.imageUrl || 'https://via.placeholder.com/600x400'}" alt="${p.title}">
      <h2>${p.title}</h2>
      <p>${p.description}</p>
      <p><strong>₹${p.price.toFixed(2)}</strong></p>
      <div>
        <button class="btn" onclick="addToCart(${p.id}, '${p.title}', ${p.price})">Add to Cart</button>
      </div>
    </div>
  `;
})();
function addToCart(productId, title, price) {
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const found = cart.find(i=>i.productId===productId);
  if (found) found.quantity++;
  else cart.push({ productId, title, price, quantity:1 });
  localStorage.setItem('cart', JSON.stringify(cart));
  alert('Added to cart');
  const el = document.getElementById('cart-count');
  if (el) {
    const count = cart.reduce((s,i)=>s+i.quantity,0);
    el.innerText = count;
  }
}
