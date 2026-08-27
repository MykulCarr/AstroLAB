# Vendored third-party libraries

Anything in here is a copy of someone else's code, served from this origin so
the browser never talks to a third-party CDN. See the "Privacy posture" section
of `CLAUDE.md` for why that matters.

## d3-celestial-0.7.35

The star chart on `/sky`. Copied verbatim from the npm package
`d3-celestial@0.7.35` (MIT — `LICENSE` is included alongside it):

| Copied from the package | To |
| --- | --- |
| `celestial.min.js`, `celestial.css` | the folder root |
| `lib/{d3.min,d3.geo.projection.min,d3.geo.zoom,d3-queue,topojson.min}.js` | `lib/` |
| nine data files (below) | `data/` |

`celestial.js` requests **all nine** data files unconditionally, whatever the
config says — so all nine have to be here or the console fills with warnings:
`mw.json`, `constellations.json`, `constellations.borders.json`,
`constellations.lines.json`, `stars.6.json`, `starnames.json`,
`dsos.bright.json`, `dsonames.json`, `planets.json`. The larger catalogues
(`stars.8`, `stars.14`, `dsos.6`, `dsos.20`) and the `.cn` culture variants are
deliberately not copied — nothing asks for them.

The version is in the **folder name** on purpose: `_headers` serves this path as
`immutable`, which is only honest if the path changes when the contents do.

### To upgrade

```sh
curl -sL https://registry.npmjs.org/d3-celestial/-/d3-celestial-<version>.tgz | tar -xz
```

Copy the same files into `assets/vendor/d3-celestial-<version>/`, then update the
seven paths in `sky.html`, the `datapath` in `assets/sky.js`, and the
`/assets/vendor/*` rule in `_headers` if the folder name changed.
