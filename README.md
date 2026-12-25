<h1 align="center">shelfreader</h1>

<p align="center">
  <b>One photo of a bookshelf in. The list of books out.</b><br>
  Runs entirely on the device: no server, no API key, and the photo never leaves the phone.
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licence: Apache 2.0" src="https://img.shields.io/badge/licence-Apache_2.0-257de0"></a>
  <img alt="Networks: 12 MB" src="https://img.shields.io/badge/networks-12_MB-257de0">
  <img alt="Runs in browsers, web views and Node" src="https://img.shields.io/badge/runs_in-browser_·_web_view_·_Node-257de0">
</p>

<p align="center">
  <img alt="A shelf of 14 programming books. shelfreader outlines each spine, then lists the 14 titles and authors one by one" src="docs/images/demo.webp" width="100%">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#how-it-compares">Comparison</a> ·
  <a href="docs/api.md">API</a> ·
  <a href="docs/catalogue.md">Catalogues</a>
</p>

- **Private.** The photo is read where it was taken, and reading works offline once the files are downloaded.
- **Free.** No cost per photo, however many you read.
- **Small.** Two networks of 6 MB each, included in this repository.
- **Accurate.** Reads about as many titles as Claude Haiku 5.5 on [our test photos](#how-it-compares).

## Quick start

shelfreader is not on npm yet, so install it from GitHub:

```sh
npm install --allow-git=root github:volnt/shelfreader
npx shelfreader copy public/shelf-1
```

The second command puts the networks and their engine in your site's public folder. Each visitor downloads these 27 MB once.

```js
import { createReader } from 'shelfreader'

const reader = createReader({ base: '/shelf-1/' })

input.onchange = () => reader.read(input.files[0], (m) => {   // input: an <input type="file">
  if (m.step === 'spines') console.log(m.spines.length, 'spines found')
  if (m.step === 'book') console.log(m.i, m.text)             // the letters read on spine number i
})
```

Spines arrive first, then each text as soon as it is read, so you can draw the results live. Using Vite? Add [two lines of config](docs/api.md#bundlers).

**Just want to try it on a photo?** From a clone of this repository:

```sh
npm install && node bench/node.mjs photo.jpg
```

## How it works

![Three spines, the letters read on each with a few mistakes, and the right book named](docs/images/how-it-works.png)

1. **Find.** A first network outlines spines, front covers and lines of text.
2. **Read.** A second one reads the letters. Some come out wrong or in the wrong order.
3. **Name.** With a [catalogue](docs/catalogue.md), the letters are matched to a real title, author and ISBN.

Step 3 is optional, and you bring the list of books. Without one, you get the letters. In the pictures on this page, the catalogue holds the books shown, and the photos are among those used to tune shelfreader.

## It copes with real shelves

![Books stacked in piles, thin spines, a dark shelf lit by a flash, and loose books showing a cover, with the outline of every book named](docs/images/gallery.jpg)

Each answer says whether it is **sure**. Show those as found, and ask the user about the others.

It still struggles with decorated lettering, reflections, half-hidden spines and letters under about 12 pixels high. It reads the Latin alphabet only, and was made for French and English books.

## How it compares

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/compare-dark.svg">
  <img alt="Price for 1,000 photos, time a photo, titles read. shelfreader: free, 3.0 s, 77 %. Claude Opus 5.6: $42, 7.3 s, 94 %. Claude Opus 5.5: $58, 14.0 s, 87 %. GPT-6.1 Terra: $8.1, 16.9 s, 84 %. Claude Sonnet 5.5: $20, 5.9 s, 80 %. Claude Haiku 5.5: $2.1, 12.2 s, 71 %" src="docs/images/compare-light.svg" width="100%">
</picture>

Best in each column in blue. Measured on 23 public photos holding 711 books, without a catalogue. Every cloud model ran at **medium** thinking effort.

\* Claude Opus 5.6 also typed the lists of books it is scored against. Counting only the titles another reader confirms, it still reads 94 %.

- **Speed** is on an Apple M1 Max, in Node. In Chrome on the same machine, a photo takes 4.8 s, and the first titles come sooner. Phones are slower and not measured yet.
- **Accuracy** is on photos shelfreader had never seen, nor any other by the same photographers. One of them holds a third of the books: on the average photo, shelfreader reads 84 % and Claude Haiku 5.5 reads 86 %.

### Price, speed and size against accuracy

shelfreader is on the **Pareto front** all three times: no reader we tried reads as many titles for less money, in less time or with a smaller download. Some free ones are faster or smaller, and read fewer titles.

![Three graphs of titles read. Against the price of 1,000 photos, the front goes from shelfreader, free, 77 %, to GPT-6.1 Terra, $8.1, 84 %, and Claude Opus 5.6, $42, 94 %. Against time per photo, the front goes from PP-OCRv6 tiny, 60 % in 0.8 s, and small, 71 % in 2.0 s, to shelfreader, 77 % in 3.0 s, then the paid Claude Sonnet 5.5 and Opus 5.6. Against download size, it goes from Apple Vision, built in, 56 %, and PP-OCRv6 tiny, 6 MB, 60 %, to shelfreader, 12 MB, 77 %. Qwen3.5-0.8B, 1.75 GB, reads 30 %](bench/pareto.svg)

[Method, limits and all 15 readers](bench/README.md)

## Documentation

| | |
|---|---|
| [API](docs/api.md) | Options, progress messages, errors, bundlers, Node |
| [Catalogues](docs/catalogue.md) | Name the books, from a file or from a server |
| [Benchmark](bench/README.md) | Results, method, and how to run it again |
| [Model card](MODEL_CARD.md) | The two networks: inputs, training, weaknesses |
| [Training](training/README.md) | Make the networks yourself |

The most useful contribution is a photo of a shelf under a free licence, with the list of its books.

## Licence

Code and networks are under [Apache 2.0](LICENSE). The letter reader derives from PP-OCRv6 by the PaddlePaddle authors ([NOTICE](NOTICE)).

Photos on this page: [K.lee](https://commons.wikimedia.org/wiki/File:Programming_language_textbooks.jpg) (public domain), and, cropped and drawn on, under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/): [Steve Jurvetson](https://commons.wikimedia.org/wiki/File:Bookshelf@work_(4239651).jpg), [Ajay Suresh](https://commons.wikimedia.org/wiki/File:Bookshelf_(49790583186).jpg), [Catherine from Australia](https://commons.wikimedia.org/wiki/File:My_Bookshelf..._(6150309632).jpg) and [Paul Sableman](https://commons.wikimedia.org/wiki/File:Books_on_the_Sidewalk_(29316184780).jpg). Everyone else is in [CREDITS.md](CREDITS.md).
