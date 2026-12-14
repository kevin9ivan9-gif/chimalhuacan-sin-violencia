# Progreso — Chimalhuacán sin violencia (Centinela Digital)

Última actualización: 10/11/2026

## Hecho

| Parte | Commit |
|---|---|
| Flask como API JSON, token, CORS, `.env` | `9a8b382` |
| Portada, iniciar sesión y registro conectados a la API | `3e2194b` |
| Detecte y Evalúe | `c3f9224`, `867eaea` |
| Oriente y Canalice | `19f26a6` |
| Dé seguimiento, rol de personal, bitácora y avisos | `8cbe0c6` |
| Cambio de contraseña / sesión web en sessionStorage | `6c9bafd`, `473bc3c` |
| Indicadores con mosaico por colonia y privacidad | `699d08d` |
| Migración a MySQL (XAMPP) | `8bd70e5` |
| Limpieza de rutas HTML viejas y plantilla de Expo | `be36b3e` |
| Colonias oficiales de SEPOMEX con buscador | `0a43ea2` |
| Mapa por colonia: se queda como mosaico (no hay límites oficiales) | `1fd2aa7` |
| Estadísticas oficiales del SESNSP (municipio, con fuente y fecha) | `6401ac1` |
| Primer rediseño visual (sistema de diseño compartido) | `71f8b17`, `95ddcc1`, `ec740c5` |
| Instituciones con fuente, fecha y estado + pantalla «Fuentes y avisos» | (este commit) |

## Instituciones (10/11/2026)

- `backend/instituciones.py`: cada registro tiene `nombre, telefono, direccion, horario, correo,
  fuente_url, fecha_consulta, estado` ("sitio oficial" o "por verificar").
- Canalizables (claves sin cambio): escuela, dif, mujer, seguridad (C4), trabajo_social, proteccion_civil.
- Otros contactos (solo se muestran): Procuraduría de Protección de NNA, Atención Ciudadana,
  Ministerio Público y Centro de Justicia para las Mujeres.
- Líneas: 911, 089, Línea de la Vida, Línea Sin Violencia, Línea de las Mujeres.
- Nueva ruta pública `GET /api/fuentes` y pantalla `/fuentes` (enlace en la portada y en el pie del proceso).
- Las reglas de `sugerir_institucion` no cambiaron.

### Falta para pasar a "sitio oficial"
- Protección Civil / Bomberos / Ambulancias: falta la URL del boletín municipal de mayo de 2026
  (no estaba en el proyecto). Ponerla en `URL_BOLETIN_PROTECCION_CIVIL`.
- Líneas 911, 089, Línea de la Vida, Línea Sin Violencia y 079: el proyecto no tenía su fuente registrada.

## Rediseño final (rama rediseno-final, sin mezclar con master)

Sistema de diseño de la portada en todas las pantallas: Plus Jakarta Sans, acento violeta, degradado
#5B3DF5 a #C2337F (texto blanco con contraste AA), tarjetas de 20px, botones redondeados, modo claro y oscuro.

- [x] Corrección de capas encimadas (en master, 60c696e): el CSS de cada pantalla pasa por alcance.ts.
- [x] Estilo base y marco del proceso (barra superior, banda con 911/089 y pasos, pie).
- [x] Iniciar sesión y registro (marco-acceso).
- [x] Detecte
- [x] Evalúe
- [x] Oriente
- [x] Canalice
- [x] Dé seguimiento
- [x] Panel de personal
- [x] Indicadores
- [x] Cambiar contraseña
- [x] Fuentes y avisos
- [x] Colores del mapa de calor (en master, dcbcf78): alcance() ahora convierte :root en la raíz.

Probado en el navegador: computadora y celular (375 px), modo claro y oscuro, sin desplazamiento
lateral. Fuentes abierta desde la portada, desde Líneas de ayuda, desde el pie del proceso y recargando.
Inicio y cierre de sesión. El formulario de Canalice se vio sin guardar nada (no se crearon casos).

## Rediseño natural (rama rediseno-natural, a partir de rediseno-final)

Toda la app usa el diseño de la página de inicio en modo oscuro cálido (21/11/2026):
fondo café casi negro con textura, títulos Fraunces en crema, texto Figtree en crema tenue, etiquetas coral
en mayúsculas, verde agua (#86BDB4) para acciones y coral (#E59C7E) para alertas y el 911. Todo pasa AA.

- Tema único en estilo-base.tsx (:root). Los nombres del tema anterior apuntan al nuevo.
- barra-superior.tsx: franja de emergencia (911 / 089) y barra con el logo, fijas en TODAS las pantallas.
- ilustraciones.tsx: dibujos de línea fina compartidos (camino, puerta, libreta, brújula, puente,
  sendero, gráfica, llave, portapapeles) e iconos de los niveles del violentómetro.
- Formularios propios: campos oscuros, foco verde agua, flecha de select, casillas y opciones dibujadas.
- Evalúe: violentómetro vertical interactivo (3 franjas, marcador animado, explicación de cada conducta
  al pasar el cursor, tocar o usar el teclado, y botones según el nivel). La lógica de Evalúe no cambió.
- Probado en 360 px, 768 px, 1024 px y 1280 px; sin desplazamiento lateral ni errores en consola.

## Reportes por estatus (23/11/2026)

- Respaldo previo: backend/respaldos/chimalhuacan-respaldo-20261123-183412.sql
- conexion_bd.py: conexión segura documentada (datos del .env, usuario con permisos mínimos,
  consultas parametrizadas, ErrorBaseDatos con mensaje general, cierre y rollback).
- consultas_reportes.py: validar estatus, SELECT por estatus y conteo por estatus.
- GET /api/personal/casos?estado=Recibido (solo personal, con token); estatus inválido -> 400.
- Panel de personal: tabla dinámica (folio, fecha, colonia, nivel, estatus), filtro y contador.
- pruebas_reportes.py: 12 de 12 pruebas pasan (5 estatus contra MySQL, inválido, inyección,
  sin token, usuario común, MySQL apagado simulado).
- Casos de prueba ficticios: folios 10 a 15. Borrarlos antes de presentar con limpiar_casos.py
  (hace respaldo).

## GitHub y despliegue del back-end (28/11/2026)

- GitHub: repositorio privado kevin9ivan9-gif/chimalhuacan-sin-violencia, solo con la rama main
  (la antigua practica-9). master, rediseno-final, rediseno-natural y respaldo-antes-de-reescribir
  quedan solo en la computadora. README.md con instalación, configuración y rutas de la API.
- Contraseña inicial de admin: ya no está en el código; se lee de ADMIN_PASSWORD_INICIAL (.env).
- Rama despliegue (mezclada a main): gunicorn y certifi, Python 3.13, conexión con SSL (DB_SSL=1),
  CORS con CORS_ORIGENES, puerto de PORT y preparar_bd.py (tablas, colonias y admin, sin datos de prueba).
- Base en la nube: TiDB Cloud Starter (compatible con MySQL), región Oregon (us-west-2), límite de
  gasto en 0, base chimalhuacan y usuario propio chimalhuacan_app con permisos mínimos.
- API en Render (plan free, Oregon): https://chimalhuacan-api.onrender.com, desde main con
  "cd backend". Las variables secretas están solo en Render (SECRET_KEY generada por Render).
- Pruebas en Render: GET / y /api/fuentes 200; registro 201; inicio de sesión correcto 200 e
  incorrecto 401; /api/yo sin token 401; usuario común en indicadores 403; 129 colonias activas
  (igual que XAMPP). Queda el usuario común prueba_despliegue, sin casos.
- Plan free: se duerme a los 15 min sin visitas y tarda en despertar (en la prueba, 23 s; Render
  dice hasta un minuto). Abrir la API antes de presentar.

## Funciones solo para personal (10/12/2026, rama funciones-personal, sin mezclar con main)

- Respaldo previo: backend/respaldos/chimalhuacan-respaldo-20261210-223349.sql
- Protección en el backend: todas las rutas nuevas usan @token_requerido + @personal_requerido
  (los decoradores de main), así que una cuenta común recibe 403 aunque escriba la dirección. Los
  botones del menú solo se esconden para que no se vean.
- 1. Al iniciar sesión, el personal entra directo al Panel de personal (los demás a Detecte).
  /api/iniciar-sesion también devuelve el rol. Con sesión abierta, la portada y el registro mandan
  al personal al Panel.
- 2. Gestión de usuarios: pantalla nueva /usuarios (menú «Usuarios»). Lista de cuentas (usuario, rol,
  fecha de creación y casos), búsqueda por nombre y cambio de rol comun <-> personal con
  confirmación. Nadie puede quitarse su propio rol ni quitárselo al último personal (con
  SELECT ... FOR UPDATE). Rutas: GET /api/personal/usuarios?buscar= y
  POST /api/personal/usuarios/<id>/rol.
- 3. Notas internas en cada caso del Panel, con autor y fecha. Tabla nueva notas_casos en
  base_de_datos.sql (CREATE TABLE IF NOT EXISTS: preparar_bd.py la crea en TiDB sin tocar datos).
  No se editan ni se borran. Dé seguimiento no las consulta. POST /api/personal/casos/<folio>/notas.
  limpiar_casos.py también borra las notas de los casos que elimina.
- 4. Botón «Descargar CSV» en el Panel: GET /api/personal/casos.csv?estado=, con las mismas columnas
  que la tabla (folio, fecha, colonia, nivel y estatus) y el mismo filtro. Sin usuarios ni notas.
- 5. Bitácora general en el Panel: GET /api/personal/bitacora?limite= (50 por omisión, máx. 200).
  Muestra folio, quién, cuándo y de qué estatus a cuál; se puede ver solo lo hecho por el personal.
- Pruebas (Flask + XAMPP, usuarios ficticios prueba_fp_*): 61 de 61 pasan. Con comun las 6 rutas
  nuevas (más Panel e Indicadores) dan 403 y sin sesión 401; con personal todo funciona; la regla
  del último personal se probó con el cliente de pruebas de Flask simulando que solo queda uno.
  En el navegador: el menú de comun no muestra Panel, Indicadores ni Usuarios; comun en /usuarios
  ve el aviso 403; personal entra al Panel desde el formulario. Los usuarios, casos y notas de
  prueba se borraron.
- Al subir a main: Render crea la tabla notas_casos al arrancar. Si se borran casos en TiDB a mano
  (por ejemplo los de prueba_capturas), hay que borrar también sus renglones de notas_casos antes
  de borrar el caso.

## Rediseño visual (11/12/2026, rama funciones-personal, sin mezclar con main)

- Mismos colores (#1D1915, #86BDB4, #E59C7E) y letras (Fraunces y Figtree). Lo nuevo son brillos
  y sombras hechos con esos mismos colores, transparentes. Sin imágenes: todo es CSS y SVG en el
  código, así que la página no pesa más.
- Base (estilo-base, marco-proceso, barra-superior): tarjetas con sombra suave, botones que se
  levantan, barra superior translúcida, paso actual con línea verde agua a coral, brillo detrás
  del título.
- Animaciones suaves: camino punteado que avanza, sol que respira, ilustración que flota y secciones
  que aparecen al desplazarse (CSS, sin JavaScript). Con «reducir movimiento» todo queda quieto y
  visible.
- Ilustraciones nuevas en ilustraciones.tsx: Amanecer (portada), IconoPaso (6 iconos) y Brote
  (estado vacío «Aún no tienes casos»).
- Portada nueva: chip, título con subrayado coral, escena con globos flotantes, resumen de 3 datos,
  pasos y «Lo que cuidamos» en tarjetas, líneas de ayuda en tarjetas (911 en coral) y banda final
  con borde en degradado.
- Iniciar sesión y registro: brillos, garantías en tarjetas y formulario con borde en degradado.
- Usuarios en celular: cada cuenta es una tarjeta.
- Sin cambios en reglas, backend, textos de 911/089 ni en el aviso de proyecto escolar.
- Capturas en entregables/capturas_rediseno/: antes/ y despues/ (14 pantallas en 1280 y 375 px,
  tomadas con Edge sin ventana) y comparaciones/ (antes y después lado a lado). Las cuentas
  ficticias usadas se borraron.

## Recuperar contraseña con código del personal (11/12/2026, rama funciones-personal)

- Las cuentas no tienen correo: alguien del personal genera un código en Gestión de usuarios y lo
  entrega en persona. Se descartó el código al registrarse (Kevin decidió no hacerlo).
- Tabla nueva codigos_recuperacion (CREATE TABLE IF NOT EXISTS en base_de_datos.sql; preparar_bd.py
  la crea en TiDB sin tocar datos): hash del código, quién lo generó, cuándo, caducidad, uso,
  anulación e intentos. Los renglones quedan como registro.
- POST /api/personal/usuarios/<id>/codigo (solo personal, 403 a comun): código de 8 caracteres
  (sin 0/O ni 1/I/L), dura 30 minutos, anula los anteriores, se muestra una sola vez. No se puede
  generar para la cuenta propia (para eso está «Contraseña»).
- POST /api/recuperar (pública): sirve una vez, se anula tras 5 intentos fallidos guardados en la
  base, mensaje de error general (no dice si el usuario existe) y cierra las sesiones abiertas.
- Pantallas: enlace «¿Olvidaste tu contraseña?» en Iniciar sesión, pantalla /recuperar con «Pide a
  tu escuela (personal del sistema) un código de recuperación», y en Usuarios el botón «Generar
  código de recuperación», la caja del código con el aviso de entregarlo solo en persona y el
  estado del último código.
- Pruebas: 29 de 29 en la API (permisos, hash, registro, caducidad, un solo uso, código anulado,
  5 intentos, mensaje general, sesiones cerradas) y el recorrido completo en el navegador. Las
  cuentas ficticias y sus códigos se borraron.
- Para borrar una cuenta a mano (phpMyAdmin o TiDB) ahora hay que borrar antes sus renglones de
  codigos_recuperacion: DELETE FROM codigos_recuperacion WHERE usuario_id = <id>.

## Palabra secreta de recuperación (11/12/2026, rama funciones-personal)

- Cambio de idea: la persona se recupera sola con una palabra secreta. El código del personal
  (sección anterior) se queda solo como respaldo para cuentas sin palabra secreta o que la olvidaron
  (lo decidió Kevin), y hay un solo mensaje de error general.
- Columnas nuevas en usuarios (ALTER TABLE ... ADD COLUMN IF NOT EXISTS, XAMPP y TiDB sin borrar
  datos): palabra_hash, recuperar_fallidos, recuperar_bloqueo. Las cuentas anteriores quedan sin
  palabra (NULL).
- Registro: la palabra secreta es obligatoria, mínimo 6 caracteres, distinta del usuario y de la
  contraseña, guardada con hash scrypt. No distingue mayúsculas ni espacios de más. Texto: «Elige
  algo que solo tú sepas; no uses tu fecha de nacimiento ni tu nombre».
- Cambiar contraseña: segundo formulario para crear o cambiar la palabra (pide la contraseña actual);
  avisa si la cuenta aún no tiene. POST /api/cambiar-palabra; /api/yo dice tiene_palabra.
- /recuperar: usuario + palabra secreta + contraseña nueva dos veces; cierra las sesiones abiertas.
  5 intentos fallidos guardados en la base bloquean la recuperación de esa cuenta 15 minutos (no
  bloquean el inicio de sesión normal). Mismo mensaje para palabra mala, usuario inexistente, cuenta
  sin palabra o bloqueada; dice que pidan ayuda al personal. «Tengo un código del personal» cambia al
  código de respaldo.
- Pruebas: 36 de 36 (palabra secreta) y 29 de 29 (código de respaldo) en la API, y el recorrido en
  el navegador (registro, Cambiar contraseña, recuperar, cuenta anterior sin palabra, modo código).
  Las cuentas ficticias se borraron.

## Indicadores como tablero (11/12/2026, rama funciones-personal)

- /api/indicadores (solo personal, 403 a comun) acepta ?periodo=mes|6m|anio|todo (meses de
  calendario que terminan en el mes actual). Devuelve tarjetas (total, este mes, abiertos,
  concluidos, Alerta, cuentas), serie de los últimos 12 meses, niveles, estatus, colonias y lugares,
  más SESNSP y la nota del mapa.
- Privacidad: «menos de 5» y la segunda cifra oculta en cada grupo. Las cifras que aparecen dos veces
  salen del mismo grupo (Alerta = dona de niveles, Concluidos = dona de estatus, este mes = último
  punto de la gráfica). Si el total de un periodo dejaría despejar un mes oculto, se oculta otro mes.
  Límite conocido (lo aceptó Kevin, con aviso en la pantalla): comparar dos periodos puede dejar ver
  diferencias pequeñas.
- Decisión de Kevin: los «últimos cambios de estatus» no se listan en el tablero (serían casos
  sueltos); hay un botón a la bitácora general del Panel.
- Pantalla: filtro de periodo, 6 tarjetas, área por mes (franja del periodo, cruz y globo con mouse o
  flechas, vista de tabla), dona por nivel o estatus, barras de colonias y lugares. SVG propio, sin
  librerías. Lo oculto se dibuja rayado y sin tamaño. Colores de gráficas revisados con el validador
  (estatus: #9887ef, #d28e05, #2a9d8f, #e0663a, #3f9c4c; niveles: escala coral #7d6655 a #f8a37a).
- Arreglo: en celular las pantallas del proceso se movían 40 px de lado (la barra de pasos usaba
  scrollIntoView y el brillo del rediseño sobresalía). Ahora solo se desplaza la barra de pasos.
- Pruebas: 19 de 19 (permisos, periodos, cifras reales y 500 conjuntos de datos al azar en los 4
  periodos sin ninguna cifra de 1 a 4 visible ni una sola oculta). Con 46 casos ficticios, ya
  borrados. Capturas en entregables/capturas_indicadores/.

## Violentómetro como termómetro en Detecte (13/12/2026, rama funciones-personal)

- Solo visual: no cambian las conductas v01–v19, sus niveles ni las reglas de Evalúe (Flask calcula).
- termometro.tsx: tubo vertical con bulbo abajo y cuatro tramos (Bajo, Medio, Alto, Alerta). Escala
  propia #3fa58f, #ead061, #e3843a, #cf3f5c, revisada con el validador (vecinos distinguibles
  también con daltonismo; cada tramo lleva su nombre y posición). Se llena de abajo hacia arriba
  hasta el nivel más alto marcado; el bulbo toma su color; texto por nivel sin asustar (911 solo en
  Alerta). Conductas al lado de cada tramo con su explicación al pasar el mouse, tocar o enfocar.
- conductas.ts: nombre corto y explicación de v01 a v19 (mismos textos que Evalúe; v19 nuevo).
- Celular: barra horizontal compacta fija arriba (159 px) y la explicación aparece bajo la conducta
  tocada en el formulario. «Reducir movimiento» quita la animación. Teclado y lector de pantalla.
- No se agregaron conductas de violencia digital: Kevin pidió preguntar antes.
- Capturas en entregables/capturas_termometro/ (vacío, Medio y Alerta en 1280 y 375 px). Cuentas
  ficticias borradas. Se cerraron 28 procesos de Edge sin ventana que habían dejado capturas
  anteriores; el script ahora los cierra todos.

## Subida a main y despliegue (13/12/2026)

- Se mezcló la rama funciones-personal a main (avance rápido, sin conflictos) y se subió a GitHub;
  Render y Netlify despliegan solos desde main.
- Antes de subir: sin cambios sin commit; ningún .env, respaldo ni archivo de entregables/ en el
  diff; 145 de 145 pruebas de la API (61 funciones del personal, 29 código de recuperación, 36
  palabra secreta, 19 tablero de Indicadores) y TypeScript sin errores. pruebas_reportes.py se
  actualizó (manda la palabra secreta) pero no se corrió porque inicia sesión con admin.
- Base de datos: preparar_bd.py ejecuta base_de_datos.sql, que solo agrega (CREATE TABLE IF NOT
  EXISTS para notas_casos y codigos_recuperacion; ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS
  para palabra_hash, recuperar_fallidos y recuperar_bloqueo). No hay DROP, DELETE ni TRUNCATE. Se
  corrió dos veces seguidas en XAMPP sin cambiar ningún conteo.

## Nombre de usuario fijo (13/12/2026, rama usuario-fijo, sin mezclar con main)

- Revisión: el nombre de usuario ya no se podía cambiar en ningún lado. Ningún UPDATE del backend
  toca la columna usuario (solo password_hash, palabra_hash, rol y los contadores de recuperación),
  no hay rutas PUT/PATCH para editar cuentas, y las únicas pantallas con campo de usuario son
  Registro (crear), Iniciar sesión y Recuperar (solo identifican la cuenta).
- Cambiar contraseña muestra «Tu nombre de usuario» como texto, con la nota «El nombre de usuario no
  se puede cambiar».
- Registro avisa: «Elige bien tu nombre de usuario; después no se podrá cambiar».
- backend/pruebas_usuario_fijo.py: 20 de 20 (revisión del código y, contra la API local, un nombre
  nuevo mandado a mano en todas las rutas que cambian algo de una cuenta). Cuentas ficticias borradas.
- Límite: alguien con acceso directo a la base (phpMyAdmin o TiDB) sí podría editar el nombre; no
  conviene, porque los casos guardan el nombre de usuario sin llave foránea y quedarían sueltos.
- Después, a pedido de Kevin: se quitó el texto de ayuda debajo de la palabra secreta en Registro y el
  párrafo bajo el título de Recuperar (el texto bajo el título de las pantallas de acceso es opcional).
- Subida a main (13/12/2026): Kevin lo probó en localhost. Antes de subir: sin cambios sin commit,
  sin .env, respaldos ni entregables en el diff, sin cambios en la base de datos, 165 de 165 pruebas
  (20 usuario fijo, 61 funciones del personal, 29 código, 36 palabra secreta, 19 Indicadores) y
  TypeScript sin errores. Solo se mezcló usuario-fijo; las ramas viejas (control-rutas,
  depuracion-rutas, netlify, master, respaldo-antes-de-reescribir) siguen sin mezclar a propósito.

## Pendiente

1. Cambiar la contraseña de admin en la nube (desde /cuenta) y crearle su palabra secreta.
2. Capturas del Panel de personal con admin (Prácticas 12 y 13) y después borrar prueba_capturas en
   TiDB. Ojo: antes de borrar una cuenta o un caso hay que borrar sus renglones de notas_casos y de
   codigos_recuperacion, si tiene.
3. Limpiar los casos de prueba de XAMPP (folios 9 a 16) con limpiar_casos.py.
4. Invitar a la maestra y al equipo como colaboradores en GitHub.
5. Decidir qué hacer con las ramas locales sin mezclar: netlify, depuracion-rutas y control-rutas.
6. Reportes: nombre del docente, conclusiones, y actualizar lo que cambió en esta subida (el
   personal entra al Panel, Indicadores como tablero, recuperación de contraseña).
7. Completar las matrices de validación.
8. Contraseña de root en XAMPP.
9. Límite de intentos al iniciar sesión (recomendado), botón de salida rápida y aviso cuando Render
   está despertando.
10. Borrar backend/chimalhuacan.db (SQLite viejo) y probar en un celular real con Expo Go.
