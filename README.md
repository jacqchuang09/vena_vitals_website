# Vēna Vitals — Website

Marketing site for Vēna Vitals: a soft, skin-worn capacitive sensor for continuous,
cuffless blood-pressure monitoring.

Static single-page site — no build step.

## Run locally

```bash
python3 -m http.server 8099
# then open http://localhost:8099
```

## Structure

```
index.html            # all sections (hero, mission, technology, product,
                       # features, clinical evidence, FAQ, contact, footer)
assets/css/styles.css  # design system + responsive + interactions
assets/js/main.js      # nav, cursor glow, interactive monitor/app, charts, form
assets/img/            # logo, icon, and inline SVG device/sensor graphics
```

## Notes

- Fonts load from Google Fonts (Orbitron, Space Grotesk, Space Mono).
- Interactions respect `prefers-reduced-motion`.
- Clinical figures and device UI mirror the company's own materials.
