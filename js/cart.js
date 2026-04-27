/* ═══════════════════════════════════════════
   cart.js — Gestión del carrito de compras
   Usa Session Storage para persistir los datos
═══════════════════════════════════════════ */

const CART_KEY = 'sportystyle_cart';

/* ── Obtener carrito desde Session Storage ── */
function getCart() {
  const raw = sessionStorage.getItem(CART_KEY);
  return raw ? JSON.parse(raw) : [];
}

/* ── Guardar carrito en Session Storage ── */
function saveCart(cart) {
  sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/* ── Agregar producto al carrito ── */
function addToCart(id, name, price) {
  const cart = getCart();
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }

  saveCart(cart);
  updateCartUI();
  showToast(`✓ ${name} agregado al carrito`);
}

/* ── Cambiar cantidad de un producto ── */
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.findIndex(i => i.id === id);
    cart.splice(idx, 1);
  }

  saveCart(cart);
  updateCartUI();
}

/* ── Calcular total ── */
function getTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

/* ── Formatear precio en pesos chilenos ── */
function formatPrice(n) {
  return '$' + n.toLocaleString('es-CL');
}

/* ── Actualizar interfaz del carrito ── */
function updateCartUI() {
  const cart = getCart();
  const total = getTotal(cart);

  // Actualizar contador en navbar
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cart-count').textContent = totalItems;

  // Renderizar items
  const itemsContainer = document.getElementById('cart-items');
  const cartFooter = document.getElementById('cart-footer');

  if (cart.length === 0) {
    itemsContainer.innerHTML = '<p class="cart-empty">Tu carrito está vacío</p>';
    cartFooter.classList.add('hidden');
    return;
  }

  cartFooter.classList.remove('hidden');
  document.getElementById('cart-total').textContent = formatPrice(total);

  itemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <span>${formatPrice(item.price)} c/u</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.id}', +1)">+</button>
      </div>
    </div>
  `).join('');
}

/* ── Abrir/cerrar panel de carrito ── */
function toggleCart() {
  const panel   = document.getElementById('cart-panel');
  const overlay = document.getElementById('cart-overlay');
  const isOpen  = !panel.classList.contains('hidden');

  if (isOpen) {
    panel.classList.add('hidden');
    overlay.classList.add('hidden');
  } else {
    updateCartUI();
    panel.classList.remove('hidden');
    overlay.classList.remove('hidden');
  }
}

/* ── Toast de notificación ── */
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 2500);
}

/* ── Inicializar UI al cargar ── */
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
});
