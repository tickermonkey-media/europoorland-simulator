# t-monkey.com

The website of T-Monkey Media, with the games under it.

* `public/`: the website.
* `build.sh`: copies the games next to it, as `/europoor-simulator/`, `/corporate-simulator/`, `/Neoborboni/` and `/europoor-calculator/`.
* `functions/`: the rankings of the games. Same code and same databases as the first addresses (pages.dev).
* `functions/api/contact.js` and `contact-mail/worker.js`: the contact form. The address it writes to is a secret kept at Cloudflare, never in this repository.

The first addresses stay online. They check that this site answers (`here.txt`), hand over the player's saved records and send the player here. If this site does not answer, the game simply runs at the first address.
