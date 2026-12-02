# SIMA v1.9.9 — sincronización de sugerencias, splash sin cuadrado e reintento de GPS (2 dic 2026)

Tres arreglos en una sola versión. El primero se publicó solo (commit
`4d89f434`, verificado en vivo 10:05); los otros dos se suman en un segundo
commit de la misma v1.9.9 (mismos `SIMA_VERSION` y caché `sima-v199`).

## 1. Sugerencias que sí llegan a la base (publicado 10:05, commit 4d89f434)
Las sugerencias de puntos nuevos («Don chuy», «Don juan», «Yoyo», «Don gatiko»)
se guardaban solo en localStorage del teléfono y NUNCA llegaban a Supabase:
`puntos_sugeridos` = 0 registros, `puntos_captura` = 11 (verificado en el panel
2 dic 03:34 y 03:49). En la tablet como admin no aparecía ninguna: quedaban
locales por dispositivo. Causa: `sincronizarSugerencias()` / `subirSugerencia()`
nunca validaban la sesión y tragaban TODOS los errores en silencio (el `.catch`
solo marcaba `SIMA_SUG_SIN_TABLA` y seguía). La subida de la foto al bucket
`fotos-reportes` exige sesión autenticada (política INSERT con
`auth.role() = 'authenticated'`) y la sesión de Google dura 1 h; con la sesión
vencida la subida daba 401 y la fila jamás se insertaba. El flujo de reportes
ya usaba el guardián `sesionViva()` (v1.9.8); el de sugerencias era el único
que no lo usaba.
- `sesionVivaSugerencias(cliente)` nuevo: usa `sesionViva()` si existe; si no
  (vive dentro del IIFE de Supabase y no es global), revisa la sesión
  directamente con `window.SIMA_cliente().auth.getSession()` + `refreshSession()`.
- `sincronizarSugerencias()`: antes de subir nada valida la sesión viva; si NO
  hay sesión muestra «Tu sesión venció. Entra de nuevo con Google y las
  sugerencias pendientes se enviarán solas.» y NO intenta las subidas (todo
  queda pendiente y se reintenta solo al reentrar, por `visibilitychange` /
  `online` / `updateOfflineUI`).
- `esErrorSesion(err)` nuevo: detecta errores de autenticación/sesión
  (401/403, JWT, expirado, row-level security, permission denied, 42501,
  PGRST301). En el `.catch` de cada sugerencia: error de sesión → toast de
  sesión vencida (una sola vez por corrida); otro error → toast genérico
  «No se pudo subir la sugerencia, se reintentará sola.» Nada de fallos
  silenciosos. El flag `SIMA_SIN_TABLA` se conserva como antes.
- Nota: «Don chuy» y «Don juan» ya quedaron con estado «activado» en local,
  así que el sincronizador (que solo sube pendientes) ya NO las subirá nunca:
  si se quieren en la base habría que sugerirlas de nuevo o meterlas a mano
  en `puntos_captura`. Eran pruebas. «Yoyo» y «Don gatiko» siguen pendientes
  en local: al reentrar con Google y reabrir la app con internet, deberían
  sincronizarse solas.

## 2. Splash sin cuadrado blanco (íconos transparentes)
Corrección de diagnóstico: el primer diagnóstico (baldosa blanca del `.logo`
del encabezado / anillo `:focus-visible`) era INCORRECTO y NO se aplicó: el
`.logo` del header y `:focus-visible` no se tocaron (la baldosa es el diseño
y se queda; el diff vs v1.9.8 no tiene ninguna línea con «logo»). El problema
real: al abrir/instalar la PWA, Chrome muestra el ícono sobre el fondo del
splash; `icon-192.png` e `icon-512.png` traían el fondo `#F7F8F1` OPACO
horneado (las cuatro esquinas eran RGBA 247,248,241,255), así que el ícono
se veía como un cuadrado claro alrededor del logo. En modo oscuro se notaba
más; en la tablet no se vio.
- `icon-192.png` e `icon-512.png` regenerados con FONDO TRANSPARENTE:
  flood-fill desde los bordes (tolerancia 30 en distancia RGB); los bordes
  antialiased quedan con alfa parcial y color des-mezclado del fondo, sin
  recortes duros. Esquinas de los cuatro lados con alfa 0 (verificado);
  arte de rebanadas/hojas y texto intacto (verificado en composite sobre
  verde `#175C33` y sobre negro: sin cuadrado, sin halo).
- El ícono maskable DEBE ser de fondo completo: el archivo opaco actual se
  guardó como `icon-512-maskable.png` y la entrada `"purpose":"maskable"`
  del manifest apunta ahí. Las entradas normales (192 y 512) apuntan a los
  transparentes.
- `manifest.webmanifest`: `background_color` `#F7F8F1` → `#175C33` (verde de
  marca, igual que `theme_color`), para que el splash sea verde oscuro con
  solo el logo encima.
- PENDIENTE: los 3 PNG son binarios y el push por conector (`push-files`)
  solo acepta UTF-8, así que NO van en este commit: hay que subirlos por la
  web de GitHub (tarea de navegador en la PC de Agustín), como se hizo en
  v1.9.7: `icon-192.png`, `icon-512.png`, `icon-512-maskable.png` a la raíz
  del repo. Hasta entonces el splash seguirá igual (el manifest ya apunta
  al maskable, que de momento no existe: el navegador lo ignora sin romper
  nada). El splash real solo se confirma en el teléfono tras reinstalar la
  PWA (quitar de inicio y volver a agregar).

## 3. Reintento de GPS con el motivo del fallo
Cuando la app necesitaba la ubicación y el teléfono la rechazaba (o fallaba
la lectura), no había opción de volver a intentarlo: en el flujo de reporte
solo salía un toast fugaz («No se pudo leer tu ubicación…») y el usuario se
quedaba atorado. Si el permiso fue DENEGADO, el navegador ya no vuelve a
preguntar solo: un reintento a ciegas falla al instante.
- `mensajeErrorGps(err)` nuevo (global, en el script principal): distingue
  el código de `getCurrentPosition`: 1 `PERMISSION_DENIED` → explica que el
  navegador bloqueó el permiso y cómo permitirlo de nuevo (Chrome en
  Android: candado junto a la dirección → Permisos del sitio → Ubicación →
  Permitir; o Ajustes del navegador → Configuración de sitios → Ubicación)
  y que hasta hacerlo el reintento no volverá a preguntar; 2
  `POSITION_UNAVAILABLE` / 3 `TIMEOUT` → «prende la ubicación del teléfono,
  sal a cielo abierto y vuelve a intentar»; otro → genérico.
- Flujo de reporte (`actualizarUbicacionPunto()`): en el error ya no sale
  solo el toast: el error queda fijo en `#gpsErr` con el mensaje distinguido
  Y un botón «Volver a intentar» (`#gpsRetryBtn`) que vuelve a ejecutar la
  misma lectura (se deshabilita y dice «Leyendo tu ubicación…» mientras
  reintenta). El botón queda visible hasta que la ubicación se lee bien:
  al leerla, `conGpsReal()` oculta `#gpsErr`.
- Foto del reporte: el error ya escribía en `#gpsErr`; ahora usa el mismo
  mensaje distinguido y mantiene la acción («Vuelve a tomar la foto estando
  en el punto.»).
- Formulario «Sugerir punto» (`pedirGps`): el error ya no ignora el objeto
  de error; pasa el mensaje distinguido (y el error) a los dos llamadores:
  el botón «Usar mi ubicación aquí» muestra el mensaje completo (el botón
  mismo es el reintento, no hace falta otro), y al tomar la foto se recuerda
  el botón salvo que el motivo sea el permiso denegado.
- NO cambian las reglas del sello GPS: sigue exigiendo GPS real estando en
  el punto; no hay coordenadas manuales ni atajos.

## Versionado
- Título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.9";
  novedades con entrada v1.9.9 al inicio de la lista (cubre los tres
  arreglos en una sola entrada).
- `sw.js`: encabezado v1.9.9, `CACHE = "sima-v199"` (sin cambios desde el
  primer commit de la v1.9.9; no se vuelve a subir).
- Archivos: solo `index.html` + `manifest.webmanifest` (+ notas); los PNG
  van por la web (ver §2).

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- `mensajeErrorGps` probada en Node con errores simulados: código 1 →
  guía de permiso; 2 y 3 → prender ubicación + cielo abierto + reintento;
  0 / sin código / null / undefined → genérico. 7/7 correctos.
- Cadenas presentes: `sesionVivaSugerencias` ×3, `esErrorSesion` ×1,
  `mensajeErrorGps` ×5, `gpsRetryBtn` ×2 (solo en el código del error),
  «Tu sesión venció…» ×1, «No se pudo subir la sugerencia…» ×1,
  «Volver a intentar» ×1 (en el código), «1.9.9» ×7; «1.9.8» restante ×4
  solo en comentarios históricos + ítem viejo de novedades.
- Diff vs v1.9.8: 101 líneas en index.html (sincronización + GPS), 0 líneas
  con «logo» (el header no se tocó); manifest: solo `background_color` y
  la ruta maskable. sima198-publicar intacto.
- Íconos: esquinas alfa 0 en 192 y 512; maskable opaco (alfa 255 en las
  cuatro esquinas); manifest JSON válido, `background_color` = `theme_color`
  = `#175C33`, maskable → `./icon-512-maskable.png`.
- Headless (chrome-headless-shell, 430×932, loginGate oculto): la app carga
  sin errores JS (`uncaught: 0`); `SIMA_VERSION="1.9.9"`; en reposo #gpsErr
  existe pero vacío y oculto, y NO hay botón `#gpsRetryBtn` renderizado
  (solo existe en el código del error); el encabezado en modo oscuro se ve
  igual que en v1.9.8. El GPS real no se puede probar en headless (ver §3).
- md5: index.html `ec2466642a5d666dcbcb224d1875fde4`, sw.js
  `012022c5781761af784e9e9145b4ee3e` (igual que el primer commit),
  manifest.webmanifest `8c37e7e4db957197a2660018d1666fde`,
  icon-192.png `faf4dc98bdfe668db572944eea2ad90e`,
  icon-512.png `e09e5331b92271ac0a6b33625e50490a`,
  icon-512-maskable.png `0643f65b5a4da2bd34fae0c4074604f7`.

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Commit 1 (ya en vivo): `4d89f434` — solo sincronización (index.html, sw.js,
  BUILD-NOTES-v1.9.9.md).
- Commit 2 (este): `index.html`, `BUILD-NOTES-v1.9.9.md`,
  `manifest.webmanifest` (commit «SIMA v1.9.9 — reintento de GPS con motivo
  + íconos transparentes (splash)»). Vía conector GitHub: `github push-files`
  con manifiesto NUL fuera del source-dir; sync registrado en
  `~/workspace/work/sima199-publicar.muse-github-snapshot-sync.json` (se
  conserva la entrada del commit 1). Base de sincronía: commit 4d89f434.
- Después: verificar en vivo que https://agaher971217.github.io/sima-infocitricos/
  sirva `SIMA_VERSION="1.9.9"` con `mensajeErrorGps` y el manifest con
  `background_color` `#175C33`; y subir los 3 PNG por la web (ver §2).
- Avisar a Agustín: cerrar la PWA por completo, reabrirla con internet (se
  actualiza sola) y entrar con Google; las sugerencias pendientes
  («Yoyo», «Don gatiko») se enviarán solas. Para el splash nuevo:
  quitar la PWA de inicio y volver a agregarla tras subir los PNG.
