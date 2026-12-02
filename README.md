# impeccable-dsh

The [Impeccable](https://github.com/pbakaus/impeccable) design skill for DeepSeek Harness — one
skill, 46 reference playbooks, and the engine launcher wired to a path that actually resolves
inside a bundle.

```
/impeccable            # context-aware menu of the 24 design commands
```

## What it is

A design vocabulary for a coding agent. It gives the model a stance (award-winning design
director, production-grade code, a point of view), a quality floor, and 24 playbooks:

| Category | Commands |
|---|---|
| Build | `shape` `init` `document` `extract` |
| Evaluate | `critique` `audit` |
| Refine | `polish` `bolder` `quieter` `distill` `harden` `onboard` |
| Enhance | `animate` `colorize` `typeset` `layout` `delight` `overdrive` |
| Fix | `clarify` `adapt` `optimize` |
| Iterate | `live` `generate` |

The engine adds what prose cannot: rendered screenshots at shipping sizes, a design detector that
runs after UI edits, and drift checks against `PRODUCT.md` / `DESIGN.md`.

## Install

```sh
plugin_manager install_bundle  # target = this directory
```

Nothing else. The engine binary is fetched and checksum-verified by the upstream launcher on first
use — no Node package, no global install, no API key.

## Prerequisite

Network access on first run (one ~10 MB download, verified against
`skills/impeccable/scripts/engine-checksums.txt`). Offline, the skill degrades along its own
documented path: read `PRODUCT.md` and `DESIGN.md` directly and continue without the engine.

## Layout

```
index.js              registers the skill; rewrites the launcher path in memory
bin/impeccable.mjs    picks scripts/impeccable or impeccable.cmd by platform
skills/impeccable/    verbatim upstream tree (SKILL.md, reference/, scripts/)
scripts/check.mjs     hash pin against UPSTREAM.md
```

## Notes

- The vendored tree is byte-identical to upstream; `UPSTREAM.md` records the commit and the
  SHA-256 of all 63 files. `scripts/check.mjs` fails when either side drifts.
- Upstream is Apache-2.0; the license and NOTICE travel with the bundle.
- `/impeccable hooks on` writes a hook into your project. It is never enabled automatically.
