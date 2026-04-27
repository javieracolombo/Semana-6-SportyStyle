/* ═══════════════════════════════════════════
   checkout.js — Formulario de pago y confirmación
   Validaciones de email y teléfono
═══════════════════════════════════════════ */

/* ── Abrir formulario de checkout ── */
function goToCheckout() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('Agrega productos antes de continuar');
    return;
  }

  // Rellenar resumen
  renderOrderSummary(cart);

  // Cerrar carrito y abrir checkout
  document.getElementById('cart-panel').classList.add('hidden');
  document.getElementById('cart-overlay').classList.add('hidden');
  document.getElementById('checkout-overlay').classList.remove('hidden');

  // Pre-rellenar email si el usuario está autenticado
  const userRaw = sessionStorage.getItem('sportystyle_user');
  if (userRaw) {
    const user = JSON.parse(userRaw);
    if (user.email) document.getElementById('f-email').value = user.email;
    if (user.name)  document.getElementById('f-nombre').value = user.name;
  }

  // Limpiar errores previos
  clearErrors();
}

/* ── Cerrar checkout ── */
function closeCheckout() {
  document.getElementById('checkout-overlay').classList.add('hidden');
}

/* ── Renderizar resumen del pedido ── */
function renderOrderSummary(cart) {
  const total = getTotal(cart);
  document.getElementById('summary-total').textContent = formatPrice(total);
  document.getElementById('summary-items').innerHTML = cart.map(item => `
    <div class="summary-item">
      <span>${item.name} × ${item.qty}</span>
      <span>${formatPrice(item.price * item.qty)}</span>
    </div>
  `).join('');
}

/* ═══ VALIDACIONES ═══ */

/* Validar email: debe tener @ y dominio */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return re.test(email.trim());
}

/* Validar teléfono: solo dígitos, 8-12 caracteres */
function validatePhone(phone) {
  const cleaned = phone.trim().replace(/[\s\-\+]/g, '');
  return /^\d{8,12}$/.test(cleaned);
}

function setError(fieldId, errId, msg) {
  const field = document.getElementById(fieldId);
  const err   = document.getElementById(errId);
  field.classList.add('error');
  err.textContent = msg;
}

function clearError(fieldId, errId) {
  document.getElementById(fieldId).classList.remove('error');
  document.getElementById(errId).textContent = '';
}

function clearErrors() {
  ['f-nombre','f-direccion','f-email','f-telefono'].forEach(id => {
    document.getElementById(id).classList.remove('error');
    document.getElementById(id).value = '';
  });
  ['err-nombre','err-direccion','err-email','err-telefono'].forEach(id => {
    document.getElementById(id).textContent = '';
  });
}

/* ── Validar y enviar formulario ── */
function submitOrder() {
  const nombre    = document.getElementById('f-nombre').value.trim();
  const direccion = document.getElementById('f-direccion').value.trim();
  const email     = document.getElementById('f-email').value.trim();
  const telefono  = document.getElementById('f-telefono').value.trim();

  let valid = true;

  // Limpiar errores previos
  clearError('f-nombre','err-nombre');
  clearError('f-direccion','err-direccion');
  clearError('f-email','err-email');
  clearError('f-telefono','err-telefono');

  // Validar nombre
  if (nombre.length < 3) {
    setError('f-nombre','err-nombre','Ingresa tu nombre completo (mínimo 3 caracteres)');
    valid = false;
  }

  // Validar dirección
  if (direccion.length < 5) {
    setError('f-direccion','err-direccion','Ingresa una dirección válida');
    valid = false;
  }

  // Validar email
  if (!validateEmail(email)) {
    setError('f-email','err-email','El email debe tener formato válido (ej: nombre@dominio.com)');
    valid = false;
  }

  // Validar teléfono
  if (!validatePhone(telefono)) {
    setError('f-telefono','err-telefono','El teléfono debe tener entre 8 y 12 dígitos numéricos');
    valid = false;
  }

  if (!valid) return;

  // Todo válido → mostrar confirmación
  const cart  = getCart();
  const total = getTotal(cart);

  showConfirmation({ nombre, direccion, email, telefono, cart, total });

  // Limpiar carrito del Session Storage
  sessionStorage.removeItem(CART_KEY);
  updateCartUI();

  closeCheckout();
}

/* ── Mostrar pantalla de confirmación ── */
function showConfirmation({ nombre, cart, total }) {
  document.getElementById('confirm-name').textContent =
    `Hola ${nombre}, tu pedido ha sido recibido con éxito.`;

  document.getElementById('confirm-details').innerHTML = `
    <div class="order-summary" style="background:transparent; padding:0;">
      ${cart.map(item => `
        <div class="summary-item">
          <span>${item.name} × ${item.qty}</span>
          <span>${formatPrice(item.price * item.qty)}</span>
        </div>
      `).join('')}
      <div class="summary-total">
        Total pagado: <strong>${formatPrice(total)}</strong>
      </div>
    </div>
    <p style="color:#888; font-size:12px; margin-top:12px; text-align:center;">
      📦 Tu pedido llegará en 3-5 días hábiles.
    </p>
  `;

  document.getElementById('confirm-overlay').classList.remove('hidden');
}

/* ── Cerrar confirmación ── */
function closeConfirm() {
  document.getElementById('confirm-overlay').classList.add('hidden');
}
