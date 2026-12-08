# Horimiya · Our Story

Capturas del módulo renderizado en Chromium con perfiles de prueba. Las imágenes de portada corresponden a 360 px (Jesús, español), 430 px (Julissa, inglés) y 1280 px (Jesús, inglés).

Desde la raíz, ejecutar `CHROME_BIN=/ruta/a/chrome node tests/horimiya.cjs` y `CHROME_BIN=/ruta/a/chrome node tests/overlay-stability.cjs` con playwright-core instalado. El primer recorrido usa HTTP local y respuestas simuladas. Verifica navegación, exclusión de demo y terceros, omisión, persistencia por capítulo, actividades, sala, álbum, exportación y minicómic. El segundo comprueba regresiones del sitio.

La sala usa la función jj_horimiya_watch, restringida a los dos perfiles autenticados. Se verificaron las dos identidades y un tercero en una transacción revertida en Supabase. El cuaderno y sus sellos son locales. El álbum exporta las respuestas del perfil actual. Los sellos no ingresan al inventario ni conceden moneda.

Para revertir la interfaz, revertir el commit de fusión de este PR. La tabla y la función de sala pueden permanecer inactivas y conservar los datos. La reversión no requiere borrar recuerdos del dispositivo.
