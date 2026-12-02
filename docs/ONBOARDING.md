# Bienvenida y recorrido

En el primer acceso se abre un diálogo nativo dentro del shell compartido. Se navega entre cinco pasos con Next y Back. Tab recorre los controles, Enter o Space los activan según su semántica y Escape equivale a Skip. El foco va al título al cambiar de paso y se restaura al cerrar cuando el control original sigue disponible.

1. Welcome to DevPulse presenta el producto y el alcance público de sus datos.
2. Make it yours utiliza el mismo selector de seis tarjetas que Settings. El tema se aplica al instante.
3. Explore any developer admite nombre o URL pública. La consulta de identidad usa el endpoint real validado y muestra el resultado o error. Puede elegirse explícitamente la demo ficticia de Alex Morgan.
4. Understand the data explica las cuatro vistas y los límites de la actividad pública.
5. You're ready confirma tema y destino. Start exploring abre el destino elegido. La casilla de recorrido es opcional.

El usuario puede continuar sin elegir perfil y conservar la ubicación actual. Al solicitar el tour desde una vista sin dashboard, se abre el dashboard demo. Un perfil explícito se conserva. Solo se persisten finalización u omisión y preferencias de aspecto. Recargar a media bienvenida vuelve al primer paso. Settings y la paleta de comandos permiten repetir ambos flujos.

## Tutorial

El tutorial localiza controles existentes, los desplaza a la vista y dibuja el marco a partir de getBoundingClientRect. Recalcula las coordenadas con scroll, cambios de tamaño y una comprobación periódica mientras está abierto. Ajusta la posición de la tarjeta según su altura medida. Si un objetivo no aparece en 1.5 segundos pasa al siguiente. Por ejemplo, salta el calendario cuando el proveedor carece de días verificables. Navegar fuera de la ruta, End tour o Escape cierran la guía. Los listeners y temporizadores se retiran al desmontar.

[Vídeo del recorrido real](../screenshots/phase-02-5/guided-tour.mp4)
