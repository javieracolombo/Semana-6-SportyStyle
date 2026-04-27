
const AUTH0_DOMAIN    = 'jcolombog.us.auth0.com'; 
const AUTH0_CLIENT_ID = 'xa4oZjOQqCbAmKP94GTgqyygc0Ej6hB4';          
let auth0Client = null;

/* ── Inicializar Auth0 al cargar la página ── */
window.addEventListener('load', async () => {
  try {
    auth0Client = await auth0.createAuth0Client({
      domain:    AUTH0_DOMAIN,
      clientId:  AUTH0_CLIENT_ID,
      authorizationParams: {
        redirect_uri: window.location.origin
      }
    });

    // Procesar callback si venimos de un login
    if (location.search.includes('code=') && location.search.includes('state=')) {
      await auth0Client.handleRedirectCallback();
      window.history.replaceState({}, document.title, '/');
    }

    await updateUI();

  } catch (err) {
    console.error('[Auth0] Error de inicialización:', err);
    // Si las credenciales no están configuradas, mostramos aviso en consola
    console.warn('[Auth0] Recuerda configurar AUTH0_DOMAIN y AUTH0_CLIENT_ID en js/auth.js');
  }
});

/* ── Iniciar sesión ── */
async function login() {
  try {
    await auth0Client.loginWithRedirect();
  } catch (err) {
    console.error('[Auth0] Error al iniciar sesión:', err);
    showToast('Error al conectar con Auth0. Revisa la configuración.');
  }
}

/* ── Cerrar sesión ── */
async function logout() {
  // Limpiar Session Storage al cerrar sesión
  sessionStorage.removeItem('sportystyle_cart');
  updateCartUI();

  try {
    await auth0Client.logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
  } catch (err) {
    console.error('[Auth0] Error al cerrar sesión:', err);
    window.location.reload();
  }
}

/* ── Actualizar interfaz según estado de sesión ── */
async function updateUI() {
  if (!auth0Client) return;

  const isAuthenticated = await auth0Client.isAuthenticated();

  const btnLogin    = document.getElementById('btn-login');
  const userInfo    = document.getElementById('user-info');
  const userName    = document.getElementById('user-name');
  const welcomeBanner = document.getElementById('welcome-banner');
  const welcomeName   = document.getElementById('welcome-name');

  if (isAuthenticated) {
    const user = await auth0Client.getUser();

    // Mostrar nombre y botón de logout
    btnLogin.classList.add('hidden');
    userInfo.classList.remove('hidden');
    userName.textContent = user.name || user.email || 'Atleta';

    // Banner de bienvenida
    welcomeName.textContent = user.given_name || user.name || user.email;
    welcomeBanner.classList.remove('hidden');

    // Guardar datos básicos del usuario en Session Storage
    sessionStorage.setItem('sportystyle_user', JSON.stringify({
      name:  user.name,
      email: user.email,
      given_name: user.given_name
    }));

  } else {
    btnLogin.classList.remove('hidden');
    userInfo.classList.add('hidden');
    welcomeBanner.classList.add('hidden');
  }
}

/* ── Verificar si el usuario está autenticado ── */
async function isUserAuthenticated() {
  if (!auth0Client) return false;
  return await auth0Client.isAuthenticated();
}
