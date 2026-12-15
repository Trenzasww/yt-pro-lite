# YT Pro Lite

**YouTube limpio, oscuro y rápido, en una extensión de ~15 KB.** Sin anuncios, sin Shorts, con filtros de búsqueda y subtítulos/audio en español o inglés. Sin servidores, sin cuentas, sin seguimiento.

![Panel de ajustes](assets/popup.png)

| | |
|---|---|
| Navegadores | Microsoft Edge, Google Chrome, Brave y cualquier navegador Chromium (Manifest V3) |
| Peso | ~15 KB de código, sin dependencias |
| Permisos | Solo `storage` y acceso a `youtube.com` |
| Licencia | MIT |

---

## Qué hace

### Anuncios
- Oculta anuncios de portada, banners, módulos promocionados, anuncios de la barra lateral y superposiciones del reproductor.
- **Salta los anuncios de video**: cuando el reproductor entra en modo anuncio, lo silencia, lo acelera a 16x, lo lleva al final y hace clic en "Omitir" si aparece. Al terminar restaura tu volumen y velocidad.
- El código del anuncio solo trabaja cuando hay uno. El resto del tiempo está dormido.

### Menos ruido
- **Oculta Shorts** en inicio, búsqueda, suscripciones y el menú lateral.
- **Interfaz limpia**: quita estantes de relleno, merch, entradas, paneles informativos, el botón de membresía y la promo de Premium del menú.
- **Ocultar comentarios** (opcional).

### Modo oscuro y fluidez
- Fuerza el modo oscuro de YouTube (atributo `dark` y cookie `PREF f6=400`).
- **Fluidez máxima**: apaga las transiciones y la vista previa que aparece al pasar el mouse por una miniatura.

### Barra de filtros en la búsqueda
En `/results` aparece una barra arriba de los resultados:
- **Duración ≤**: Todas, 5, 10, 20, 30, 60 min o un valor propio. Oculta los videos más largos.
- **Tema**: botones rápidos que agregan o quitan una palabra a tu búsqueda (por defecto `motion graphics`, `after effects`, `tutorial`; los editás desde el popup).
- **Idioma**: Todos, Español o English. Detecta el idioma del título con una heurística local, sin llamar a ninguna API.

### Subtítulos y audio en tu idioma
- Si un video **no está en español ni en inglés**, activa solos los subtítulos, traducidos al español.
- Si el video trae audio doblado, elige el de **español** y, si no hay, el de **inglés**.
- Tres modos: *solo si no está en es/en* (por defecto), *siempre* o *no tocar*.

---

## Instalación

### Opción 1 · Con Claude Code (la más fácil)

1. Abrí [Claude Code](https://claude.com/claude-code) en una carpeta cualquiera.
2. Pegale este mensaje:

   ```text
   Cloná https://github.com/Trenzasww/yt-pro-lite y decime la ruta completa
   de la carpeta "extension" para cargarla en mi navegador.
   ```

3. Claude Code descarga el repo y te dice la ruta. Después hacés los 3 clics del paso "Cargar la extensión" de abajo (el navegador no permite instalar extensiones sin que vos lo confirmes).

### Opción 2 · Manual

```bash
git clone https://github.com/Trenzasww/yt-pro-lite.git
```

O bajá el ZIP desde **Code → Download ZIP** y descomprimilo.

### Cargar la extensión (Edge, Chrome o Brave)

1. Abrí `edge://extensions` (en Chrome: `chrome://extensions`, en Brave: `brave://extensions`).
2. Activá **Modo de desarrollador**.
3. Tocá **Cargar descomprimida** y elegí la carpeta **`extension`** de este repo.
4. Fijá el icono en la barra de herramientas y recargá YouTube.

> Para actualizar: `git pull` y tocá el botón de recargar de la extensión.

---

## Ajustes

Tocá el icono para abrir el panel:

| Ajuste | Por defecto | Qué hace |
|---|---|---|
| Modo oscuro | Sí | Fuerza el tema oscuro |
| Sin anuncios | Sí | Oculta y salta anuncios |
| Ocultar Shorts | Sí | Quita Shorts de toda la interfaz |
| Interfaz limpia | Sí | Quita estantes, merch y paneles |
| Ocultar comentarios | No | Esconde la sección de comentarios |
| Fluidez máxima | Sí | Sin animaciones ni previews |
| Subtítulos | Solo si no es es/en | Traduce al español cuando hace falta |
| Temas de búsqueda | motion graphics, after effects, tutorial | Botones rápidos de la barra de búsqueda |

Los ajustes se guardan en `chrome.storage.sync`, así que viajan con tu cuenta del navegador.

---

## Cómo está hecha

```text
yt-pro-lite/
├── extension/
│   ├── manifest.json   Manifest V3, content script en youtube.com
│   ├── a.css           Reglas que ocultan elementos, atadas a clases en <html>
│   ├── a.js            Lógica: filtros, idioma, subtítulos, salto de anuncios
│   ├── p.html          Panel de ajustes (popup)
│   └── p.js            Lee y guarda los ajustes
├── assets/popup.png
├── CHANGELOG.md
└── LICENSE
```

Decisiones de diseño, para que sea liviana:

- **Sin service worker ni segundo plano.** Todo corre como content script en `youtube.com` y nada más.
- **El CSS hace el trabajo pesado.** Cada ajuste prende o apaga una clase en `<html>` (`ytl-ads`, `ytl-shorts`, `ytl-clean`…), y el navegador aplica las reglas sin JavaScript.
- **El salto de anuncios es reactivo.** Un `MutationObserver` mira solo la clase del reproductor y activa un temporizador de 400 ms únicamente mientras hay un anuncio.
- **Detección de idioma local.** Compara las palabras del título contra listas cortas de español e inglés, y detecta alfabetos no latinos. No hace ninguna petición de red.
- **Navegación sin recargar.** YouTube es una app de una sola página, así que la extensión escucha `yt-navigate-finish` para reaplicar todo.

---

## Privacidad y permisos

- **`storage`**: guarda tus ajustes.
- **Acceso a `https://www.youtube.com/*`**: para leer y modificar la página.
- No hace peticiones de red propias, no usa servidores, no recolecta datos y no incluye analítica.
- Lo único que escribe fuera de la extensión es la cookie `PREF` de YouTube, para mantener el modo oscuro.

## Limitaciones conocidas

- **YouTube cambia su HTML seguido.** Si algún selector deja de funcionar, abrí un issue y se ajusta.
- La detección de idioma es una heurística: puede fallar con títulos muy cortos o mezclados.
- Los subtítulos traducidos y el audio doblado dependen de lo que ofrezca cada video.
- Saltar anuncios puede ir en contra de los términos de servicio de YouTube. Usalo bajo tu responsabilidad. Si querés apoyar a un creador, mirá sus videos sin la extensión o suscribite a YouTube Premium.
- No es una extensión oficial ni está afiliada a Google o YouTube.

## Contribuir

Los issues y pull requests son bienvenidos. Para probar un cambio: editá los archivos de `extension/`, tocá **Recargar** en `edge://extensions` y refrescá YouTube.

## Licencia

[MIT](LICENSE) © 2026 Trenzasww
