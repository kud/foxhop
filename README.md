<img src="assets/brand/foxhop-banner.png" alt="Fox Hop: a red fox leaping across browser tabs to land on the one you want" />

<div align="center">


![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![npm](https://img.shields.io/npm/v/%40kud%2Ffoxhop-cli?style=flat-square&color=CB3837)
![Firefox](https://img.shields.io/badge/Firefox-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)
![Raycast](https://img.shields.io/badge/Raycast-FF6363?style=flat-square&logo=raycast&logoColor=white)
![MIT](https://img.shields.io/badge/licence-MIT-22C55E?style=flat-square)

**Focus a specific Firefox tab from anywhere on macOS.**

<a href="https://kud.io/projects/foxhop">Website</a> · <a href="https://kud.io/projects/foxhop/docs">Documentation</a> · <a href="https://www.npmjs.com/package/@kud/foxhop-cli">npm</a> · <a href="https://www.raycast.com/kud/foxhop">Raycast</a>

</div>

## Ecosystem

foxhop isn't a single CLI — it's one product with three surfaces, all sharing the same targets in `~/.config/foxhop/tabs.json`:

- **CLI + native host** (`@kud/foxhop-cli`) — the engine: focuses tabs, manages targets, and bridges macOS to Firefox over native messaging.
- **Firefox extension** — the in-browser half of the bridge; it receives a request from the native host and switches to the matching tab.
- **Raycast extension** — a launcher-native way to search, add, edit, and focus targets, plus generated per-tab hotkeys via `foxhop sync`.

Reach for whichever surface fits the moment — a global hotkey, a Raycast command, or the terminal — they all drive the same configuration.

## Features

- **Global hotkey focus** — jump to a specific Firefox tab from a global hotkey, Raycast command, or the terminal without touching the mouse
- **Config-driven** — declare the tabs you care about in `~/.config/foxhop/tabs.json`; nothing is hardcoded and the file is editable by hand, by the CLI, or from Raycast
- **Smart matching** — match tabs by hostname, prefix, exact URL, or full search; choose the recent, first, or pinned tab when several match
- **Opens if missing** — focuses the existing tab when it is already open, or opens it at the configured URL when it is not
- **Containers** — a target can live in a Firefox container, and `foxhop open <url> --container <name>` opens any URL in one
- **Two Raycast surfaces** — a manage-and-focus extension for searching, adding, and editing targets, plus generated per-tab hotkey scripts via `foxhop sync`

## Install

```sh
npm install -g @kud/foxhop-cli
foxhop install        # register the native messaging host with Firefox
```

Then install the Firefox extension:

- **Permanent** — install from [addons.mozilla.org](https://addons.mozilla.org/firefox/addon/foxhop/) — the signed, auto-updating listing.
- **Temporary (development)** — open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `webext/.output/firefox-mv2/manifest.json` after `npm install && npm run build -w webext`.

`foxhop paste` and `foxhop read` need access to page content, which the extension does not ask for at install. To use them, open Fox Hop's settings (toolbar button → **Settings**) and click **Grant** under **Page access**. Focusing tabs works without it.

## Usage

Targets live in `~/.config/foxhop/tabs.json`. Add one with `foxhop add` or by editing the file directly.

```console
$ foxhop focus chatgpt          # focus a saved target (foregrounds Firefox)
$ foxhop list                   # list saved targets   (--json for machine output)
$ foxhop tabs                   # list currently open Firefox tabs   (--json)
$ foxhop open https://example.com --container Personal   # open a URL in a Firefox container
$ foxhop add https://mail.google.com --title Gmail   # id: gmail (slug of the title)
$ foxhop edit gmail --url https://mail.google.com/mail/u/1   # change fields, never the id
$ foxhop remove gmail
$ git diff | foxhop paste chatgpt   # fill a text box on its tab (stdin, or the clipboard)
$ foxhop read notes --from "article" --last   # print text from its tab, without focusing it
$ foxhop sync                   # generate per-tab Raycast hotkey scripts
```

Set `FOXHOP_BROWSER` to override the default Firefox Nightly (e.g. `FOXHOP_BROWSER=Firefox`).

Target ids are the kebab-case slug of the title (`Notion Calendar` becomes `notion-calendar`), fixed when the target is created and never renamed. A taken id gets a `-2`, `-3` suffix instead of overwriting another target. Older configs migrate once on load (`bsky` titled Bluesky becomes `bluesky`); old names are not kept as aliases, so update saved `foxhop focus <name>` calls after upgrading. `foxhop edit <id>` changes any field but the id. Any change from the CLI, the popup or Raycast regenerates the Raycast scripts, and the popup shows each id with its script name. It also remembers favicons, so targets keep their icon when no tab is open.

## Development

```sh
# CLI
cd cli && npm run dev        # run from source via tsx
cd cli && npm test           # vitest suite

# Extension
cd webext && npm run dev     # launch Firefox Nightly with the extension loaded
cd webext && npm run build   # build into webext/.output/firefox-mv2
cd webext && npm run lint    # web-ext lint, on that build
cd webext && npm run zip     # package and sources archive, in webext/.output
```

The extension is built with [WXT](https://wxt.dev) (Node 22 or later); `webext/wxt.config.ts` holds its manifest and `webext/package.json` its version. To rebuild the published package from the sources archive, unpack it and run, from its root:

```sh
npm ci
npm run zip -w webext   # webext/.output/foxhop-extension-<version>-firefox.zip
```

### Popup preview

The real popup runs on fixture data in a plain web page. From the repo root:

```sh
npm run preview -w webext   # builds, serves and opens /preview/
```

`webext/preview/` renders the popup once per fixture in `preview/fixtures/`, light and dark, plus the options page light and dark. `browser-shim.js` stands in for the `browser` API; clicks change state in memory only and writes are logged to the console. `vercel.json` builds and hosts the same pages.

## Updating the AMO listing

The public add-on page (name, summary, description, icon, screenshots) is managed
from `webext/amo/listing.json`, plus `assets/icons/foxhop-128.png` for the icon and
`webext/amo/screenshots/` for previews (see the README there).

```sh
npm run amo:listing              # dry run: diff against the live listing, send nothing
npm run amo:listing -- --apply   # send the changes to AMO
npm run amo:listing -- --only=listing --apply   # restrict to listing, icon and/or previews
```

The repo's script wires in the foxhop inputs (`--listing`, `--guid`, `--icon`,
`--screenshots`, also settable via `AMO_LISTING`, `AMO_GUID`, `AMO_ICON`,
`AMO_SCREENSHOTS`), and the work is done by [`@kud/amo-cli`](https://kud.io/projects/amo-cli).
Sending needs `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET` in the environment (the
JWT issuer/secret from
[AMO's API credentials page](https://addons.mozilla.org/en-US/developers/addon/api/key/)).
The dry run needs no credentials. The `AMO listing` workflow offers the same as a
manual run: dispatch it with `apply` on for a real send, off for a dry run.

📚 **Full documentation → [foxhop/docs](https://kud.io/projects/foxhop/docs)**
