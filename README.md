# FARE • Astra

Experimental bilingual portfolio for an independent editor and motion designer.
[English](https://fareeditor.github.io/portfolio-astra/) and
[Russian](https://fareeditor.github.io/portfolio-astra/ru/) are separate
prerendered documents. Both carry a noindex directive.

## Local development

Use Node 24 and run these commands from the repository root.

```sh
cd site
npm ci
npm test
npm run dev
```

For a reproducible offline preview of the Pages build after installing packages:

```sh
FARE_OFFLINE=1 VITE_BASE_PATH=/portfolio-astra/ npm run build
VITE_BASE_PATH=/portfolio-astra/ npm run preview
```

Visit the printed URL, including its project path. Remove FARE_OFFLINE to
refresh from the two public JSON endpoints. Remove VITE_BASE_PATH to serve
from the origin root.

## Publishing and isolation

Only [the Pages workflow](.github/workflows/pages.yml) publishes this experiment.
A push to main or a manual run on main tests and builds the site, verifies both
documents and uploads only site/dist. The source in GitHub Pages settings is
GitHub Actions. There is no custom domain, Worker deployment, form endpoint,
analytics integration or production credential in this build. Mail and social
links open the visitor's own client. The clipboard action only copies the address.

The inherited GitLab pipeline and the three Worker directories are outside
this deployment. The build reuses the data schema in content-worker/src/schema.js.
Keep site/src/formOptions.js for the inherited admin project.

## Content changes

- site/scripts/static-snapshot.mjs reads /data/static.json and /data/hot.json
  from the public fareeditor.com host once per build. A transport failure
  selects both bundled public snapshots in site/content. Invalid responses
  fail validation. Set STATIC_DATA_URL and HOT_DATA_URL to test other sources.
- site/src/portfolio.js adapts the validated records at build time. Each locale
  receives just its presentation data. Refresh the preview with a manual workflow
  run after editing the CMS. The checked-in copies are a separate fallback.
- Five existing cuts have short bilingual titles, production notes and selected
  stills. These overrides require matching slugs and YouTube IDs. Replacing a
  video selects the CMS text and thumbnail. The T-Business pre-roll uses only
  the first 40 seconds of a longer upload. Public contact status, project
  membership, the comparison switch, testimonials and statistics come from
  the snapshot. About copy and navigation live in the frontend.
- Selecting a work opens a native dialog and mounts one privacy-enhanced
  YouTube embed. Direct links remain in the prerendered page. Hovering over
  a preview requests three more stills. Touch scrolling and buttons work
  independently of that enhancement.
- The two silent comparison clips use local 960×540 H.264 encodes of the
  original 48.12-second pair. The posters show 30.36 seconds. Chapter timing,
  local files and captions are gated by both source hashes in BeforeAfter.jsx.
  A new pair uses its CMS URLs until new stills and cues are prepared.
- The orbital illustration is a deterministic texture with an SVG trajectory.
  Run node scripts/render-disk.mjs from site with FFmpeg and libwebp available
  to regenerate the prints. This optional step is separate from the build.
  The custom wordmark and small mark live in Identity.jsx.
- [COPYRIGHT](COPYRIGHT) describes the rights to site code, brand, fonts and
  client material. The public snapshots and portfolio media are reserved content.
