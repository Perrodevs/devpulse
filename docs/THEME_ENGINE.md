# Motor de temas

La fuente de nombres, identificadores y preferencias es `src/preferences/model.ts`. La paleta completa se define en `src/preferences/themes.css`. Cada tema proporciona fondo, superficie, borde, textos, acento y resaltado. Los tokens derivados calculan superficies elevadas, selección, foco, niveles del calendario y color de controles. Las tarjetas de selección aplican los mismos tokens a una miniatura bajo `data-palette`. Solo cambia el atributo raíz del documento al seleccionar un tema.

| Tema                   | Fondo   | Superficie | Uso del acento |
| ---------------------- | ------- | ---------- | -------------- |
| Obsidian               | #080808 | #111111    | Plata          |
| Ember (predeterminado) | #080808 | #141414    | Cobre          |
| Midnight               | #080D17 | #101827    | Azul           |
| Terminal               | #080D09 | #111A13    | Verde          |
| Dracula                | #282A36 | #343746    | Lavanda        |
| Paper                  | #F5F5F5 | #FFFFFF    | Grafito        |

Los lenguajes conservan sus identificadores cromáticos y leyendas textuales. El estado de selección se comunica con borde, marca y aria-pressed. Los colores de error, advertencia y éxito tienen variantes para superficies claras. El usuario puede pedir movimiento reducido y el sistema operativo también puede imponerlo.

## Inicialización y persistencia

El script síncrono del head aplica el tema y el movimiento antes de pintar el cuerpo. La lista permitida se genera a partir del catálogo. El store de React usa useSyncExternalStore y una instantánea estable. Puede sincronizar cambios entre pestañas del mismo origen. La clave local `devpulse.preferences.v1` conserva theme, reduceMotion y welcome. JSON dañado o campos inválidos recuperan valores seguros. Si la clave nueva falta, el anterior light migra a Paper y dark a Ember. Si el navegador deniega el almacenamiento, la selección dura la sesión en memoria.

Restaurar en Settings recupera Ember y el movimiento del sistema. Conserva el estado de bienvenida y el historial de perfiles. El reinicio de bienvenida es un control independiente. El modelo y la interfaz PreferenceStorage pueden emplearse en una webview o con un adaptador que prepare una instantánea síncrona al arrancar.
