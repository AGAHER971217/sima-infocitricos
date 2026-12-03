# SIMA v1.9.11 — nombre de ejemplo genérico en Registrarme (3 dic 2026)

El campo «Nombre completo» de Registrarme traía como ejemplo el nombre
real de Agustín («Ej. Agustín García Hernández»). A petición suya (3 dic
2026, 12:49), el ejemplo ahora es genérico: «Ej. Juan Pérez». Solo se
tocó ese placeholder; el resto del formulario (usuario, rol, contraseñas)
y todo lo demás de la app quedan intactos.

## Cambios (solo index.html + sw.js)
- `viewRegister`, campo `rgName`: placeholder «Ej. Agustín García
  Hernández» → «Ej. Juan Pérez».
- Novedades: entrada «Nombre de ejemplo genérico en Registrarme
  (v1.9.11)» al inicio.
- Sin tocar: login, recuperación, perfil, reportes, GPS, sincronización,
  panel de admin, splash, header `.logo` y `:focus-visible`.

## Versionado
- Título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.11";
  `sw.js`: encabezado v1.9.11, `CACHE = "sima-v1911"`.
  `manifest.webmanifest` sin cambios (sin campo de versión).
- Archivos: solo `index.html` + `sw.js` (+ notas).

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- Diff vs v1.9.10: 5 líneas en index.html (título, placeholder rgName,
  entrada de novedades, `SIMA_SUPABASE.version`, `SIMA_VERSION`) y 3 en
  sw.js (encabezado, comentario del caché, `CACHE`). Cero líneas con
  «logo» fuera de la entrada de novedades (el header no se tocó).
- md5: index.html `eaae72efcb330757abf87b1407b72954`, sw.js
  `886623a884c9f75450e6b820bcf03c17`, manifest.webmanifest
  `8c37e7e4db957197a2660018d1666fde` (igual que v1.9.9/v1.9.10).

## Publicado
- Commit (pendiente de anotar tras el push).
- Verificar en vivo que https://agaher971217.github.io/sima-infocitricos/
  sirva `SIMA_VERSION="1.9.11"` y sw.js con `sima-v1911`, y que el campo
  «Nombre completo» de Registrarme muestre «Ej. Juan Pérez».
- Avisar a Agustín: cerrar la PWA por completo y reabrirla con internet
  (se actualiza sola por el cambio de caché).

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Commit: `index.html`, `sw.js`, `BUILD-NOTES-v1.9.11.md`
  («SIMA v1.9.11 — nombre de ejemplo genérico en Registrarme»).
  Vía conector GitHub: `github push-files` con manifiesto NUL fuera del
  source-dir; sync en
  `~/workspace/work/sima1911-publicar.muse-github-snapshot-sync.json`.
