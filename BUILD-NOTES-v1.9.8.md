# SIMA v1.9.8 — hotfix sesión vencida (1 dic 2026)

## Qué arregla
Agustín intentó enviar el primer reporte real (12 rejas limón × $400, Punto 6 de Mayo, sello GPS OK)
y la app lo rechazó con «Tu cuenta todavía no tiene permiso… rol de reportero».
Causa más probable: sesión de Supabase vencida (JWT 1 h; entró horas antes) — la app solo
miraba el objeto `simaUsuario` en memoria y nunca la sesión viva, así que el intento de
guardar llegaba con token muerto y RLS lo rechazaba (42501).

## Cambios (solo index.html + sw.js; manifest e iconos idénticos a v1.9.7)
- `sesionViva()` nuevo: `getSession()` y, si no hay sesión, `refreshSession()`; resuelve
  true/false y refresca `simaUsuario` con la sesión renovada.
- `enviarReal()`: antes del paso 7 (upload foto + insert) valida la sesión viva; si
  venció muestra «Tu sesión venció. Cierra sesión y vuelve a entrar con Google, luego
  reenvía el reporte.» y NO intenta el guardado.
- `guardarCoordsEnBase()`: misma validación antes del update a `puntos_captura`; sin
  sesión viva conserva el fallback a localStorage y avisa que hay que volver a entrar.
- `.catch` final de `enviarReal()`: al mensaje llano se agrega segunda línea
  «Detalle técnico: <mensaje real del error>» (con `white-space: pre-line`).
- Versión: título, `SIMA_SUPABASE.version` y `window.SIMA_VERSION` → "1.9.8";
  novedades con entrada v1.9.8 al inicio de la lista.
- `sw.js`: encabezado v1.9.8, `CACHE = "sima-v198"` (v1.9.7 dejó el caché en
  sima-v195, por eso el teléfono tardó en tomar la 1.9.7; aquí sí se sube para
  que la PWA instalada tome la 1.9.8).

## Verificación local (hecha)
- `node --check` OK en los 7 bloques `<script>` inline y en sw.js.
- Cadenas presentes: sesionViva ×3, «Tu sesión venció» ×2, «Detalle técnico» ×1,
  «1.9.8» ×7; «1.9.7» restante ×4 solo en comentarios históricos + ítem viejo de novedades.
- Diff vs v1.9.7: 61 líneas, solo lo listado arriba. sima197-publicar intacto.
- md5: index.html `2ff580b34384635b1ca302308f71cbfe`, sw.js `a72fc85f8711ad193b8ca92752d36bb5`.
- Sitio en vivo ANTES de publicar: v1.9.7 (md5 `67605ef31b9eb03513f0e4b7a205b91c`, verificado por descarga).

## Publicar
Repo: `AGAHER971217/sima-infocitricos`, rama main, raíz, GitHub Pages.
- Solo cambiaron index.html y sw.js → subir esos 2 archivos (commit «SIMA v1.9.8 — validar
  sesión viva antes de enviar»).
- Vía conector GitHub (requiere conectar + instalar la app en el repo):
  `github push-files --owner AGAHER971217 --repo sima-infocitricos --branch main
  --message "SIMA v1.9.8 — validar sesión viva antes de enviar"
  --source-dir /home/hatch/workspace/work/sima198-publicar
  --paths-file /home/hatch/workspace/work/sima198-push-paths.txt`
  (manifiesto NUL ya preparado; ambos archivos UTF-8, ~1.29 MB total, dentro del
  límite de snapshot; base de sincronía conocida: commit e1496d8 = v1.9.7.)
- O mismo mecanismo que v1.9.7: tarea de navegador en la PC de Agustín subiendo los
  2 archivos por la web de GitHub.
- Después: verificar en vivo que https://agaher971217.github.io/sima-infocitricos/
  sirva `SIMA_VERSION="1.9.8"` (con recarga anti-caché si hace falta) y avisar a
  Agustín: cerrar sesión y volver a entrar con Google antes de reenviar el reporte.
