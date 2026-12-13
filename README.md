# EVENT HORIZON // GARGANTUA

> **[▶ Launch Live Demo](https://lilzieusrye.github.io/event-horizon/)** · **[More Projects](https://lilzieusrye.github.io/)**

![event-horizon preview](./preview.jpg)


Interactive relativistic black hole simulation & N-body tidal disruption sandbox built with **Three.js (`0.170.0`)**, `OrbitControls`, `EffectComposer`, `UnrealBloomPass`, `ACESFilmicToneMapping`, and custom GLSL curved-geodesic raymarching shaders.

## Features
- **Analytical Plane-Crossing Schwarzschild Geodesic Raymarcher**: Real-time gravitational lensing bending light from the accretion disk & Milky Way around a pitch-black Event Horizon with zero step-banding.
- **Relativistic Doppler Beaming**: Approaching plasma glows incandescent white-gold while receding plasma cools to molten amber/crimson.
- **Hollywood Post-Processing**: `EffectComposer` + precision `UnrealBloomPass` + `ACESFilmicToneMapping`.
- **Interactive Gravity Sandbox**: Slingshot orbiting stars (`Space` / `SWARM`) with glowing Keplerian trails — watch them shatter at the **Roche Limit** into 220 glowing circular tidal plasma particles dragged into the vortex!
- **4 Morphing Cosmic Palettes**: `GARGANTUA`, `AETHER`, `CRIMSON`, `QUASAR` + Toggleable **Twin Relativistic Polar Jets (`J`)** + **Time Dilation (`0.05x–2.5x`)** + **Zen Wallpaper Mode (`H`)** + **Interstellar Pipe-Organ Web Audio (`M`)**.

## Run Locally
```bash
python3 -m http.server 8768
```
Then open `http://127.0.0.1:8768/`.
