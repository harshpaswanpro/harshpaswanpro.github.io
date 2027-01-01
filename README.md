# Project gallery

My projects, as small worlds in glass flasks. You stand in a round store room at night. Pick a flask, read the question and its answer, then open that world.

**[▶ Open the room](https://harshpaswanpro.github.io/)** · **[See the plain list](https://harshpaswanpro.github.io/#list)**

[![A shelf of glass flasks, each with a small world inside](docs/preview.jpg)](https://harshpaswanpro.github.io/)

## What is inside

| Shelf | Projects | One to try first |
|---|---|---|
| Plants and energy | 9 | [Every bale differs](https://harshpaswanpro.github.io/every-bale-differs/) |
| Factory floor | 11 | [Stop the spindle](https://harshpaswanpro.github.io/stop-the-spindle/) |
| Stock and shipping | 11 | [Pump parts on time](https://harshpaswanpro.github.io/pump-parts-on-time/) |
| Kitchens and riders | 8 | [Ten minute kitchen](https://harshpaswanpro.github.io/ten-minute-kitchen/) |
| Customers | 12 | [Which desk?](https://harshpaswanpro.github.io/which-desk/) |
| Leads and ads | 9 | [Operator](https://harshpaswanpro.github.io/next-call-exchange/) |
| Cities and money | 12 | [Loan railway](https://harshpaswanpro.github.io/loan-railway/) |

Every project follows the same idea: one business question, a decision you make yourself, and an answer with a number. 32 of the 100 use real data. The others are simulations or practice data, and each one says so.

## How it is built

| Path | What it does |
|---|---|
| `web/data.json` | Title, question, answer and shelf of every project. The room, the list and this page read from it |
| `web/room.js` | The 3D room, written with three.js. Wood, tiles and brass are made in code |
| `web/main.js` | Turning, choosing a flask, search and filters |
| `docs/` | The finished page. `atlas.jpg` holds the pictures in the flasks |

```
npm install && npm run build
```

By Harsh Paswan, chemical engineering student at BIT Mesra.
