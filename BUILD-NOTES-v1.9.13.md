# SIMA v1.9.13 — activación de puntos sugeridos sin sincronizar (4 dic 2026)

A petición de Agustín (3 dic 2026, 19:47): la aprobación de un punto
sugerido quedaba solo en el teléfono que la hacía y el aviso decía
«Punto activado», aunque el punto no llegaba a la base y no aparecía
en ningún otro dispositivo. Pasó 3 veces: «Don chuy» y «Don juan»
(2 dic) y «Home» (3 dic; verificado: `puntos_captura` sigue en 11
filas, sin «Home»).

## Causa (confirmada en el código v1.9.12)
En `activarSugerencia`, la app primero hacía la activación LOCAL
(lista y mapa en ese teléfono, toast «Punto activado») y SOLO
DESPUÉS ejecutaba `if (modoReal() && s.remotoId)` para insertar en
`puntos_captura` y marcar la sugerencia como «activado» en
`puntos_sugeridos`. Sin `remotoId` (la sugerencia nunca se sincronizó:
sesión de Google de 1 h vencida o sin conexión al sugerir), el insert
NUNCA corría.

## Cambios (solo index.html + sw.js)
- `activarSugerencia`: el flujo de base se extrajo a `activarEnBase()`
  (mismo código de antes: insert en `puntos_captura`, update de
  `puntos_sugeridos` a «activado», recarga de catálogos, activación
  local; mismo aviso de error si falla el insert).
- En modo real y sin `remotoId`, antes de activar se intenta subir la
  sugerencia con las funciones existentes (`sesionVivaSugerencias` y
  `subirSugerencia`): si la sesión está muerta o no hay conexión, NO
  se activa y se avisa claro; si el sync tiene éxito, se guarda el
  `remotoId` y sigue el flujo normal. La sugerencia queda pendiente.
- Avisos nuevos (exactos):
  - Sin conexión: «No se pudo activar «X»: no hay conexión. Vuelve a
    intentarlo con internet. El punto sigue pendiente.»
  - Sesión vencida: «No se pudo activar «X»: tu sesión venció. Entra
    de nuevo con Google y vuelve a intentarlo. El punto sigue
    pendiente.»
  - Tabla ausente: «No se pudo activar «X»: falta crear la tabla
    puntos_sugeridos para que quede en la base. El punto sigue
    pendiente.»
  - Otro error de subida: «No se pudo activar «X»: no se subió a la
    base (sesión vencida o sin conexión). Entra de nuevo con Google
    y vuelve a intentarlo. El punto sigue pendiente.»
- En modo demo: sin cambios (la activación local es lo correcto ahí).
- Sin tocar: `SIMA_PUNTOS_DOCUMENTO` (sigue con los 5 nombres; «Home»
  NO se agrega en esta versión — ver abajo), el renglón «Gesto SIMA
  protegido» de Mejoras, placeholders, datos de Supabase.

## Por qué «Home» NO entra a SIMA_PUNTOS_DOCUMENTO todavía
El selector de Reportar (`poblarPuntosReales`) tolera nombres sin
fila en la base: los muestra como «Nombre (todavía no está en la
base)» con valor vacío y no rompe. Pero «Home» aún no está en
`puntos_captura`, así que la opción sería inutilizable, y el texto
«Elige uno de los 5 puntos» quedaría falso con 6 opciones. Se agrega
en la versión siguiente, cuando «Home» ya esté confirmado en la base.

## Versionado
- Título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.13";
  `sw.js`: encabezado v1.9.13, `CACHE = "sima-v1913"`.
  `manifest.webmanifest` sin cambios (sin campo de versión).
- Archivos: solo `index.html` + `sw.js` (+ notas).

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- Diff vs v1.9.12: 49 líneas en index.html (3 de versión + 46 del
  parche en `activarSugerencia`) y 3 en sw.js (encabezado, comentario
  del caché, `CACHE`). Ningún otro archivo difiere.
- Asserts: mensaje nuevo «no se subió a la base (sesión vencida o sin
  conexión)» ×1; `activarEnBase` ×3 (definición + 2 llamadas);
  0 ocurrencias de «agustin.garcia»; «Gesto SIMA protegido» ×1
  (intacto); `SIMA_PUNTOS_DOCUMENTO` sin «Home».
- Captura headless (430×932, login oculto por CSS): la app carga sin
  errores visibles de JS (header, héroe, mercado, navegación).
- Head de main antes de empujar: `942a38dc5ce1d14ed670a7fab42615bd9c8b8dd8`
  (v1.9.12), sin divergencia: md5 remotos = locales de v1.9.12
  (index `3e6c79da3f8d342b6729203a77ca64f5`, sw
  `571d7da6d670c6d528e44bf7d9d2c506`).
- md5 (v1.9.13): index.html `1dedc4d0e6321cdacd160550e951650f`, sw.js
  `57ac37b39b3c3c849bd521e649302edb`, manifest.webmanifest
  `8c37e7e4db957197a2660018d1666fde` (igual que v1.9.9–v1.9.12).

## Publicado
- Commit PENDIENTE (se anota al empujar).
  Sync en `~/workspace/work/sima1913-publicar.muse-github-snapshot-sync.json`.
- Verificar en vivo que https://agaher971217.github.io/sima-infocitricos/
  sirva `SIMA_VERSION="1.9.13"` y sw.js con `sima-v1913`.
- Avisar a Agustín: cerrar la PWA por completo y reabrirla con internet
  (se actualiza sola por el cambio de caché). Para recuperar «Home»:
  en el teléfono donde se creó, reabrir la app con sesión de Google
  viva (al arrancar sube las sugerencias pendientes sola) y activar de
  nuevo desde el panel de administrador; después verificar en la base
  y agregar «Home» a `SIMA_PUNTOS_DOCUMENTO` en la siguiente versión.

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Commit: `index.html`, `sw.js`, `BUILD-NOTES-v1.9.13.md`
  («SIMA v1.9.13 — activación de puntos sugeridos sin sincronizar»).
  Vía conector GitHub: `github push-files` con manifiesto NUL fuera del
  source-dir; sync en
  `~/workspace/work/sima1913-publicar.muse-github-snapshot-sync.json`.
