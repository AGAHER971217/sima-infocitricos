# SIMA v1.9.12 — ejemplos de usuario genéricos (3 dic 2026)

A petición de Agustín (3 dic 2026, 17:53): en el icono del registro
seguía apareciendo su nombre como ejemplo («Ej. agustin.garcia»).
La v1.9.11 solo había cambiado el placeholder de «Nombre completo» a
«Ej. Juan Pérez». Esta versión cambia los 4 placeholders de usuario
que quedaban a «Ej. juan.perez», el mismo ejemplo neutro.

## Cambios (solo index.html + sw.js)
- `viewLogin`, campo `liUser`: placeholder «Ej. agustin.garcia» →
  «Ej. juan.perez».
- `viewRegister`, campo `rgUser`: placeholder «Ej. agustin.garcia» →
  «Ej. juan.perez».
- `viewForgot`, campo `fgUser`: placeholder «Ej. agustin.garcia» →
  «Ej. juan.perez».
- Login de administrador, campo `adminUser`: placeholder
  «Ej. agustin.garcia» → «Ej. juan.perez».
- Sin tocar: el resto de los formularios, login, recuperación,
  perfil, reportes, GPS, sincronización, panel de admin, splash,
  header `.logo` y `:focus-visible`.

## Ocurrencias revisadas y dejadas (contenido real, no ejemplos)
- «Agustín García Hernández» ×3: nombre del perfil (`#profName`),
  «Acerca de» (autoría del proyecto) y la lista del equipo
  (Administrador, matrícula 160I0241). No son ejemplos: se quedan.
- «Ej. Juan Pérez» (campo «Nombre completo», v1.9.11) y
  «Ej. Báscula de Don Juan, La Y griega…» (ejemplo de nombre de
  punto): no son el nombre de Agustín; se quedan.
- Tras el parche: 0 ocurrencias de «agustin.garcia» en index.html.

## Versionado
- Título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.12";
  `sw.js`: encabezado v1.9.12, `CACHE = "sima-v1912"`.
  `manifest.webmanifest` sin cambios (sin campo de versión).
- Archivos: solo `index.html` + `sw.js` (+ notas).

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- Diff vs v1.9.11: 7 líneas en index.html (título, 4 placeholders,
  `SIMA_SUPABASE.version`, `SIMA_VERSION`) y 3 en sw.js (encabezado,
  comentario del caché, `CACHE`). Ningún otro archivo difiere.
- Head de main antes de empujar: `4311c2b76cbb55d570e68dfac139cbc5c5de7801`
  (v1.9.11), sin divergencia: md5 remotos = locales de v1.9.11
  (index `eaae72efcb330757abf87b1407b72954`, sw
  `886623a884c9f75450e6b820bcf03c17`).
- md5 (v1.9.12): index.html `3e6c79da3f8d342b6729203a77ca64f5`, sw.js
  `571d7da6d670c6d528e44bf7d9d2c506`, manifest.webmanifest
  `8c37e7e4db957197a2660018d1666fde` (igual que v1.9.9/v1.9.10/v1.9.11).

## Publicado
- Commit: (pendiente de confirmación), head de main confirmado por API.
  Sync en `~/workspace/work/sima1912-publicar.muse-github-snapshot-sync.json`.
- Verificar en vivo que https://agaher971217.github.io/sima-infocitricos/
  sirva `SIMA_VERSION="1.9.12"` y sw.js con `sima-v1912`, y que los 4
  campos de usuario (inicio de sesión, registro, recuperar contraseña y
  login de administrador) muestren «Ej. juan.perez».
- Avisar a Agustín: cerrar la PWA por completo y reabrirla con internet
  (se actualiza sola por el cambio de caché).

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Commit: `index.html`, `sw.js`, `BUILD-NOTES-v1.9.12.md`
  («SIMA v1.9.12 — ejemplos de usuario genéricos»).
  Vía conector GitHub: `github push-files` con manifiesto NUL fuera del
  source-dir; sync en
  `~/workspace/work/sima1912-publicar.muse-github-snapshot-sync.json`.
