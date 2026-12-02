# SIMA v1.9.10 — panel de perfiles reales + cambio de rol (2 dic 2026)

El panel «Administrar perfiles» ya no es demo: muestra los usuarios reales
de `public.usuarios` y el administrador cambia roles desde el teléfono, sin
entrar a Supabase. Requisito de Agustín (2 dic 2026): cualquiera que se
registra queda solo como lector; verificadora solo Nayeli; administrador
solo él. La base ya estaba lista antes de esta versión (SQL aplicado 2 dic
09:54, sin errores): trigger `handle_new_user` ahora lee también
`full_name` de Google, backfill de 4 a 6 filas, nombres Carlos Garcia y
Angélica Hernández Salazar corregidos, y función
`public.cambiar_rol_usuario(p_id_usuario uuid, p_rol text)` creada
(SECURITY DEFINER, solo admin, grant a authenticated).

## Cambios (solo index.html + sw.js)
- `renderAdminProfiles()` reescrita: lee
  `cliente.from("usuarios").select("id_usuario,nombre,rol,puntos_sima").order("nombre")`
  con `window.SIMA_cliente()`. Se mantiene el diseño: chips de filtro
  (Todos/Administrador/Verificador/Reportero/Lector) con conteos, stat-grid
  de 4 roles, filas con iniciales, nombre, píldora de rol, detalle
  «N Puntos SIMA · id ab12cd34» (los 8 primeros caracteres del id distinguen
  a los dos «Agustin garcia») y el picker para cambiar el rol.
- Cambio de rol (manejador `data-user-role-btn`): ya no muta la lista local;
  llama `cliente.rpc("cambiar_rol_usuario",{p_id_usuario,p_rol})` con el rol
  en minúsculas. Éxito → toast «Rol actualizado» y se vuelve a leer la
  lista. Error → toast con el mensaje y no cambia nada local. Guardia: no
  se puede cambiar el propio rol («No puedes cambiar tu propio rol.»).
- Estados: «Cargando perfiles…» mientras carga; en modo demo (sin sesión
  real) avisa «La lista de usuarios solo se ve con sesión real. Entra con
  Google para administrar perfiles.»; si la carga falla, mensaje llano con
  botón «Volver a intentar». Nunca se vuelve a la lista demo ADMIN_USERS.
- `go("admin-perfiles")` vuelve a leer la lista al abrir el panel, para que
  siempre esté al día.
- Nota de la sección: «Lista real de la base de datos. Solo el Administrador
  cambia los roles; los cambios se guardan en la base.»
- Sin tocar: el arreglo `ADMIN_USERS` y sus otros usos (conteo de perfiles
  en Exportar, `perfiles` en buildJSON) se dejaron intactos, igual que
  login, reportes, GPS, sincronización, splash, header `.logo` y
  `:focus-visible`.
- Novedades: entrada «Administrar perfiles reales (v1.9.10)» al inicio.

## Versionado
- Título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.10";
  `sw.js`: encabezado v1.9.10, `CACHE = "sima-v1910"`.
  `manifest.webmanifest` sin cambios (sin campo de versión).
- Archivos: solo `index.html` + `sw.js` (+ notas).

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- Prueba de lógica en Node con clientes falsos (`/tmp/v1910check/test_v1910.js`,
  extrae el código nuevo de index.html): 33/33.
  Sin cliente → «Cargando perfiles…» sin fetch; modo demo → aviso de sesión
  real y 0 usuarios demo; modo real → 6 filas, chips Todos 6 / Admin 1 /
  Verificador 1 / Reportero 0 / Lector 4, los dos «Agustin garcia» con id
  a09615c6 y 50f133c2; filtro Lector → 4; cambio Carlos → reportero: RPC
  con función y args exactos, toast «Rol actualizado», relectura, chips
  Reportero 1 / Lector 3; guardia de rol propio: RPC no llamado, toast de
  guardia, admin intacto; error del RPC: toast con el mensaje, rol sin
  cambios; error de carga → mensaje + botón de reintento que recarga los 6.
- Headless (chrome-headless-shell, 430×932, loginGate oculto, pantalla
  admin-perfiles forzada): 0 errores JS (`VER:1.9.10|ERRORES:0`), título
  v1.9.10, `#profList` con el aviso de sesión real y 0 filas de usuario,
  nota real presente, nota demo ausente. Captura en
  `/tmp/v1910hl/panel-admin-perfiles.png`.
- Diff vs v1.9.9: 124 líneas, solo en título, nota de sección, `go()`,
  novedades, `renderAdminProfiles`, manejador de reintento, manejador del
  picker, `SIMA_SUPABASE.version` y `SIMA_VERSION`; sw.js 3 líneas. Cero
  líneas con «logo» fuera de la entrada de novedades (el header no se tocó).
- md5: index.html `b55c0cbddfec1eaa939134955f96997b`, sw.js
  `2371a98fd0ccfc487b4188bc49297d16`, manifest.webmanifest
  `8c37e7e4db957197a2660018d1666fde` (igual que v1.9.9).

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Commit: `index.html`, `sw.js`, `BUILD-NOTES-v1.9.10.md`
  («SIMA v1.9.10 — panel de perfiles reales + cambio de rol»).
  Vía conector GitHub: `github push-files` con manifiesto NUL fuera del
  source-dir; sync en
  `~/workspace/work/sima1910-publicar.muse-github-snapshot-sync.json`.
- Después: verificar en vivo que
  https://agaher971217.github.io/sima-infocitricos/ sirva
  `SIMA_VERSION="1.9.10"` y sw.js con `sima-v1910`.
- Avisar a Agustín: cerrar la PWA por completo, reabrirla con internet (se
  actualiza sola) y entrar con Google; abrir Administrar perfiles con 6
  toques al logotipo; verificar los 6 usuarios reales y probar cambiando a
  Carlos Garcia a reportero.
