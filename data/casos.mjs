// Fuente única de los casos de prueba: de aquí salen el PDF y el CSV para Azure Test Plans.

export const criterios = [
  { id: 'CA-01', texto: 'Solo un usuario con credenciales válidas y no bloqueado accede al catálogo; en cualquier otro caso se muestra un mensaje de error claro.' },
  { id: 'CA-02', texto: 'El catálogo muestra los 6 productos, cada uno con su propia imagen, nombre, descripción y precio.' },
  { id: 'CA-03', texto: 'El usuario puede ordenar el catálogo por nombre (A→Z, Z→A) y por precio (menor→mayor, mayor→menor).' },
  { id: 'CA-04', texto: 'El usuario puede agregar y quitar productos desde el catálogo y desde el carrito; el contador del carrito refleja siempre la cantidad real.' },
  { id: 'CA-05', texto: 'Para continuar el checkout son obligatorios el nombre, el apellido y el código postal.' },
  { id: 'CA-06', texto: 'El resumen muestra un subtotal igual a la suma de los precios del catálogo, el impuesto y el total; el total cobrado coincide con los precios mostrados.' },
  { id: 'CA-07', texto: 'Al finalizar, se confirma el pedido y el carrito queda vacío.' },
  { id: 'CA-08', texto: '(No funcional) El catálogo se muestra en menos de 2 segundos después de iniciar sesión.' },
];

const U = 'standard_user';

export const casos = [
  {
    id: 'SL-TC-01', titulo: 'Iniciar sesión con credenciales válidas muestra el catálogo', ca: 'CA-01', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Partición de equivalencia (clase válida)', pre: 'Sesión cerrada.', datos: `Usuario: ${U} · Contraseña: secret_sauce (pública de demostración)`,
    pasos: [
      ['Abrir https://www.saucedemo.com', 'Se muestra el formulario de inicio de sesión.'],
      ['Ingresar el usuario y la contraseña de los datos de prueba', 'Los campos muestran el usuario y la contraseña enmascarada.'],
      ['Pulsar «Login»', 'Se abre /inventory.html con el título «Products» y 6 productos.'],
    ], auto: 'Sí · E2E (automatizado en qa-portfolio-playwright)',
  },
  {
    id: 'SL-TC-02', titulo: 'Iniciar sesión con un usuario bloqueado muestra error y no da acceso', ca: 'CA-01', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Partición de equivalencia (clase inválida: usuario bloqueado)', pre: 'Sesión cerrada.', datos: 'Usuario: locked_out_user · Contraseña: secret_sauce',
    pasos: [
      ['Abrir la página de inicio de sesión', 'Se muestra el formulario.'],
      ['Ingresar los datos de prueba y pulsar «Login»', 'Se muestra «Epic sadface: Sorry, this user has been locked out.» y la URL no cambia.'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-03', titulo: 'Iniciar sesión con contraseña incorrecta muestra error', ca: 'CA-01', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Partición de equivalencia (clase inválida: contraseña)', pre: 'Sesión cerrada.', datos: `Usuario: ${U} · Contraseña: clave_incorrecta`,
    pasos: [
      ['Ingresar los datos de prueba y pulsar «Login»', 'Se muestra «Username and password do not match any user in this service» y no se accede.'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-04', titulo: 'Iniciar sesión sin usuario muestra «Username is required»', ca: 'CA-01', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Valores límite (campo vacío)', pre: 'Sesión cerrada.', datos: 'Usuario: (vacío) · Contraseña: secret_sauce',
    pasos: [['Dejar el usuario vacío, ingresar la contraseña y pulsar «Login»', 'Se muestra «Epic sadface: Username is required».']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-05', titulo: 'Iniciar sesión sin contraseña muestra «Password is required»', ca: 'CA-01', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Valores límite (campo vacío)', pre: 'Sesión cerrada.', datos: `Usuario: ${U} · Contraseña: (vacía)`,
    pasos: [['Ingresar el usuario, dejar la contraseña vacía y pulsar «Login»', 'Se muestra «Epic sadface: Password is required».']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-06', titulo: 'Abrir el catálogo por URL sin sesión redirige al inicio de sesión', ca: 'CA-01', tipo: 'Seguridad', prioridad: 'Media',
    tecnica: 'Flujo de error (acceso no autenticado)', pre: 'Sesión cerrada y cookies borradas.', datos: 'URL: https://www.saucedemo.com/inventory.html',
    pasos: [['Abrir directamente la URL de los datos de prueba', 'Se muestra el inicio de sesión con el error «You can only access \'/inventory.html\' when you are logged in.»']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-07', titulo: 'Cada producto del catálogo muestra su propia imagen', ca: 'CA-02', tipo: 'Funcional / UI', prioridad: 'Media',
    tecnica: 'Verificación de contenido', pre: 'Sesión iniciada.', datos: '—',
    pasos: [['Revisar las 6 tarjetas del catálogo', 'Cada producto muestra una imagen distinta que corresponde a su nombre (p. ej., la mochila muestra una mochila).']], auto: 'Parcial · E2E (imágenes distintas) + revisión visual',
  },
  {
    id: 'SL-TC-08', titulo: 'Los precios del catálogo coinciden con los cobrados en el resumen', ca: 'CA-02, CA-06', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Verificación cruzada de datos', pre: 'Sesión iniciada y carrito vacío.', datos: 'Productos: Sauce Labs Bike Light ($9.99) y Sauce Labs Bolt T-Shirt ($15.99)',
    pasos: [
      ['Anotar el precio que muestra el catálogo para los 2 productos', 'Bike Light: $9.99 · Bolt T-Shirt: $15.99.'],
      ['Agregar ambos productos y avanzar hasta el resumen del checkout', '«Item total» = $25.98, igual a la suma de los precios anotados.'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-09', titulo: 'Ordenar por nombre de Z a A invierte el orden alfabético', ca: 'CA-03', tipo: 'Funcional', prioridad: 'Baja',
    tecnica: 'Partición de equivalencia (opciones de orden)', pre: 'Sesión iniciada.', datos: 'Opción: «Name (Z to A)»',
    pasos: [['Elegir la opción en el selector de orden', 'El primer producto es «Test.allTheThings() T-Shirt (Red)» y el último «Sauce Labs Backpack». No aparece ningún mensaje de error.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-10', titulo: 'Ordenar por precio de mayor a menor ordena los precios de forma descendente', ca: 'CA-03', tipo: 'Funcional', prioridad: 'Baja',
    tecnica: 'Partición de equivalencia (opciones de orden)', pre: 'Sesión iniciada.', datos: 'Opción: «Price (high to low)»',
    pasos: [['Elegir la opción en el selector de orden', 'Precios: $49.99, $29.99, $15.99, $15.99, $9.99, $7.99.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-11', titulo: 'Agregar productos desde el catálogo actualiza el contador del carrito', ca: 'CA-04', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Transición de estados (0 → 1 → 2 → 3 productos)', pre: 'Sesión iniciada y carrito vacío.', datos: 'Backpack, Bike Light, Bolt T-Shirt',
    pasos: [
      ['Pulsar «Add to cart» en los 3 productos, uno por uno', 'Tras cada clic, el botón cambia a «Remove» y el contador sube: 1, 2, 3.'],
      ['Abrir el carrito', 'El carrito lista exactamente los 3 productos.'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-12', titulo: 'Quitar un producto desde el catálogo lo saca del carrito', ca: 'CA-04', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Transición de estados (3 → 2 productos)', pre: 'Carrito con Backpack, Bike Light y Bolt T-Shirt.', datos: 'Producto a quitar: Sauce Labs Backpack',
    pasos: [
      ['Pulsar «Remove» en la mochila desde el catálogo', 'El botón vuelve a «Add to cart» y el contador baja a 2.'],
      ['Abrir el carrito', 'La mochila ya no aparece.'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-13', titulo: 'Quitar un producto desde el carrito actualiza la lista y el contador', ca: 'CA-04', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Transición de estados', pre: 'Carrito con Backpack y Fleece Jacket.', datos: 'Producto a quitar: Sauce Labs Backpack',
    pasos: [['En el carrito, pulsar «Remove» en la mochila', 'Solo queda Fleece Jacket y el contador muestra 1.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-14', titulo: 'Completar los datos del cliente permite avanzar al resumen', ca: 'CA-05', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Tabla de decisión (todos los campos completos)', pre: 'Carrito con al menos 1 producto, en «Checkout: Your Information».', datos: 'Nombre: Ana · Apellido: Pérez · Código postal: 41000',
    pasos: [
      ['Escribir el nombre, el apellido y el código postal', 'Cada campo muestra exactamente lo escrito.'],
      ['Pulsar «Continue»', 'Se abre «Checkout: Overview».'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-15', titulo: 'Continuar sin nombre muestra «First Name is required»', ca: 'CA-05', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Tabla de decisión (nombre vacío)', pre: 'En «Checkout: Your Information».', datos: 'Nombre: (vacío) · Apellido: Pérez · CP: 41000',
    pasos: [['Completar solo apellido y CP y pulsar «Continue»', 'Se muestra «Error: First Name is required» y no se avanza.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-16', titulo: 'Continuar sin apellido muestra «Last Name is required»', ca: 'CA-05', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Tabla de decisión (apellido vacío)', pre: 'En «Checkout: Your Information».', datos: 'Nombre: Ana · Apellido: (vacío) · CP: 41000',
    pasos: [['Completar solo nombre y CP y pulsar «Continue»', 'Se muestra «Error: Last Name is required» y no se avanza.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-17', titulo: 'Continuar sin código postal muestra «Postal Code is required»', ca: 'CA-05', tipo: 'Funcional', prioridad: 'Media',
    tecnica: 'Tabla de decisión (CP vacío)', pre: 'En «Checkout: Your Information».', datos: 'Nombre: Ana · Apellido: Pérez · CP: (vacío)',
    pasos: [['Completar solo nombre y apellido y pulsar «Continue»', 'Se muestra «Error: Postal Code is required» y no se avanza.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-18', titulo: 'El resumen calcula correctamente subtotal, impuesto y total', ca: 'CA-06', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Valores calculados (oráculo: suma de precios × 8 %)', pre: 'Carrito con Backpack ($29.99) y Bike Light ($9.99), en «Checkout: Overview».', datos: 'Tasa observada: 8 % (ver pregunta abierta P-01)',
    pasos: [['Revisar el bloque «Price Total»', 'Item total: $39.98 · Tax: $3.20 · Total: $43.18.']], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-19', titulo: 'Finalizar la compra confirma el pedido y vacía el carrito', ca: 'CA-07', tipo: 'Funcional', prioridad: 'Alta',
    tecnica: 'Flujo principal de punta a punta', pre: 'En «Checkout: Overview» con productos en el carrito.', datos: '—',
    pasos: [
      ['Pulsar «Finish»', 'Se abre /checkout-complete.html con «Thank you for your order!».'],
      ['Revisar el ícono del carrito', 'El contador desaparece (carrito vacío).'],
    ], auto: 'Sí · E2E',
  },
  {
    id: 'SL-TC-20', titulo: 'El catálogo aparece en menos de 2 s tras iniciar sesión', ca: 'CA-08', tipo: 'No funcional (rendimiento)', prioridad: 'Media',
    tecnica: 'Medición de tiempo de respuesta', pre: 'Sesión cerrada; red estable.', datos: 'Umbral: 2 s (supuesto, ver P-02)',
    pasos: [['Iniciar sesión y medir el tiempo hasta que se ve el primer producto', 'El tiempo medido es menor de 2 s.']], auto: 'Sí · E2E con medición de tiempo',
  },
];

// Perfiles de usuario de prueba que ofrece la aplicación: cada uno simula un comportamiento distinto.
export const perfiles = ['standard_user', 'problem_user', 'error_user', 'performance_glitch_user', 'visual_user'];

/*
 * Resultados REALES de la ejecución del 10-dic-2026.
 *  - standard_user: ciclo completo (suite automatizada de qa-portfolio-playwright + script exploratorio).
 *  - resto de perfiles: ciclo exploratorio (scripts/explorar.mjs) sobre los casos que aplican.
 * P = pasa · F = falla · B = bloqueado · — = no aplica / no ejecutado en ese perfil.
 */
export const resultados = {
  'SL-TC-01': ['P', 'P', 'P', 'P', 'P'],
  'SL-TC-02': ['P', '—', '—', '—', '—'],
  'SL-TC-03': ['P', '—', '—', '—', '—'],
  'SL-TC-04': ['P', '—', '—', '—', '—'],
  'SL-TC-05': ['P', '—', '—', '—', '—'],
  'SL-TC-06': ['P', '—', '—', '—', '—'],
  'SL-TC-07': ['P', 'F', 'P', 'P', 'F'],
  'SL-TC-08': ['P', 'B', 'P', 'P', 'F'],
  'SL-TC-09': ['P', 'F', 'F', 'P', 'P'],
  'SL-TC-10': ['P', '—', '—', '—', '—'],
  'SL-TC-11': ['P', 'F', 'F', 'P', 'P'],
  'SL-TC-12': ['P', 'F', 'F', 'P', 'P'],
  'SL-TC-13': ['P', '—', '—', '—', '—'],
  'SL-TC-14': ['P', 'F', 'F', 'P', 'P'],
  'SL-TC-15': ['P', '—', '—', '—', '—'],
  'SL-TC-16': ['P', 'P', 'F', '—', '—'],
  'SL-TC-17': ['P', '—', '—', '—', '—'],
  'SL-TC-18': ['P', 'B', 'P', 'P', 'P'],
  'SL-TC-19': ['P', 'B', 'F', 'P', 'P'],
  'SL-TC-20': ['P', 'P', 'P', 'F', 'P'],
};

export const defectos = [
  {
    id: 'SL-BUG-01', titulo: 'Escribir el apellido sobrescribe el campo «Nombre» y bloquea el checkout', perfil: 'problem_user', caso: 'SL-TC-14',
    severidad: 'Crítica', prioridad: 'Alta',
    pasos: ['Iniciar sesión como problem_user y agregar un producto al carrito.', 'Abrir el carrito y pulsar «Checkout».', 'Escribir «Ana» en Nombre, «Perez» en Apellido y «41000» en Código postal.', 'Pulsar «Continue».'],
    esperado: 'Cada campo conserva lo escrito y se avanza al resumen.',
    obtenido: 'Al escribir en Apellido, cada tecla reemplaza el contenido de Nombre (queda «z») y Apellido queda vacío. Aparece «Error: Last Name is required» y no es posible comprar.',
    evidencia: 'problem_user-checkout-datos.png',
  },
  {
    id: 'SL-BUG-02', titulo: '«Finish» no completa el pedido', perfil: 'error_user', caso: 'SL-TC-19',
    severidad: 'Crítica', prioridad: 'Alta',
    pasos: ['Iniciar sesión como error_user, agregar productos y avanzar hasta «Checkout: Overview».', 'Pulsar «Finish».'],
    esperado: 'Se abre la confirmación «Thank you for your order!».',
    obtenido: 'La página permanece en /checkout-step-two.html, sin mensaje. El pedido no se completa.',
    evidencia: 'error_user-finalizar.png',
  },
  {
    id: 'SL-BUG-03', titulo: 'Los precios del catálogo no coinciden con los que se cobran', perfil: 'visual_user', caso: 'SL-TC-08',
    severidad: 'Crítica', prioridad: 'Alta',
    pasos: ['Iniciar sesión como visual_user y anotar los precios del catálogo.', 'Agregar Bike Light y Bolt T-Shirt y avanzar hasta el resumen.'],
    esperado: 'El resumen cobra los mismos precios que mostró el catálogo.',
    obtenido: 'El catálogo muestra precios distintos en cada carga (p. ej., Bike Light $54.24, Bolt T-Shirt $94.53), pero el resumen cobra $9.99 y $15.99 (total $28.06).',
    evidencia: 'visual_user-inventario.png',
  },
  {
    id: 'SL-BUG-04', titulo: 'El checkout permite continuar con el apellido vacío', perfil: 'error_user', caso: 'SL-TC-16',
    severidad: 'Alta', prioridad: 'Alta',
    pasos: ['Iniciar sesión como error_user y avanzar a «Checkout: Your Information».', 'Escribir Nombre «Ana», intentar escribir Apellido «Perez» y CP «41000».', 'Pulsar «Continue».'],
    esperado: 'El campo Apellido acepta texto; si quedara vacío, se muestra «Last Name is required».',
    obtenido: 'El campo Apellido no acepta texto y, aun vacío, la aplicación avanza al resumen sin validar.',
    evidencia: 'error_user-checkout-datos.png',
  },
  {
    id: 'SL-BUG-05', titulo: '«Add to cart» no funciona en algunos productos', perfil: 'problem_user, error_user', caso: 'SL-TC-11',
    severidad: 'Alta', prioridad: 'Alta',
    pasos: ['Iniciar sesión con el perfil indicado.', 'Pulsar «Add to cart» en Backpack, Bike Light y Bolt T-Shirt.'],
    esperado: 'El contador muestra 3 y los 3 botones cambian a «Remove».',
    obtenido: 'El contador se queda en 2: el botón de Bolt T-Shirt no responde.',
    evidencia: 'problem_user-agregar.png',
  },
  {
    id: 'SL-BUG-06', titulo: '«Remove» desde el catálogo no quita el producto', perfil: 'problem_user, error_user', caso: 'SL-TC-12',
    severidad: 'Media', prioridad: 'Media',
    pasos: ['Con Backpack en el carrito, pulsar «Remove» en su tarjeta del catálogo.', 'Abrir el carrito.'],
    esperado: 'El contador baja y la mochila desaparece del carrito.',
    obtenido: 'El contador no cambia y la mochila sigue en el carrito.',
    evidencia: 'problem_user-carrito.png',
  },
  {
    id: 'SL-BUG-07', titulo: 'El ordenamiento del catálogo no funciona', perfil: 'problem_user, error_user', caso: 'SL-TC-09',
    severidad: 'Media', prioridad: 'Media',
    pasos: ['Iniciar sesión con el perfil indicado.', 'Elegir «Name (Z to A)» en el selector de orden.'],
    esperado: 'El catálogo se ordena de Z a A.',
    obtenido: 'El orden no cambia. Con problem_user no hay aviso; con error_user aparece la alerta «Sorting is broken! This error has been reported to Backtrace.»',
    evidencia: 'problem_user-orden-za.png',
  },
  {
    id: 'SL-BUG-08', titulo: 'Todos los productos muestran la misma imagen', perfil: 'problem_user', caso: 'SL-TC-07',
    severidad: 'Media', prioridad: 'Media',
    pasos: ['Iniciar sesión como problem_user.', 'Revisar las imágenes del catálogo.'],
    esperado: 'Cada producto muestra su propia imagen.',
    obtenido: 'Los 6 productos muestran la misma foto de un perro.',
    evidencia: 'problem_user-inventario.png',
  },
  {
    id: 'SL-BUG-09', titulo: 'El inicio de sesión tarda unos 5 segundos', perfil: 'performance_glitch_user', caso: 'SL-TC-20',
    severidad: 'Media', prioridad: 'Media',
    pasos: ['Iniciar sesión como performance_glitch_user.', 'Medir el tiempo hasta que se ve el primer producto.'],
    esperado: 'Menos de 2 s.',
    obtenido: '5,1 s (con standard_user: 0,06 s en las mismas condiciones).',
    evidencia: null,
  },
  {
    id: 'SL-BUG-10', titulo: 'Ícono del carrito desalineado e imagen incorrecta en la mochila', perfil: 'visual_user', caso: 'SL-TC-07',
    severidad: 'Baja', prioridad: 'Baja',
    pasos: ['Iniciar sesión como visual_user.', 'Revisar el encabezado y la tarjeta de Sauce Labs Backpack.'],
    esperado: 'El ícono del carrito está alineado en el encabezado y la mochila muestra una mochila.',
    obtenido: 'El ícono del carrito aparece desplazado hacia abajo y la mochila muestra la foto de un perro.',
    evidencia: 'visual_user-inventario.png',
  },
];
