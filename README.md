<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/banner-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/media/banner-light.png">
  <img src="docs/media/banner-light.png" width="100%" alt="Perigee: a countdown that draws your deadline as an orbit">
</picture>

# Perigee

[![CI](https://github.com/zainkhan20078-spec/perigee/actions/workflows/ci.yml/badge.svg)](https://github.com/zainkhan20078-spec/perigee/actions/workflows/ci.yml)

A countdown lock screen in your browser. One trip around an ellipse runs from your start date to your deadline, and the deadline is perigee, the point closest to the planet. The shaded area shows exactly the share of time you have used, and the craft speeds up as the deadline nears.

**[Try it in your browser](https://zainkhan20078-spec.github.io/perigee/)**

<p align="center">
  <a href="docs/media/demo.mp4"><img src="docs/media/demo.gif" width="900" alt="Animated demo of Perigee. Select to watch the MP4 version."></a>
</p>

## Why an ellipse

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/equal-areas-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/media/equal-areas-light.png">
  <img src="docs/media/equal-areas-light.png" width="100%" alt="Diagram of Kepler's second law: in equal times, the line from the planet to the craft sweeps equal areas">
</picture>

Kepler's second law says that a line from the planet to an orbiting body sweeps out equal areas in equal times. Near the planet that line is short, so the body has to move fast to cover its share. Far away the line is long, so it moves slowly.

In Perigee the craft is slowest at the halfway moment and four times as fast at the deadline. When a quarter of the time has gone, a quarter of the ellipse is shaded.

To place the craft, [`src/orbit.js`](src/orbit.js) solves Kepler's equation, `M = E - e sin E`. Here `M` is the elapsed fraction of the orbit written as an angle, `e` is how stretched the ellipse is, and `E` is the angle that gives the craft's position. The test suite checks swept area against time to within 0.1%.

## Use it

Open the [live version](https://zainkhan20078-spec.github.io/perigee/), or run your own copy:

```bash
git clone https://github.com/zainkhan20078-spec/perigee.git
```

Then open `index.html` in a browser. There is nothing to install or build.

The [user guide](docs/guide.md) explains every part of the screen.

- **Set a deadline** with a name, date and time. It is saved in your browser.
- **Drag** the craft, or anywhere on the orbit, to preview another moment.
- **Click a milestone** in the list to move the preview there.
- **Live** returns to the present.
- **Themes:** Night, Dawn or Eclipse. Your choice is saved.
- **Keyboard:** the Preview slider works with the arrow keys.
- **Reduced motion:** if your system asks for it, the craft jumps into place without the opening sweep or gliding.

<p align="center"><img src="docs/media/set-deadline.png" width="700" alt="The dialog for setting a deadline"></p>

## Themes

| Night | Dawn | Eclipse |
| --- | --- | --- |
| ![Perigee in the Night theme](docs/media/night.png) | ![Perigee in the Dawn theme](docs/media/dawn.png) | ![Perigee in the Eclipse theme](docs/media/eclipse.png) |

<p align="center"><img src="docs/media/phones.png" width="900" alt="Perigee on phone-sized screens"></p>

## Inside

| File | Purpose |
| --- | --- |
| [`index.html`](index.html) | Page structure |
| [`src/styles.css`](src/styles.css) | Layout and themes |
| [`src/orbit.js`](src/orbit.js) | Ellipse geometry and Kepler's equation |
| [`src/countdown.js`](src/countdown.js) | Sample countdowns, time formatting and milestone states |
| [`src/app.js`](src/app.js) | Drawing, controls and saved settings |
| [`test/`](test) | Tests for the orbit and countdown logic |

With Node 22 or later, run the tests:

```bash
npm test
```

There are no runtime dependencies. The files in `src/` are classic scripts instead of ES modules, so double-clicking `index.html` works.

## Limits

- This is a web page. It does not replace a phone's real lock screen.
- It sends no notifications and plays no alarm.
- It keeps one custom deadline. A new one replaces the old one.
- Saved settings stay in that browser and do not sync between devices.
- A custom countdown starts when you create it. Its milestones are fixed at a quarter, half, three quarters and the deadline.
- The three built-in countdowns are sample data, set relative to when the page loads.
- The interface is in English, with British date formats.
- The typeface, [B612](https://fonts.google.com/specimen/B612), loads from Google Fonts. A system font is used offline.

## License

- **Individuals:** free to use, change and share for personal, non-commercial purposes under the [PolyForm Noncommercial 1.0.0](LICENSE).
- **Businesses:** ask for permission or buy a commercial license before using it. See [business use](COMMERCIAL-LICENSE.md).
