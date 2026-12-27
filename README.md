<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="images/logo-on-light.svg">
    <img src="docs/logo.svg" alt="" width="56" align="absmiddle">
  </picture>
  Apollo 11:RE Code Map
</h1>

**An interactive map of the software that landed Apollo 11 on the Moon.**

### [🚀 Open the live map](https://sh4heer.github.io/Apollo-11-RE-Code_Map/)

[Features](#features) · [Run it locally](#run-it-locally) · [Reading the map](#reading-the-map) · [Edit and rebuild](#edit-and-rebuild) · [License](#license)

<a href="https://sh4heer.github.io/Apollo-11-RE-Code_Map/"><img src="images/code-map.jpg" alt="The code map: nine source files drawn as planets on a starry background, joined by colored arrows" width="800"></a>

Made by **Sh4hEeR**

</div>

Each planet is an original `.agc` source file, and each arrow is a dependency between two
files. Select a planet to read that file as plain-English pseudocode, with links to the
original lines on GitHub.

This version covers nine files from the lunar module's landing software (Luminary 099).

> [!NOTE]
> The pseudocode is a draft. It is simplified from the assembly and has not yet been
> reviewed line by line.

## The Apollo 11:RE Project

This code map is the first piece of the **Apollo 11:RE Project**. It may be updated over
time, and more projects are planned under the same name.

## Features

- **Read a file:** select a planet for its summary, its main routines as pseudocode, and
  the exact lines where it uses, or is used by, other files.
- **Inspect a dependency:** select an arrow to see every reference behind it.
- **Search:** find any file or routine by name.
- **Filter:** show or hide each type of dependency.
- **Learn the background:** hover over a dependency type or file color for its role in Apollo 11.
- **Move around:** drag planets or the whole map, and scroll to zoom.

Planets drift and arrows bend like springs. Everything stays still for visitors whose
system asks for reduced motion.

## Run it locally

You need Python 3. Run this from the project folder:

```bash
python -m http.server 8011 --directory docs
```

Then open <http://localhost:8011>.

> [!IMPORTANT]
> Opening `index.html` directly won't work, because the page loads its data over HTTP.

## Reading the map

### Planets

| Color | Files |
|---|---|
| 🟡 Yellow | Landing guidance |
| 🔴 Coral | Engine and throttle |
| 🔵 Blue | Operating system |
| 🟢 Green | Shared memory |

### Arrows

| Type | What it looks like in the source |
|---|---|
| **Subroutine call** | `TC` |
| **Jump / branch** | `TCF`, `BZF`, `BZMF` |
| **Cross-bank transfer** | `BANKCALL`, `IBNKCALL`, `POSTJUMP`, `USPRCADR`, or a stored code address |
| **Scheduled job / task** | The routine given to `WAITLIST`, `TWIDDLE`, `LONGCALL`, `NOVAC` or `FINDVAC` |
| **Interpreter call** | `CALL`, `GOTO`, `RTB` and branches in the interpretive language |
| **Shared memory** | A variable or constant defined in another file (hidden until you turn it on) |

<details>
<summary><strong>Known limits</strong></summary>

- Targets computed while the program runs (indexed jumps, or addresses held in a register)
  can't be found by reading the source, so they are not drawn.
- I/O channels are not counted as shared memory.

</details>

## Project structure

```text
├── docs/        The finished website (all that needs hosting)
├── pipeline/    Python scripts that turn the assembly into docs/data/data.json
│   └── summaries/   The pseudocode, one Markdown file per source file
├── tests/       Tests for the assembly parser
└── images/      Logos and the screenshot used in this README
```

The logo comes in three versions:

| File | Background |
|---|---|
| [`images/logo.svg`](images/logo.svg), [`images/logo.png`](images/logo.png) | Dark, built in |
| [`docs/logo.svg`](docs/logo.svg) | Transparent, for dark pages |
| [`images/logo-on-light.svg`](images/logo-on-light.svg) | Transparent, for light pages |

## Edit and rebuild

| To change | Edit | Rebuild? |
|---|---|:---:|
| Pseudocode and summaries | `pipeline/summaries/<program>/<file>.md` | Yes |
| A planet's icon or shape | The `icon:` and `body:` lines in that same file | Yes |
| Files on the map and their positions | `pipeline/slice.json` | Yes |
| Text shown when hovering over a key | `docs/js/key-info.js` | No |

Each `## NAME` in a summary must be a label in that source file. Once you have checked
the pseudocode, change `status: draft` to `status: reviewed`. Icons and shapes are listed in
[`node-icons.js`](docs/js/node-icons.js) and [`node-bodies.js`](docs/js/node-bodies.js).

<details>
<summary><strong>How to rebuild the data</strong></summary>

<br>

You need Python 3.10 or later and Git. There is nothing else to install.

1. Get the original source, at the exact version this map uses:

   ```bash
   git clone https://github.com/chrislgarry/Apollo-11
   git -C Apollo-11 checkout d2474c779319edc653d745d397222b99431ca57f
   ```

2. Run the tests, then build:

   ```bash
   python -m unittest
   python -m pipeline.build
   ```

The version is fixed so that line links on GitHub always match the source that was read.

</details>

<details>
<summary><strong>How to publish on GitHub Pages</strong></summary>

<br>

In the repository, go to **Settings → Pages**. Choose **Deploy from a branch**, then your
main branch and the `/docs` folder.

</details>

## Credits

- **Original source:** transcribed by [chrislgarry/Apollo-11](https://github.com/chrislgarry/Apollo-11)
  and the [Virtual AGC project](https://www.ibiblio.org/apollo/) (public domain).
- **Graph library:** [Cytoscape.js](https://js.cytoscape.org) (MIT, included in `docs/vendor`).

## License

Free to use, copy, change and share, including commercially, under the
[MIT License](LICENSE). **Credit is required:** keep the copyright and license notice in any copy.

If you publish something based on this project, please also credit it where people can see
it, for example:

> Based on Apollo 11:RE Code Map by Sh4hEeR

This license covers the code map itself. The original Apollo 11 source is in the public
domain, and Cytoscape.js keeps [its own MIT license](docs/vendor/cytoscape.LICENSE.txt).
