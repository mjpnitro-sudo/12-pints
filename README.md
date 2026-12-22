# 12 Pints of Christmas

A live pub crawl game: map, pint scores, acts of treason and stupid ways to order. Plain files, no build step, served by GitHub Pages.

Scores live in a free Firebase Realtime Database. The first time you open the site it walks you through connecting one, then gives you an invite link. Don't put the invite link in this repo: anyone who has it can edit scores and see shared locations.

Before kick-off the site shows a sign-up page. Every pint needs a second person to validate it. Acts of treason are in `dares.js`, grouped into five stages that get worse as the night goes on. The last stage, Spirits, is ghosts, not shots.

The damage report on the Scores tab draws the final scores, awards and worst crime as one picture to share. It's made on the phone and nothing is uploaded. When you change any file, bump the version in both `sw.js` and `VER` in `app.js` so open phones pick it up.
