# SIMA v1.9.15 — parche de seguridad: puerta de administrador (4 dic 2026)

Hallazgo (Agustín, 4 dic 00:58): una cuenta nueva (correo inexistente, contraseña de 4 caracteres,
rol Lector) abrió el modo administrador con usuario y contraseña inventados.

Causa: la puerta de administrador (script principal) preguntaba por `cliente`, `simaUsuario` y
`simaRolDB`, pero esas variables viven dentro de otro script (cierre de Supabase). Desde ahí
`typeof` daba "undefined", así que la rama de modo real nunca se ejecutaba y caía en el
comportamiento de demostración (acepta cualquier cosa). Además `enterAdminMode()` no revisaba el rol.

Cambios (index.html + sw.js; caché sima-v1915):
- window.SIMA_sesion() expone { usuario, rolDB, cliente } al script principal.
- La puerta falla CERRADA en modo real: exige sesión, correo de la sesión, rol "administrador"
  en la base (estricto: rol nulo también se rechaza) y contraseña revalidada en Supabase.
- enterAdminMode() vuelve a revisar el rol (defensa si se llama desde la consola).
- Probado con jsdom: lector, sin sesión, rol nulo y llamada directa quedan bloqueados;
  el administrador legítimo sigue pasando.

Importante: esto protege la INTERFAZ. La seguridad real son las políticas RLS de Supabase
(ver auditoria_rls.sql). La verificación facial es un segundo paso en el teléfono, no una frontera.

Pendiente: confirmar correo y contraseña mínima en Supabase Auth, auditoría RLS,
mostrar el rol real del usuario en «Rol:» y «Verificada como…» del perfil.
