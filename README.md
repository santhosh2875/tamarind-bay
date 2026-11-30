# TAMARIND BAY · Villa resort, South Goa

A site for a small villa resort. You pick a villa on a picture of the bay, open its cutaway plan,
and walk through its rooms by clicking the dots on the plan. There are two kinds of villa — three
Beach Villas on the sand and two Hill Pool Villas up in the palms — plus a few places on the bay
(the restaurant, the spa, the jetty) that show a note when you click them.

Tamarind Bay is a demo. The resort, its rates and the contact details are invented.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Run it
```bash
python -m http.server 5191
```
Then open http://localhost:5191.

## Edit it
Everything the site says is in `config.js`: the resort's facts, the two villa types with their
rates and rooms, and the other places on the bay.

Positions are in percent of the picture they sit on: `pins`/`spots` are where a villa or place is
on the picture of the bay, and `dot` is where a room is on the villa's cutaway. To find a position,
open the site with `?place` at the end of the address and click on the picture; the numbers appear
in the corner.

## Media
`assets/bay/` holds the picture of the bay, the two villa cutaway plans, and one picture per room
named `<villa id>-<room id>.jpg` (for example `beach-living.jpg`).

## Files
```
index.html      all sections
styles.css      all styles
config.js       all the content
app.js          villa picker, plans and room viewer
guide.html      how the pictures were made
```
