# Corporate Simulator

A satirical browser game about surviving at BS Inc., where work is the least useful thing you can do. For adults. It works on phones and computers.

The whole game is in `public`, plain HTML and JavaScript with nothing to build. Live at https://corporate-simulator.pages.dev

* `public/js/logic.js`: the rules, numbers and situations
* `public/js/cast.js`, `public/js/rig.js` and `public/js/scenes.js`: the characters and places
* `public/js/training.js`: the management training and the calls to IT
* `public/js/main.js`: buttons, meters, pop ups and the ranking on the screen
* `public/js/support.js`: donation addresses
* `functions/api/ranking.js`: the ranking of all players, needs a D1 database bound as `DB`
* `lib/hidden.js`: names to hide from the ranking
