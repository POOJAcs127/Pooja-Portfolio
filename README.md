# Pooja J — Software Test Engineer Portfolio

Static portfolio built with HTML5, CSS3 and vanilla JavaScript only. No frameworks, no build step, no backend.
Open `index.html` in a browser.

## Add the profile photo (required)
No photograph was supplied, so the intro and hero show a clearly labelled placeholder.
Save the original photo as **`assets/images/pooja-profile.webp`** (4:5 portrait works best). It replaces the placeholder automatically.

## Structure
```
index.html
css/  style.css (tokens, base, buttons)  qa.css (expertise, process, lab, workspace)
      animations.css  responsive.css
js/   animations.js (intro, reveal, counters, button sweep)   qa-demo.js (expertise, process, tools)
      lab.js (responsive testing lab)   workspace.js (QA workspace)   main.js (nav, modals, typing, contact)
assets/ images/  icons/  resume/Pooja_Resume.pdf
```

## Design rules
- Solid `#18181B` page background everywhere — no background gradients, glows or particles.
- Rose accent `#F43F5E`; gradient is used for heading text only (solid fallback included).
- Primary buttons use `#E11D48` so white text meets WCAG AA contrast.
- `prefers-reduced-motion` is respected; the intro can be skipped and shows once per session.

## Honesty notes
- All lab, workspace and expertise demos are labelled samples. Test results come from real JavaScript checks against
  a sample app/site, which contains two deliberately seeded bugs (case-sensitive search, Esc not closing dialog).
- Project details only state what the resume supports.

## Contact form
There is no backend. “Send Message” opens the visitor’s email app (`mailto:`). To receive messages directly,
connect a service such as Formspree or EmailJS (needs an endpoint/key from the site owner).
