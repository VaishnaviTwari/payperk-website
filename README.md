# PayPerk website

Static site: plain HTML, CSS and JavaScript. No build step.

## Run
Open `index.html` in a browser, or serve the folder:
    python3 -m http.server 8000   (then visit http://localhost:8000)

## Structure
- index.html: all sections (Home, Approach, Services, Experience, Stories, About, Contact)
- css/styles.css: design tokens (:root), layout, responsive rules
- js/main.js: nav, scroll timeline, dashboard tabs, contact form
- assets/hero.jpg: hero photograph (replace with final campaign art)

## To finish before launch
1. Contact form: submitting opens an email draft addressed to `support.payperk@gmail.com`. The visitor's email application must be configured to send the message.
2. Fill in the five service descriptions (PerkFolio, PerkPath, PerkGuide, PerkTrack, PerkReturns).
3. Add Privacy Policy and Terms text (links currently open a placeholder dialog).
4. Add verified client stories; replace the "coming soon" placeholder.
5. Add photography for the six spending-category tiles.
6. Dashboard figures are fictional and labelled as illustrative; keep that label.
