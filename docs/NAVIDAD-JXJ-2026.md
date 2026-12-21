# Navidad JxJ — Salvando la Navidad (2026)

## Fase 1 y 2 (implementadas)
- Ruta `christmas_jxj_2026`, registro en el menú y control desde Perfil > Apartados que puede ver Julissa.
- Visibilidad inicial falsa (la migración no sobrescribe una preferencia existente). No activar hasta terminar la campaña.
- Capítulo 1: tres escenas de prólogo.
- Capítulo 2: taller competitivo. Tres rondas (45, 55, 65 segundos), 5 segundos de cuenta regresiva, misma secuencia de pedidos, resultado por suma de las tres rondas. 100 por regalo, racha de hasta 100 adicionales, error -10 (mínimo cero).
- Los usuarios confirman «Listo» antes de cada ronda; la base de datos valida participantes, reloj, ronda, pedido, paso y opción. Progreso guardado por ronda. No hay dinero ni recompensas reales todavía. La práctica local del dueño no usa el RPC de escritura.
- Al volver a entrar se recupera la ronda. El reloj de la ronda activa no se pausa durante una desconexión; sí se puede tomar un descanso entre rondas.
- Módulo separado de Halloween, aniversario y 3 de diciembre. Interfaz ES/EN.
- Reutiliza los sprites navideños existentes; animaciones nuevas de acciones quedan para la fase de arte.

## Fases siguientes (pendientes)
3. Tormenta de nieve: corredor original de desplazamiento continuo, salto/agacharse, obstáculos y ritmo idénticos, 3 rondas. Comparar puntos acumulados.
4. Bosque congelado: pistas asimétricas, combinaciones de runas, lógica y comunicación; servidor valida respuestas, pistas progresivas.
5. Recuerdos perdidos: consensuales, románticos, divertidos e íntimos. Opción de omitir sin penalización. No guardar respuestas sensibles en el repositorio público.
6. Última estrella: árbol compartido con esferas, luces, dulces, peluches, estrellas, lunas y mini personajes; guardar y editar posiciones.
7. Final animado y premios para ambos, con control de reclamación único; pruebas con ambos perfiles, móvil/escritorio, ES/EN, reconexión y navegación.
8. Pueblo navideño permanente, solo si sobra tiempo después de la campaña.
9. Año Nuevo: evento independiente enlazado mediante la estrella/llave.

La campaña permanece incompleta; el capítulo de fábrica es el último jugable en esta entrega.
