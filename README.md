# Happy Birthday Richa 🎂

A premium, mobile-friendly 3D birthday website for Richa (28 November 1997).

## Features
- **3D gift intro**: a WebGL gift box whose lid flies off in a burst of light and confetti
- **3D background**: floating balloons, gift boxes, gold hearts, sparkles and confetti that react to mouse, scroll and tilt
- **Live counters**: years, months, days, hours, minutes and seconds since 28 Nov 1997, plus a birthday countdown
- **3D photo carousel**: drag or swipe to spin, tap a photo to enlarge it
- **Interactive 3D cake**: 29 candles you can blow out, and relight
- **3D flip letter**: a sealed letter with a personal birthday message
- **Tilt wish cards** and a synthesised "Happy Birthday" tune (toggle at top right)

## Run
Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

Works on GitHub Pages too: Settings → Pages → deploy from the `main` branch.

## Customise
- Photos live in `images/`. Replace any file with your own photo, keeping the same file name.
- The letter text is in the `#letter` section of `index.html`.
- The date of birth is in `js/main.js` (`DOB`).

Built with three.js r128 and canvas-confetti. Photos from Unsplash.
