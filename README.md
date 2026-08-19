# CPS ENSI Interactive Portfolio

An immersive 3D website created for **CPS ENSI**, adapted from the original ITom portfolio project.

## Features

* Interactive 3D corridor navigation
* **OUR EVENTS** room with CPS event cards
* **THE GALLERY** room with floating photo monitors
* CPS event images and gallery photos
* Responsive gallery overlay
* CPS Facebook and Instagram links
* Custom CPS favicon and social preview image
* CPS-specific SEO metadata
* Deployment on Vercel

## Main Events

* Integration Day — 30 September
* First Camp — 14–15 November
* Second Camp — 10–11 April
* Tribute Day — 1 February

## Tech Stack

* React
* Vite
* Three.js / React Three Fiber
* GSAP
* WebGL
* Vercel

## Main Folders

```text
src/
├── components/
│   └── canvas/
│       └── rooms/

public/
├── textures/
│   ├── gallery/
│   └── entrance/
├── favico.png
└── og-image.jpg
```

## Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Deployment

The project is deployed on Vercel:

`https://cps-weld.vercel.app/`

## CPS ENSI

Facebook: `https://www.facebook.com/CPSENSI`

Instagram: `https://www.instagram.com/cps.ensi/`
