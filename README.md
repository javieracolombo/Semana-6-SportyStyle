# SportyStyle — Tienda Virtual Deportiva
**Actividad Práctica Sumativa · Semana 6 · Taller de Plataformas Web**

---

## Estructura del proyecto

```
sportystyle/
├── index.html          # Estructura principal de la tienda
├── css/
│   └── styles.css      # Estilos visuales completos
├── js/
│   ├── auth.js         # Autenticación con Auth0
│   ├── cart.js         # Gestión del carrito (Session Storage)
│   └── checkout.js     # Formulario de pago y confirmación
└── README.md           # Este documento
```

---

## 1. Flujo de Autenticación con Auth0

Auth0 es una plataforma de identidad como servicio (IDaaS) que permite delegar toda la gestión de autenticación a un proveedor externo seguro.

### ¿Cómo funciona en esta aplicación?

1. **Inicialización**: Al cargar la página, se crea un cliente Auth0 (`createAuth0Client`) con el dominio y Client ID de la aplicación registrada en Auth0.

2. **Login**: Al hacer clic en "Iniciar sesión", se llama a `loginWithRedirect()`, que redirige al usuario a la página de login universal de Auth0 (alojada en Auth0, no en nuestro servidor).

3. **Callback**: Tras autenticarse exitosamente, Auth0 redirige al usuario de vuelta a nuestra página con un `code` y `state` en la URL. El SDK llama automáticamente a `handleRedirectCallback()` para intercambiar ese código por un token de acceso.

4. **Gestión de tokens**: Auth0 maneja internamente los tokens JWT. No es necesario decodificarlos ni validarlos manualmente — el SDK lo hace de forma segura y transparente.

5. **Perfil de usuario**: Con `auth0Client.getUser()` obtenemos los datos del usuario autenticado (nombre, email, foto) y los mostramos en la interfaz.

6. **Logout**: Al cerrar sesión, `auth0Client.logout()` invalida la sesión en Auth0 y redirige de vuelta a la página principal. Adicionalmente, se limpia el Session Storage para eliminar el carrito.

### Ventajas de este enfoque
- No se almacenan contraseñas en nuestro servidor
- Los tokens son validados criptográficamente por Auth0
- Soporte nativo para OAuth 2.0 / OpenID Connect

---

## 2. Proceso de Selección de Productos

La tienda ofrece 9 productos en 3 categorías:

| Categoría | Productos |
|-----------|-----------|
| Camisetas deportivas | Pro Fit Tee, AeroMove Shirt, Urban Run Tee |
| Pantalones deportivos | FlexCore Jogger, Sprint Short Pro, ThermoWarm Legging |
| Accesorios | Performance Cap, Grip Gloves Pro, Sprint Backpack 20L |

### Flujo de selección:
1. El usuario navega por las categorías en la página principal.
2. Cada producto muestra imagen, nombre, descripción y precio.
3. Al hacer clic en **"Agregar al carrito"**, se invoca `addToCart(id, nombre, precio)`.
4. El producto se guarda en **Session Storage** y el contador del carrito se actualiza en tiempo real.
5. Si el mismo producto se agrega varias veces, se incrementa la cantidad (no se duplica la entrada).
6. El usuario puede abrir el panel lateral del carrito para ver, ajustar cantidades o eliminar productos.

---

## 3. Protección de la Sesión con Session Storage

### ¿Por qué Session Storage?

`sessionStorage` es un mecanismo de almacenamiento del navegador que:
- Persiste los datos **solo mientras la pestaña/ventana del navegador esté abierta**.
- Se elimina automáticamente cuando el usuario cierra la pestaña o el navegador.
- No se comparte entre pestañas diferentes (a diferencia de `localStorage`).

Esto lo hace ideal para un carrito de compras de sesión activa.

### Implementación

```javascript
// Guardar carrito
sessionStorage.setItem('sportystyle_cart', JSON.stringify(cart));

// Recuperar carrito
const cart = JSON.parse(sessionStorage.getItem('sportystyle_cart') || '[]');
```

### ¿Cuándo se eliminan los datos?

Los datos del carrito se eliminan en dos situaciones:

1. **Cierre de sesión explícito**: Al llamar a `logout()`, se ejecuta `sessionStorage.removeItem('sportystyle_cart')` antes de redirigir a Auth0, eliminando todos los productos del carrito.

2. **Compra completada**: Tras confirmar el formulario de pago con datos válidos, se ejecuta `sessionStorage.removeItem('sportystyle_cart')` y el carrito se vacía.

3. **Automático por el navegador**: Cuando el usuario cierra la pestaña o el navegador, el `sessionStorage` se borra solo.

### Diagrama del flujo de datos

```
Usuario → "Agregar al carrito"
              ↓
        addToCart()
              ↓
    sessionStorage.setItem()    ←→    sessionStorage.getItem()
              ↓                                ↓
        updateCartUI()              [Panel Carrito visible]
              ↓
        goToCheckout()
              ↓
        submitOrder()
              ↓
    sessionStorage.removeItem()
    [Carrito eliminado al confirmar]
```

---
