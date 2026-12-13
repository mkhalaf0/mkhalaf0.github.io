# Majd Khalaf's portfolio

Personal academic website for [mkhalaf0.github.io](https://mkhalaf0.github.io/).

This is a static GitHub Pages site. No build step or package installation is required.

## Preview

From the repository directory, run:

```sh
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Editing

- `index.html`: biography, project photography, interactive lab diagram, selected research, publications, news, and experience.
- `styles.css`: responsive layouts, semantic theme colors, and motion.
- `theme.js`: early theme selection, before the page renders.
- `script.js`: exploded view, navigation, filters, clipboard feedback, accessible image dialog, and map.
- `conference-data.js`: conference locations and popup content.
- `assets/`: self-hosted Manrope fonts and Leaflet 1.9.4, with their licenses.

The page follows the system color preference until a visitor chooses a theme. CSS and JavaScript animations respect reduced motion. Native disclosures keep the long archive readable even without JavaScript.

The homepage pairs a portrait with project photographs in `assets/research/`. The navigation and favicon share the same custom lettering in `assets/mk.svg`. The interactive drawing in Lab illustrates a smart glasses concept. Project links point to the corresponding paper and its original figure. Dated updates live in News. Content reflects the December 11, 2026 CV (`CV_Khalaf_Majd_12_11_2026.pdf`). The MobiCom 2026 paper and the Drakon work-in-progress paper are published, and CapGaze is accepted to ACM SenSys 2027. The CapGaze title and four authors still follow the author-provided manuscript. Under-review entries use broad topic labels and omit identifying metadata and materials. Do not upload review manuscripts.

The interactive map uses standard OpenStreetMap tiles with visible attribution and normal browser caching. It requests tiles when the map enters the viewport. The conference list remains available if the map cannot load. See the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

## Checks

```sh
node --check script.js
node --check theme.js
node --check conference-data.js
git diff --check
```

Before publishing, check phone, tablet, and laptop sizes; both themes; the exploded view; project links with an active publication filter; the More menu; publication filters; citations; image dismissal; and conference popups. GitHub Pages serves the root directory; all asset paths are relative.
