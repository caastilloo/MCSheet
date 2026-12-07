<p align="center">
  <img src="src-tauri/icons/128x128.png" width="96" alt="MCSheet">
</p>

<h1 align="center">MCSheet</h1>

<p align="center">
  <b>La chuleta de Minecraft Java técnico para tener abierta en el segundo monitor.</b><br>
  Aldeanos, encantamientos, granjas, mapa de semilla, mods y los datos que siempre se olvidan.
</p>

<p align="center">
  <a href="https://github.com/caastilloo/MCSheet/actions/workflows/tests.yml"><img src="https://github.com/caastilloo/MCSheet/actions/workflows/tests.yml/badge.svg" alt="Pruebas"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-blue.svg" alt="Licencia MIT"></a>
  <img src="https://img.shields.io/badge/plataforma-Windows-0078D6.svg" alt="Windows">
  <img src="https://img.shields.io/badge/Minecraft%20Java-1.20%20a%2026.x-4ade80.svg" alt="Minecraft Java 1.20 a 26.x">
  <a href="README.en.md"><img src="https://img.shields.io/badge/lang-English-lightgrey.svg" alt="English"></a>
</p>

<p align="center">
  <a href="docs/video/mcsheet-promo.mp4"><picture>
    <source srcset="https://github.com/caastilloo/MCSheet/raw/main/docs/img/mcsheet-preview.avif" type="image/avif">
    <img src="docs/img/mcsheet-preview.webp" alt="MCSheet en acción" width="900">
  </picture></a><br>
</p>

## Índice

<div align="center">

| Conocer MCSheet | Usarla | Para desarrolladores |
|---|---|---|
| [Por qué existe](#por-qué-existe) | [Instalación](#instalación) | [Cómo funciona por dentro](#cómo-funciona-por-dentro) |
| [Qué hace](#qué-hace) | [Atajos](#atajos) | [Desarrollo](#desarrollo) |
| [Limitaciones](#limitaciones) | [Aviso legal](#aviso-legal) | [Créditos](#créditos) |

</div>

## Por qué existe

Cuando juego a Minecraft técnico siempre acabo con diez pestañas abiertas en el navegador: la wiki para ver qué vende un aldeano, una calculadora para el orden del yunque, ChunkBase para buscar una estructura, YouTube para encontrar una granja que funcione en mi versión... MCSheet junta todo eso en una ventana que se puede dejar encima del juego, con la información justa para mirarla de un vistazo y seguir jugando.

No es una guía para empezar a jugar. Está pensada para quien ya sabe jugar y solo necesita recordar un dato.

## Qué hace

### Aldeanos
Qué compra y qué vende cada profesión, con el precio y el nivel. Hay una vista de resumen con lo importante de cada aldeano y otra por niveles con todos sus tradeos. Los datos salen directamente del juego, no de memoria.

### Encantamientos
Eliges el objeto y salen marcados los mejores encantamientos (se pueden cambiar). A la derecha calcula el **orden óptimo en el yunque**: prueba todas las combinaciones posibles y te dice qué libro va con qué, cuántos niveles cuesta cada paso y el total, sin que ningún paso llegue a "Demasiado caro".

### Granjas y máquinas
Más de 100 granjas, máquinas, duplicadores y construcciones, con su dificultad y una tasa aproximada (~X/h). No explica cómo hacerlas: te manda directamente a **schematics de Planet Minecraft** y a **vídeos de YouTube filtrados por tu versión**. Las granjas enormes (hierro, bambú, árboles con TNT...) tienen su propio filtro.

### Mapa de semilla
Escribes la semilla y ves los biomas y las estructuras del Overworld, el Nether y el End, como en ChunkBase pero dentro de la app y sin internet. Aldeas, templos, mansiones, monumentos, ciudades antiguas, cámaras de prueba, fortalezas, bastiones, ciudades del End, slime chunks... Al hacer clic en una estructura copia el `/tp`. Tiene accesos directos al spawn y a la fortaleza más cercana, y acepta las coordenadas pegadas del F3.

### Mods
Los mods de Fabric más usados en técnico (Litematica, Carpet, MiniHUD, Tweakeroo, Sodium...) con sus descargas, si son de cliente o servidor y si **ya tienen versión para tu versión del juego**, consultándolo en directo en Modrinth.

### Referencia
Mob cap, teclas útiles, retardos de los componentes de redstone, conceptos técnicos, bloques de trabajo de cada aldeano y cuatro calculadoras: coordenadas del Nether, chunk y región, ticks y señal del comparador.

### Para tenerla al lado del juego
- **Buscador global** (Ctrl K): escribes "palos", "reparación" u "observador" y te da la respuesta directa.
- **Siempre encima**: con el pin la ventana se queda por encima del juego.
- **Ctrl + Shift + M** la muestra o la oculta aunque estés dentro de Minecraft.
- Se elige la **versión de Java** (de 1.20 a 26.x) y lo que no existe en esa versión se oculta: la maza, la lanza, las cámaras de prueba, granjas que dejaron de funcionar...
- En **español e inglés**, con los nombres oficiales del juego en cada idioma.
- Tamaño de la interfaz ajustable y opción de abrirla al iniciar Windows.

## Instalación

1. Descarga el instalador `MCSheet_x.y.z_x64-setup.exe` de la [última versión](https://github.com/caastilloo/MCSheet/releases/latest).
2. Ábrelo. Como el instalador no está firmado, Windows puede mostrar *"Windows protegió su PC"*: pulsa **Más información → Ejecutar de todas formas**.
3. La primera vez que se abre descarga las texturas del juego desde los servidores de Mojang (tarda unos segundos). Después funciona sin internet, salvo el apartado de Mods.

Requisitos: Windows 10 u 11.

## Atajos

| Tecla | Qué hace |
|---|---|
| `Ctrl K` | Abrir el buscador |
| `Ctrl Shift M` | Mostrar u ocultar la app, también desde el juego (se puede desactivar en ajustes) |
| `+` / `-` / `0` | En el mapa, acercar, alejar y volver al 0, 0 |

## Cómo funciona por dentro

Es una app de escritorio hecha con **Tauri 2**: la interfaz en React y TypeScript, y la parte nativa en Rust.

| Pieza | Qué hace |
|---|---|
| `src-tauri/src/lib.rs` | Descarga el `client.jar` oficial la primera vez, extrae solo las texturas que se usan y las sirve a la interfaz con un protocolo propio (`mc://`). También registra el atajo global y el inicio con Windows. |
| `src-tauri/src/map.rs` | Comandos del mapa de semilla: biomas por trozos, estructuras, fortalezas, spawn y slime chunks. |
| `src-tauri/cubiomes` | [cubiomes](https://github.com/Cubitect/cubiomes), la librería en C que replica la generación de mundos de Minecraft. Se compila junto a la app con `build.rs`. |
| `src/data` | Datos del juego (tradeos, encantamientos, biomas, nombres en español e inglés) generados desde el jar de Mojang con `npm run game-data`, y los datos escritos a mano (granjas, referencia, mods). |
| `src/lib/anvil.ts` | Cálculo del orden óptimo del yunque con programación dinámica sobre todos los subconjuntos de libros. |
| `src/lib/mapView.ts` | Motor del mapa: dibuja en un canvas por trozos que se piden a Rust según el zoom, con caché. |
| `src/pages` | Una página por módulo. |

Algunas decisiones:

- **Las texturas no van dentro del programa.** Son de Mojang, así que la app las descarga de sus servidores en tu ordenador y no se redistribuyen. Por eso el instalador ocupa poco.
- **Los nombres salen del propio juego**, de los archivos de idioma `es_es` y `en_us`, para que coincidan exactamente con lo que ves al jugar.
- **El mapa funciona sin internet**: la generación la hace cubiomes en tu ordenador, nada se manda a ningún sitio.

## Desarrollo

Requisitos: Node.js 22 o superior, [Rust](https://rustup.rs/) y las herramientas de compilación de C++ de Visual Studio (las pide Tauri y sirven también para compilar cubiomes).

```bash
npm install
npm run app          # abre la app en modo desarrollo
npm test             # pruebas de la interfaz (yunque, buscador, datos, traducciones)
npm run lint         # oxlint
npm run release      # genera el instalador en src-tauri/target/release/bundle
npm run game-data    # vuelve a generar los datos del juego desde el jar de Mojang
```

Las pruebas del mapa están en Rust (`cargo test` dentro de `src-tauri`) y comprueban que la generación funciona en todas las versiones que ofrece la app.

Estructura:

```
src/              interfaz (React)
  pages/          un archivo por módulo
  components/     piezas comunes (barra, buscador, ajustes, bienvenida...)
  data/           datos del juego y datos escritos a mano
  lib/            lógica (yunque, búsqueda, idiomas, versiones, mapa...)
src-tauri/        parte nativa (Rust) y generador del mapa (cubiomes)
scripts/          generación de los datos del juego
tests/            pruebas
```

## Limitaciones

- **Solo Minecraft Java**, de 1.20 a 26.x. Bedrock no está.
- **Solo probada en Windows.** Tauri también compila para macOS y Linux, pero no lo he probado.
- **Las tasas de las granjas son aproximadas.** Dependen mucho del diseño, del tamaño y de los chunks cargados.
- **El mapa usa la generación de 1.21.4 para las versiones posteriores**, porque cubiomes llega hasta ahí. Si una versión nueva cambia la generación de biomas, el mapa podría no coincidir del todo.

## Aviso legal

MCSheet es un proyecto personal. **No es un producto oficial de Minecraft. No está aprobado por Mojang ni Microsoft, ni asociado a ellos.** Minecraft es una marca de Mojang AB. Las texturas y los nombres del juego se descargan de los servidores oficiales de Mojang en el ordenador de cada usuario y no se incluyen en este repositorio ni en el instalador.

## Créditos

- Generación del mapa con [cubiomes](https://github.com/Cubitect/cubiomes) de Cubitect (MIT).
- Datos de mods de la API pública de [Modrinth](https://modrinth.com/).
- Hecha con [Tauri](https://tauri.app/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Motion](https://motion.dev/) y componentes de [shadcn/ui](https://ui.shadcn.com/).
- Iconos de [Lucide](https://lucide.dev/) (ISC) y tipografías [Inter](https://rsms.me/inter/) y [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (SIL Open Font License).
