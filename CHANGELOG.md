# Changelog

## 0.1.0

- First release. Ports `pbakaus/impeccable` at
  `b5394650b94dbf5e6d03baa8765070bff6aa8d86` (skill 4.13.0, engine 0.1.34).
- Registers one skill, `impeccable`, with 46 reference playbooks and the engine
  launchers bundled verbatim.
- `rewriteLauncher()` maps the four upstream launcher spellings onto
  `bin/impeccable.mjs` at registration time; the tree on disk stays
  byte-identical to upstream, which is what `scripts/check.mjs` verifies.
- `bin/impeccable.mjs` forwards argv to `scripts/impeccable` (POSIX) or
  `scripts/impeccable.cmd` (Windows) without reimplementing the download,
  checksum or handshake logic.
- `node --test`: 8/8. Hash pin: 63 files.
