# Verona Modules Aspect

**API documentation: [iqb-berlin.github.io/verona-modules-aspect](https://iqb-berlin.github.io/verona-modules-aspect/)**

**Help for authors: [iqb-berlin.github.io/verona-modules-aspect/help](https://iqb-berlin.github.io/verona-modules-aspect/help/)**
— how the editor is used and what each element does, in German and English, one edition per full release of the editor.

Editor and player for Aspect units. Both applications share one code base and are built and
run separately. They are meant to be used in
[IQB-Studio](https://github.com/iqb-berlin/studio-lite) and
[IQB-Testcenter](https://github.com/iqb-berlin/testcenter-setup), and both conform to the
Verona API definitions: [Editor API](https://iqb-specifications.github.io/plugin-editor/),
[Player API](https://iqb-specifications.github.io/plugin-player/).

A build produces a **single HTML file** per module that carries the whole application —
that file is what a host system embeds.

## Documentation

| Where | What |
| --- | --- |
| [iqb-berlin.github.io/verona-modules-aspect](https://iqb-berlin.github.io/verona-modules-aspect/) | API documentation of everything under `projects/`, rebuilt from `develop` on every merge |
| [`…/help/<version>/de/`](https://iqb-berlin.github.io/verona-modules-aspect/help/) | Help for authors, a chapter per element and guides to using the editor, in German and English (`…/en/`), for every release since it exists. This is the address a host such as the studio links to; the source is `help/` |
| [`rules.md`](rules.md) | Binding conventions for this repository. Read before the first change |
| [`docs/version-history.md`](docs/version-history.md) | Which unit definition version a released editor or player writes |

### Test coverage

Published alongside the API documentation and rebuilt from `develop` on every merge. One page per
suite, and one over all of them — down to the single line of every file. The e2e part is the one
that can lag: its run is allowed to fail, and a merged page then carries the e2e report of an
earlier run, or none at all.

| Page | Whose coverage |
| --- | --- |
| [`coverage/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/) | **All suites at once**, unit tests and the e2e run together |
| [`coverage/by-project/common/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/by-project/common/) | The unit tests of `projects/common` |
| [`coverage/by-project/editor/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/by-project/editor/) | The unit tests of the editor application |
| [`coverage/by-project/player/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/by-project/player/) | The unit tests of the player application |
| [`coverage/by-project/editorModules/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/by-project/editorModules/) | The unit tests of `projects/editor/modules` |
| [`coverage/by-project/playerModules/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/by-project/playerModules/) | The unit tests of `projects/player/modules` |
| [`coverage/by-project/e2e/`](https://iqb-berlin.github.io/verona-modules-aspect/coverage/by-project/e2e/) | The Cypress suite |

**Why the parts are kept.** The merged page counts a line as covered as soon as any run reached it,
and it cannot say which one — that is what makes it the number for `projects/common`, which every
project uses and no single suite covers on its own. But reached is not the same as tested: a unit
test makes a claim about the code it covers, while an e2e run walks past a great deal of code
without claiming anything about it. Whoever reads a number to decide whether something still needs a
test should read the part, not the sum.

Locally, `npm run test:coverage` writes the five unit reports and merges them; `npm run e2e-coverage`
writes the e2e report first, and a merge run after it takes that in as well.

## Requirements

- **Node 24.20.0**, the version `.nvmrc` names and the checks in `.github/workflows/ci.yml` run
  on, down to the patch: it decides which npm writes and reads the lock file, and two
  npm builds do not accept each other's file. `nvm install && nvm use` in the repository is the
  whole setup, and `engines` names the pair again — `node 24.20.0`, `npm 11.19.0` — as a warning
  for a shell that missed it.
- **Chromium for Playwright**, because the unit tests run in browser mode:
  `npx playwright install chromium`.

Install with the lock file, which reproduces the exact dependency set:

```bash
npm ci
```

To change a dependency, edit `package.json` and apply the delta on top of the existing lock
file rather than regenerating it: a regeneration re-resolves every range and has raised
transitive versions, and with them the TypeScript errors of a build nobody had touched.
Then it is plain npm, because the version above is the one the checks run on:

```bash
npm install
npm ci --dry-run   # empties node_modules
npm ci
```

Both commands name six packages whose install scripts are "not yet covered by allowScripts" and run
them anyway: npm 11.19 announces a gate it does not yet close, and `npm install-scripts ls` offers
`approve` and `deny` without either being required. Of the six only Cypress needs its script — that
is where its binary comes from. The other five carry a prebuilt package for this platform: after
`npm ci --ignore-scripts`, `lmdb`, `msgpackr`, `@parcel/watcher` and `esbuild` all load and work,
and only Cypress' binary is missing.

What the pinned version is for is the one thing about a lock file that is not obvious: **which
optional peer dependencies it materialises is an opinion, and each npm build has its own.** A
file written by another build is not merely formatted differently — `npm ci` rejects it, naming a
package it wants and does not find. Measured on this tree (#1448): npm 11.6.2 leaves out
`@emnapi/*`, which 11.19.0 demands; 11.19.0 nests a `readdirp` that 11.6.2 does not want; npm 10
writes both plus seven `chokidar@5.0.0` copies, which is why its file is the one every build
accepts and why the lock file used to be written with `npx npm@10 install`. So whoever bumps
Node here rewrites the lock file in the same commit, and reviews what the new npm dropped. In
the current tree `npm ls` calls nine of those slots invalid, all the optional `chokidar` peer of
`@angular-devkit/core`, which the hoisted chokidar 3.6.0 now fills: nothing here asks that
package for a file watcher, and a build that did would get chokidar 3 rather than the error the
package raises when the peer is missing entirely.

## Getting started

With the dependencies installed, the shortest way to something on screen:

```bash
npm run start-editor-local   # http://localhost:4211
npm run start-player-local   # http://localhost:4212
```

Opened directly in a browser, both run **standalone** — they recognise that by
`window === window.parent` — and bring a control of their own, because no host system is there to
hand them a unit through the Verona API:

- **Editor:** a toolbar with *Unit laden* and *Unit speichern*, both working on a file on your disk.
- **Player:** a menu behind the three-dot button, with a field for the start page and one load entry
  per paging mode — *Blätter*, *Buttons*, *Scroll*, *Snap* — next to *Druck* and *Druck mit Ids*.

**The paging mode is chosen when the unit is loaded.** That is the setting to reach for when
reproducing something a mode carries: #1383 was a bug that showed in the snap mode and nowhere else.
Once a unit is loaded, the same menu switches the mode at runtime, releases the navigation targets,
reloads the unit including the state it holds, and jumps to a page.

The standalone mode is not a convenience at the edge. `saveUnit` in `e2e/support/commands.ts` clicks
the editor's *Unit speichern*, and 47 of the 51 spec files build their unit that way; 44 of them go
on to hand that file to the player with `loadUnit`, which posts it in through the Verona API. The
four that use neither never leave the editor.

Where to reach when you want to change something:

- `projects/common` — element models, migration, and the components both applications render
- `projects/editor`, `projects/player` — what only one of them has, application and feature modules

And before the first commit: [`rules.md`](rules.md). It is binding here, and its §12 to §14 answer
most of what a first change runs into.

## npm commands

### Develop

| Command | What it does |
| --- | --- |
| `npm run start-editor-local` | Serves the editor on http://localhost:4211 with rebuild on change |
| `npm run start-player-local` | Serves the player on http://localhost:4212 with rebuild on change |
| `npm run start-editor-e2e` | The same on http://localhost:4201, the address Cypress drives |
| `npm run start-player-e2e` | The same on http://localhost:4202, the address Cypress drives |

Both serve a development harness around the module, not a host system — how a unit gets in there is
what [Getting started](#getting-started) describes.

Why two pairs: Cypress carries 4201 and 4202 in its commands, and so do the instrumented builds
of `npm run e2e-coverage`. With the local pair on ports of its own, a server you started by hand
and a test run cannot take the port from each other (#1423).

### Test

| Command | What it does |
| --- | --- |
| `npm test` | All unit tests: the script tests first, they take seconds, then the five Vitest projects below, in this order |
| `npm run test:scripts` | `scripts/migration-steps.test.js`, `scripts/check-font-faces.test.js` and `scripts/help.test.js` — the migration scripts, the font face check of the build and the structure of the authors' help, with Node's own test runner |
| `npm run test:common` | `projects/common` — element models, migration, normalizer |
| `npm run test:player-modules` | `projects/player/modules` |
| `npm run test:editor` | `projects/editor/src` — editor application |
| `npm run test:editor-modules` | `projects/editor/modules` |
| `npm run test:player` | `projects/player/src` — player application |
| `npm run lint` | A check that every migration step is registered in `MigrationManager`, then ESLint over `projects/`, `e2e/` and the root configs |
| `npm run e2e` | Opens the Cypress UI for the end-to-end specs in `e2e/tests/` |
| `npm run e2e-headless` | Runs all specs headless |
| `npm run e2e-headless-simple` | Runs simple specs headless (`e2e/tests/simple/`) |
| `npm run e2e-headless-complex` | Runs complex specs headless (`e2e/tests/complex/`) |

**The end-to-end tests do not run as part of `npm test`.** They need both dev servers up on the
addresses Cypress drives: start `start-editor-e2e` and `start-player-e2e`, wait until both answer
— `ci.yml` uses `scripts/wait-for-dev-server.sh` for that — then run `e2e-headless`. For the
coverage of that run, `npm run e2e-coverage` does all of it against the instrumented builds.

### Build

| Command | What it does |
| --- | --- |
| `npm run build-editor` | Builds `dist/iqb-editor-aspect-<version>.html` |
| `npm run build-player` | Builds `dist/iqb-player-aspect-<version>.html` |

The version comes from `config.editor_version` / `config.player_version` in `package.json`.
`scripts/build.sh` also writes the supported unit definition range into the module metadata,
from `config.unit_definition_min_version` to `config.unit_definition_version`, and fails the
build if either substitution did not land. It also fails if the packed file declares a font face
twice (`scripts/check-font-faces.js`), since each declaration embeds its file once more.

### Documentation and coverage

| Command | What it does |
| --- | --- |
| `npm run docs` | Builds the Compodoc documentation into `dist/docs` (~9 s). Open `dist/docs/index.html` to read the state of your working tree; the published state of `develop` is at the link at the top |
| `npm run help-screenshots` | Takes the screenshots of the authors' help with the scenes in `e2e/help/` into `e2e/help-screenshots/`. Needs both e2e dev servers, like the end-to-end tests |
| `npm run build-help` | Builds the authors' help from `help/` and those screenshots into `dist/help`. Open `dist/help/de/index.html` |
| `npm run serve-editor-coverage` | Serves the editor instrumented for coverage collection |
| `npm run serve-player-coverage` | Serves the player instrumented for coverage collection |

### Change the unit definition

| Command | What it does |
| --- | --- |
| `npm run generate-migration <from> <to>` | Scaffolds a migration step and its spec, and registers the step in `MigrationManager` |

Whether a change needs a migration step at all is decided by `rules.md` §14 — a new property
with a default needs none, because the normalizer fills it in on load. Every change to the
stored definition gets a line in `docs/unit_definition_changelog.txt`.

## Repository layout

```
projects/common     element models, migration, shared components — used by both applications
projects/editor     editor application (src) and its feature modules (modules)
projects/player     player application (src) and its feature modules (modules)
e2e/tests           Cypress end-to-end specs
e2e/help            Cypress scenes that take the screenshots of the authors' help
help                the authors' help: one chapter per element type and language
scripts             build, release and generator scripts
docs                changelogs, release notes, version history
example_data        unit definitions the e2e tests load, and useful by hand
test-data           fixtures the unit tests load
```

`rules.md` §12 and §13 describe how a new component, pipe or directive is laid out and why
everything here is `standalone: false`.

## How work flows through this repository

```
issue → branch → /code-review → pull request → green checks → review → merge into develop → release to master
```

### Branches

This repository follows the
[Git Flow](https://nvie.com/posts/a-successful-git-branching-model/) branching model.

```
develop      all active development; the default branch and what pull requests target
master       the state of the most recent release; the release tags sit here
feature/…    branched off develop, merged back into develop after review
release/…    branched off develop to prepare one release, merged into master —
             where it is tagged — and back into develop
hotfix/…     branched off master for a fix that cannot wait for a release,
             merged into master and into develop
```

A branch name carries the issue it belongs to: `feature/1357-topic`.

**A release** is prepared on a `release/<version>` branch off `develop` and merged from there into
`master` first and into `develop` afterwards — two pull requests out of the one branch. The tag sits
on the merge commit on `master`, one tag for both modules — `editor/3.0.0+player/3.0.0`. What the
release branch carries: the two version numbers in `package.json` (`config.player_version` and
`config.editor_version` — the version stands nowhere else) followed by an `npm install`, and the
entries in `docs/release-notes-*.md`. The GitHub release for the tag is created as a draft with its
notes only. Pushing the tag starts `.github/workflows/release-files.yml`, which builds both modules
from the tag, attaches the two HTML files as soon as the checks on the tagged commit are green,
and only then publishes the draft — so nobody is notified of a release without its files.

Two merges out of the branch, rather than one route through `develop`, mean `master` receives exactly
the state the release branch froze while `develop` can move on meanwhile. They also mean `master` is
not an ancestor of `develop` afterwards, so a hotfix merged back into `develop` can meet conflicts —
in practice `package.json` and `docs/release-notes-player.md`, both of which carry a version number
per line.

**A hotfix** is branched off `master`, merged into `master` once it is verified, and merged into
`develop` as well — merged, not cherry-picked, so the fix stays one commit in the history instead
of two that later have to be told apart.

### From issue to merge

1. **Branch off `develop`**, named as above.
2. **Review before committing.** Once the change is finished and verified, run `/code-review` on
   the uncommitted diff — committed, that diff is empty and the review finds nothing. Then check
   `git status` for files the review left behind. The details are in `rules.md`, §19.
3. **Reference the issue in the commit subject**, e.g. `(#1357)`. Do **not** write
   `Closes #1357` in the pull request: it closes the ticket on merge and skips the board
   column the team works from. Referencing is fine, keywords are not.
4. **Open a pull request against `develop`.** A branch without an open pull request gets no
   checks at all — that is deliberate, see the comment in `.github/workflows/ci.yml`.
5. **The checks run on GitHub Actions** (`.github/workflows/ci.yml`). A pull request gets five
   jobs side by side, each on a machine of its own: `lint` (the migration registration check and
   type-aware ESLint), `build-modules` (`build-editor` and `build-player`, through
   `scripts/build.sh`), `test-unit` (the five Vitest projects, with coverage), `test-e2e-simple`
   and `test-e2e-complex` (both dev servers plus headless Cypress; a failing test gets a second
   attempt). A last job, `CI passed`, collects their results — it is the check branch protection
   requires. `master` runs the same. A merge into `develop` only builds the modules, since its
   tree is the one the pull request just passed, and a tag starts no run. A red job is repeated
   with *Re-run failed jobs* in the run; the server logs and screenshots of an e2e run are
   attached to it as artifacts. A pull request from a fork gets the checks too; for someone who
   contributes for the first time, a member with write access starts them with *Approve and run*.
   The comment at the top of `ci.yml` gives the reasons. Two more workflows stay outside this
   flow: one publishes the documentation after a merge, the other attaches the module files to a
   release and publishes it.
6. **Rebase when `develop` moves.** Branch protection requires an up-to-date branch, so once
   something else is merged, rebase onto `origin/develop` and force-push with
   `--force-with-lease`. A check result belongs to a commit, not to a pull request: after
   a rebase the previous green run no longer counts.
7. **Merge as a merge commit** once `CI passed` is green.
8. **Release** from a `release/…` branch into `master` and `develop`, as described above.

Tickets live on [project board 13](https://github.com/orgs/iqb-berlin/projects/13). A card
moves to *In Bearbeitung* when work starts and to *zu testen* once the fix is merged into
`develop`; a change that ships with its own end-to-end test goes to *Zu Veröffentlichen*
instead. *Review* means released and awaiting validation, not code-reviewed — a ticket stays
open until then and is closed in *Done & closed*.

## Supported browsers

Last Chrome version, last Firefox version and Firefox ESR, last two major versions of Edge,
Safari and iOS.

This is the support commitment, not a build configuration: the repository has no
`browserslist` entry, so Angular targets its own defaults.
