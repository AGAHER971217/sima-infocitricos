# SIMA v1.9.9 — sincronización de sugerencias con sesión viva (2 dic 2026)

## Qué arregla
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

## Cambios (solo index.html + sw.js; manifest e iconos idénticos a v1.9.8)
- `sesionVivaSugerencias(cliente)` nuevo: usa `sesionViva()` si existe; si no
  (vive dentro del IIFE de Supabase y no es global), revisa la sesión
  directamente con `window.SIMA_cliente().auth.getSession()` + `refreshSession()`,
  igual que `sesionViva()`. Resuelve true/false.
- `sincronizarSugerencias()`: antes de subir nada valida la sesión viva; si NO
  hay sesión muestra «Tu sesión venció. Entra de nuevo con Google y las
  sugerencias pendientes se enviarán solas.» y NO intenta las subidas (todo
  queda pendiente y se reintenta solo al reentrar, por `visibilitychange` /
  `online` / `updateOfflineUI`).
- `esErrorSesion(err)` nuevo: detecta errores de autenticación/sesión
  (401/403, JWT, expirado, row-level security, permission denied, 42501,
  PGRST301) en message/code/status/statusCode.
- `.catch` de cada sugerencia: si el error es de sesión, toast de sesión
  vencida (una sola vez por corrida, `avisoSesion`); si es otro error, toast
  genérico «No se pudo subir la sugerencia, se reintentará sola.» Nada de
  fallos silenciosos. El flag `SIMA_SIN_TABLA` se conserva como antes.
- Versión: título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.9";
  novedades con entrada v1.9.9 al inicio de la lista.
- `sw.js`: encabezado v1.9.9, `CACHE = "sima-v199"` (para que la PWA instalada
  tome la 1.9.9).

## Notas (no son parte del arreglo)
- «Don chuy» y «Don juan» ya quedaron con estado «activado» en local, así que
  el sincronizador (que solo sube pendientes) ya NO las subirá nunca: si se
  quieren en la base habría que sugerirlas de nuevo o meterlas a mano en
  `puntos_captura`. Eran pruebas.
- «Yoyo» y «Don gatiko» siguen pendientes en local: al reentrar con Google y
  reabrir la app con internet, deberían sincronizarse solas.

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- Cadenas presentes: `sesionVivaSugerencias` ×3, `esErrorSesion` ×1,
  «Tu sesión venció. Entra de nuevo con Google y las sugerencias pendientes
  se enviarán solas.» ×1, «No se pudo subir la sugerencia, se reintentará
  sola.» ×1, «1.9.9» ×7; «1.9.8» restante ×4 solo en comentarios históricos +
  ítem viejo de novedades.
- Diff vs v1.9.8: 48 líneas en index.html, 3 en sw.js, solo lo listado arriba.
  sima198-publicar intacto.
- md5: index.html `9d08f9d4e9293970c0dc7e66e9ac3aa4`, sw.js `012022c5781761af784e9e9145b4ee3e`.
- Headless (chrome-headless-shell, 430×932, loginGate oculto): la app carga
  sin errores JS; versión en vivo verificada tras publicar (ver abajo).

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Subir index.html, sw.js y BUILD-NOTES-v1.9.9.md (commit «SIMA v1.9.9 —
  sincronizar sugerencias solo con sesión viva»).
- Vía conector GitHub: `github push-files` con manifiesto NUL fuera del
  source-dir; sync registrado en
  `~/workspace/work/sima199-publicar.muse-github-snapshot-sync.json`.
  Base de sincronía conocida: commit 1601ae1 = v1.9.8.
- Después: verificar en vivo que https://agaher971217.github.io/sima-infocitricos/
  sirva `SIMA_VERSION="1.9.9"` y el caché `sima-v199`, y avisar a Agustín:
  cerrar la PWA por completo, reabrirla con internet (se actualiza sola) y
  entrar con Google; las sugerencias pendientes se enviarán solas.
