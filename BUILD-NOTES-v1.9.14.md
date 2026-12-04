# SIMA v1.9.14 — limpieza de restos de demostración y precisión del reporte (4 dic 2026)

Cambios (solo index.html + sw.js; caché sima-v1914):

1. Portada: el precio de noviembre se rotula «Referencia histórica / Referencia externa»;
   ya no dice «Reportado en campo» ni «precio real». No es el precio de hoy ni está verificado por SIMA.
2. Datos personales fuera del HTML público: sin nombre ni matrícula fijos (saludo, perfil, avatar,
   lista demo de usuarios). El perfil real muestra «Usuario <correo>» y ya no afirma «ISC 7.º B»
   ni «Identidad confirmada». Insignia «✓ Verificado» solo para Administrador y Verificador.
3. Modo real: se ocultan «Demo: cualquier usuario…», «¿Olvidaste tu contraseña?» (código 0000 simulado),
   el simulador «Modo sin conexión» y el bloque de donación. Las tarjetas de inicio se rotulan como demostración.
4. GPS: se rechaza una ubicación con precisión peor de 100 m (accuracy).
5. Foto: se reduce a 1600 px y JPEG 80 % antes de subirla (si falla, se sube la original).

Pendiente: aviso de privacidad, cola real de reportes sin conexión, revisión de RLS,
recuperación de contraseña real, disparador SQL que recalcule distancia y banda ±75 %.
