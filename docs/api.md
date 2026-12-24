# API

- [createReader](#createreader)
- [Progress messages](#progress-messages)
- [Errors](#errors)
- [Bundlers](#bundlers)
- [Node](#node)

## createReader

```js
import { createReader } from 'shelfreader'

const reader = createReader({ base: '/shelf-1/' })
```

| Option | |
|---|---|
| `base` | Folder filled by `npx shelfreader copy`, ending with `/`. Required |
| `catalogue` | Names the books: the value printed by [`npx shelfreader pack`](catalogue.md) |
| `remote` | Address of a [catalogue server](catalogue.md#on-a-server) |
| `cache` | Name under which files are kept on the device. Default: `'shelfreader'` |

> [!IMPORTANT]
> Files stay on the device under the name of the folder. When one of them changes, for instance after an update, use a new name: `shelf-2`, `shelf-3`…

| Method | |
|---|---|
| `read(file, on)` | Reads a photo (a `File` or `Blob`) and calls `on` with [progress messages](#progress-messages) |
| `warm(force)` | Gets ready before the photo is taken. A first download waits for the photo unless the device reports Wi-Fi, or `force` is true |
| `stop()` | Gives up on the current photo |

`read` resolves when every spine was looked at once. Doubtful ones then get a second look, and messages continue until `done`.

## Progress messages

```js
await reader.read(file, (m) => {
  if (m.step === 'spines') draw(m.spines)
  if (m.step === 'book') show(m.i, m.book?.title ?? m.text, m.sure)
})
```

In order:

| `step` | Comes with |
|---|---|
| `photo` | `blob`, a light copy to display, and `w`, `h`, the size that outlines refer to |
| `load` | `part`: download progress, 0 to 1 |
| `find` | `part`: search progress, 0 to 1 |
| `spines` | `spines`: a list of `{ q, found, cover }` |
| `book` | One spine was read, see below |
| `first` | Every spine was looked at once |
| `book` | Again, for spines whose answer changed or got a second look |
| `done` | Nothing more will come |

**A spine:** `q` is its outline, `[x0,y0, x1,y1, x2,y2, x3,y3]`. `cover` is true for a book showing its front. `found` is false for text outside any outline.

**A book:**

| Field | |
|---|---|
| `i` | Position in `spines` |
| `text` | The letters read |
| `book` | `{ title, author, series, volume, isbn }`, or null when no book fits |
| `sure` | True when you can show the book without asking |
| `others` | Other candidates |
| `also` | A second book in the same outline, as `{ book, sure }` |
| `hint` | The line read best, handy to start a search with |
| `more` | True when a second look will follow |

> [!NOTE]
> Always replace the previous answer for `i`, even when `book` becomes null: comparing the whole shelf can correct an earlier guess.

## Errors

`read` rejects with a `ShelfError`. Its `code` is one of:

| `code` | |
|---|---|
| `unreadable` | The file is not a picture |
| `small` | One side is under 300 pixels |
| `offline` | It failed while the device was offline, usually during the first download |
| `failed` | Anything else |

## Bundlers

shelfreader starts module workers with `new URL('./worker.js', import.meta.url)`, which Vite and webpack 5 understand. Vite needs:

```js
// vite.config.js
export default {
  optimizeDeps: { exclude: ['shelfreader'] },
  worker: { format: 'es' },
}
```

npm 12 refuses packages from GitHub by default. To let `npm ci` install shelfreader too, add `allow-git=root` to your project's `.npmrc`.

## Node

`shelfreader/core` holds the same steps without the browser. [`bench/node.mjs`](../bench/node.mjs) is a complete example of 30 lines, with `onnxruntime-node` and `sharp`.
