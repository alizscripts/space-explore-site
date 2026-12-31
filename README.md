# 🌌 Space Explore

[![Deploy to GitHub Pages](https://github.com/alizscripts/space-explore-site/actions/workflows/deploy.yml/badge.svg)](https://github.com/alizscripts/space-explore-site/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

An immersive interactive space exploration website built with **React**, **TypeScript**, and **Three.js** — featuring full **bilingual support (Persian / RTL & English / LTR)**.

Explore the 3D Solar System with orbiting moons, discover deep-space phenomena, and enjoy a dark space-themed interface with smooth animations, an interactive starfield canvas, and responsive layouts.

<!-- Preview: once you add a screenshot or GIF (e.g. docs/preview.gif), uncomment the line below -->
<!-- ![Space Explore Preview](./docs/preview.gif) -->

## 🚀 Live Demo

[Explore Space Explore](https://alizscripts.github.io/space-explore-site/)

## ✨ Features

- 🪐 Interactive 3D Solar System built with Three.js, React Three Fiber, and Drei (with orbiting moons, rings, and lazy per-planet WebGL mounting)
- 🌌 Deep Space showcase featuring Black Holes (M87), Nebulae (Carina), and Pulsars with 3D-perspective imagery
- 🌐 Bilingual Persian (RTL) and English (LTR) interface with persistent language switching
- ✨ Interactive mouse-reactive canvas starfield with idle sleep and `prefers-reduced-motion` support
- ⚡ Route-level code splitting (`React.lazy`), hover preloading, and error boundaries
- 🎨 Modern dark space-themed responsive UI built with Tailwind CSS and Motion
- 🖼️ Local planetary textures and astronomical imagery

## 🛠️ Tech Stack

- React 19 & TypeScript
- Vite 6
- Three.js, React Three Fiber & Drei
- Motion
- Tailwind CSS v4
- React Router v7
- i18next & react-i18next
- Lucide React

## 📂 Project Structure

```text
.github/
└── workflows/
    └── deploy.yml         # Automated GitHub Pages CI/CD pipeline
public/
└── textures/              # Local planetary textures and deep-space imagery
src/
├── components/
│   ├── Layout.tsx         # Shared header, navigation, language toggle, and footer
│   ├── MouseTrail.tsx     # Interactive canvas starfield with reduced-motion support
│   └── ScrollToTop.tsx    # Scroll reset and hash navigation handler
├── locales/
│   ├── en.json            # English translations (LTR)
│   └── fa.json            # Persian translations (RTL)
├── pages/
│   ├── Home.tsx           # Landing page, stats, and cosmic structure overview
│   ├── SolarSystem.tsx    # 3D Solar System planets and orbiting moons
│   └── DeepSpace.tsx      # Deep Space phenomena showcase
├── App.tsx                # HashRouter, lazy routes, loader, and error boundary
├── i18n.ts                # i18next initialization and RTL/LTR sync
├── index.css              # Global styles and Tailwind v4 theme
├── main.tsx               # Application entry point
└── vite-env.d.ts          # Vite and 3D asset type declarations
```

## 💻 Run Locally

```bash
git clone https://github.com/alizscripts/space-explore-site.git
cd space-explore-site
npm install
npm run dev
```

Then open the local development URL shown in your terminal.

### Scripts

```bash
npm run typecheck   # Run TypeScript checks
npm run build       # Build for production
npm run preview     # Preview the production build locally
```

## 🗺️ Roadmap

- [ ] Add screenshots and a preview GIF to this README
- [ ] Split `SolarSystem.tsx` into modular 3D scene and data files
- [ ] Connect the newsletter form to a real email service
- [ ] Add real screenshots/Open Graph preview image (`1200×630`)
- [ ] Add automated unit tests and ESLint configuration

## 🙏 Credits

<!-- Replace this comment with the exact source/license of the textures and images in public/textures/ (e.g., NASA, Solar System Scope, EHT, JWST). -->

- Built with open-source libraries including React, Three.js, React Three Fiber, Drei, Motion, Tailwind CSS, i18next, React Router, and Vite.

## 📌 About

Space Explore is my first major front-end project, focused on combining modern web development with interactive 3D graphics, animation, internationalization, and responsive design. It is actively being developed and improved over time.

## 📄 License

This project is licensed under the [MIT License](./LICENSE).

---

⭐ If you like the project, feel free to star the repo, explore the code, or use it as inspiration.