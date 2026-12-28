# Ananthu & Jishila — Wedding Invitation

Complete, buildless HTML/CSS/JavaScript source of the published version 15.

Live site: https://ananthu-weds-jishila.sociabledace32.chatgpt.site

## Run locally

Open `index.html` in a browser, or (recommended) serve the folder with a local HTTP server.

If Python is installed, open a terminal in this folder and run:

```sh
python -m http.server 8000
```

Visit http://localhost:8000. No npm installation or compilation is necessary.
Internet access is needed to load the Google Maps iframe.

## Project files

- `index.html`: invitation sections, ceremony and reception details, bilingual text, map, gallery and RSVP.
- `style.css`: responsive design, flower cursor, gate, floral scratch card and layout.
- `script.js`: GSAP entrance and scrolling, language switch, music, countdown, gallery and RSVP.
- `assets/`: all photos, decorative artwork, uploaded wedding track, local fonts, GSAP and ScrollTrigger.

The audio begins on a user gesture, subject to browser playback policies. The RSVP demonstration stores responses in each visitor's browser only; it does not transmit them to the couple. To collect responses centrally, connect a backend before relying on RSVP submissions.

To deploy elsewhere, upload these files to a static web host. Keep all paths and the assets folder together. The original Sites project, credentials and Git history are intentionally not included in this portable copy.
"# ananthu-weds-jishila" 
