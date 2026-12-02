# Upstream

- Repository: https://github.com/pbakaus/impeccable
- Commit: `b5394650b94dbf5e6d03baa8765070bff6aa8d86`
- Commit date: 2026-12-02T09:31:48+05:00
- Commit subject: Fix: a late Steer reply no longer disturbs a newer steer or misrecords its outcome (#1715) (#1776)
- Skill version: 4.13.0 (frontmatter), engine 0.1.34 (`skills/impeccable/scripts/VERSION`)
- License: Apache-2.0, © Impeccable (see [UPSTREAM-LICENSE.md](UPSTREAM-LICENSE.md) and [UPSTREAM-NOTICE.md](UPSTREAM-NOTICE.md))

## Copied verbatim

```
skills/impeccable/     SKILL.md
skills/impeccable/reference/   46 files
skills/impeccable/scripts/     VERSION command-metadata.json engine-checksums.txt
                               impeccable impeccable.cmd live-browser*.js
                               modern-screenshot.umd.js data/{font-index*.json}
```

The tree is byte-identical to upstream's `.dsh/skills/impeccable/` — with one
deliberate exception. Upstream's own `.gitattributes` says `*.cmd text eol=crlf`,
so `scripts/impeccable.cmd` is stored as CRLF in the working tree even though its
blob is LF. Verified against the git blobs: **60 of 61 files hash-match their
upstream blob exactly; `impeccable.cmd` matches the checkout rule instead.** A
batch file with LF endings breaks in `for /f` and `goto` in ways that are not
worth debugging, so the CRLF stays and the pin records it.

The `.gitattributes` file marks the tree `-text`, so a Windows checkout does not
rewrite a byte and the hashes below reproduce on every platform. Getting this
wrong is not hypothetical: the first pin of `godogen-dsh` recorded CRLF bytes and
every Linux CI run failed until the tree was normalised.

The 917 MB repository is not vendored: only the `.dsh/skills` subtree is
checked out (`git sparse-checkout set .dsh`), which is what the skill needs.

## Written here

- `index.js` — rewrites the launcher path at registration time, **in memory
  only**. Nothing on disk changes, so the pin stays meaningful.
- `bin/impeccable.mjs` — picks `scripts/impeccable` or `scripts/impeccable.cmd`
  by platform and forwards argv. It deliberately contains no download,
  checksum or handshake logic: that lives in the upstream launchers.

## Why the path has to be rewritten

Upstream ships the skill in DSH layout already, but the body hardcodes
`.dsh/skills/impeccable/scripts/impeccable <verb>`. That resolves only when the
project-level skill directory is scanned — and in this profile the
`skill-filesystem` provider is inactive (see `PLAN.md` 探测结论 0.1). Installed
as a bundle, the path points at a directory that does not exist, so every
launcher call would fail before the engine was ever consulted.

`rewriteLauncher()` maps the four spellings upstream uses
(`.dsh/.../impeccable`, `.dsh/.../impeccable.cmd`, `<skill-base-dir>/...`,
and the bare scripts directory) onto `node bin/impeccable.mjs`. The 46 files
under `reference/` are read from disk and keep the upstream text, so the
registration preamble states the same mapping once for the whole skill.

## Syncing

```sh
git -C _research/impeccable fetch --depth 1 origin main
git -C _research/impeccable checkout FETCH_HEAD
rm -rf impeccable-dsh/skills/impeccable
cp -r _research/impeccable/.dsh/skills/impeccable impeccable-dsh/skills/impeccable
node scripts/check.mjs --update
git -C _research/impeccable rev-parse HEAD   # update the commit line above
```

Never edit the copied tree in place: the change is lost on the next sync and
the pin fails CI. Upstream accepts fixes in its own repository.

## Known limitations

- **First run needs the network.** The launcher downloads the platform engine
  once (~10 MB) and verifies it against `scripts/engine-checksums.txt`. Offline,
  the skill's own "Launcher unavailable" branch applies: read `PRODUCT.md` and
  `DESIGN.md` directly and continue without the engine.
- **The `hooks` command installs a project hook.** `/impeccable hooks on` writes
  into the user's project, which is outside what a bundle should do silently.
  `docs/DETAIL.md` documents it; nothing enables it by default.
- **`live` / `generate` open a browser.** They drive the upstream live-browser
  bundle, not DSH's browser tools. They work, but they are a second browser.

## Hashes

<!-- hashes:begin -->
```
fa91f07840120d55f05a43a1224bb7e6f7f12e2edda1c5623cfa25775c4534a5  skills/impeccable/SKILL.md
ea9dfb9576f5f6566d488e3f2b9b3770e974e2b4b05d6e69724898f1e16845dd  skills/impeccable/reference/adapt.md
acbeecbcbf6558d438ed4aec6b85027d72587bf181b8ae12d4dfbe8dce62e9a5  skills/impeccable/reference/adapt.native.md
43780abcf10ac12a569d98001ae38af2b337727a0f7ce66268246ac1d54b5d34  skills/impeccable/reference/android.md
14359766fab9ebff4830d762077986b2f88647cd3ab1bebc4e8e68a5c687ccca  skills/impeccable/reference/animate.md
61bbce273a156be21481108b7595ccd9e05d7550a5c1ddf8dc0004ca86d772ac  skills/impeccable/reference/audit.md
aab4f0ca418b4de3c165ac4858588cc76726cfdb40b9001845c519eec01c7d0b  skills/impeccable/reference/audit.native.md
7851254fd5728314310b9d4cff3bb6e714c78f37472ccf496b8cd78ca1f0b236  skills/impeccable/reference/bolder.md
6c382f8283756e8a693d832b750f7e4cbff1ca5bdcc3825b2b4ef4da9f21876a  skills/impeccable/reference/clarify.md
d1fbd55074abb2251bdaa03749d34acc42c38e46e47549f18f5848df57d43c42  skills/impeccable/reference/colorize.md
6d2512acd87761c9ebd3a97cf9b7cf7e52fccd0c176f18fc2b9c00af88a62fae  skills/impeccable/reference/component-review.md
1d70348cc01e1cde63f0c9b9fab053b9768a87a1d29b8cfae876eb486caa7724  skills/impeccable/reference/craft-floor.md
9205e222bc6565b37fb504ceec93233c2d2a456802b69d16e6b1c44723907c4c  skills/impeccable/reference/craft.md
ba070404e3f61c62b40c25a5d096b803825408de12a0fbb559b1587c89692866  skills/impeccable/reference/critique-rubric.md
f855740d5af855e587c7fc4f7e3f7610762777516c0ba96798d0fa80b62fa63a  skills/impeccable/reference/critique.md
2a6f1f93177382ecf9f42b6421f537ffb95f1c19846b23026957e6ffa074e4b7  skills/impeccable/reference/degraded/asset-producer.md
5a175082e1357b20cbf25c965e18b520700aa441d9fdb76757cc43fc590b9305  skills/impeccable/reference/degraded/documenter.md
905e318d3664baae7ac01afa8d52446e8e9aff92ed549a582cd71f6569411ae9  skills/impeccable/reference/degraded/finish-reviewer.md
357b19acc7ef688c337a4f020633a49db23c84620b13636f9ff20d3ab934df1a  skills/impeccable/reference/degraded/manual-edit-applier.md
363003cd992724abdec08c30d54e79e33829d1938b5f875a7770be98d15e043f  skills/impeccable/reference/degraded/motion-reviewer.md
56500b1f9d2fcec8324d7f448d813048b5831a46d3feeb1055bd3eb17ec3660f  skills/impeccable/reference/delight.md
92fc36b9001d148041275c036b845fb5eaa90ab25202610363998bcac0bd68b3  skills/impeccable/reference/distill.md
3cb860efcc03140fdbc6f75ad0ac8acc382449da963fa528e9ab476d4799c32a  skills/impeccable/reference/doctor.md
9af839e4ec052a8fae37f0738ae2b9d3ba37bc1d90952cbbe645019dd16b8f45  skills/impeccable/reference/document.md
d0cc547025c6848e672f0376e28e8e85972a2edb8ba3a4f2c309088d1f848898  skills/impeccable/reference/extract.md
b86dd2167ab823e92fc996081cf4841ea4e0fe1cc12ea6f4c67a8b785a41ca8f  skills/impeccable/reference/foundations.md
a24854236ccb82cd84ba4cae8bd8a3b9f625ababdd3c4471522c2a4ae4fee0fe  skills/impeccable/reference/generate.md
98244db22d907a134cac0c94ffb829ba480ba61cfac67ae155ac2f46444da7c9  skills/impeccable/reference/harden.md
777f0ca1e30147cd58e633090d9d8f53f36e402a0c0b6a464409322b4a0080c0  skills/impeccable/reference/hooks.md
eca83dc5045f98a8f8e8ea506c62a18616ef1ee36471d3b273e3c6bd17bd644d  skills/impeccable/reference/init.md
40c87038b5f75147a5952a96237acf312a327bf70c1bcd8e0a5f064625ae9668  skills/impeccable/reference/ios.md
8c34f78d71ac02c99303c7e0ca9ef30341aa9ecdeb75804dcba7e36a127914c1  skills/impeccable/reference/layout.md
559eb962768d8c8939d851ed3dae4edfab134fecde08dd7d4ab44b177bc280a4  skills/impeccable/reference/live-setup.md
46431e0bcb8940ae2fa62278a59c774f936779a9dfa24fde1f23b06aee10638d  skills/impeccable/reference/live.md
7a52dd7a94ee75f6ae89542c86a1b6e1d306812b16e0d9dbf12d4acad44d148b  skills/impeccable/reference/mode-operate.md
21e78c8a77badb3f83290cd4577ed3b24bd4dd3b57136d7da75733d4f3ee9ac0  skills/impeccable/reference/mode-persuade.md
a569989e6a3d6453b4c45e9474e162a15cc54e11732ac6baa7990a6e7cccc0b5  skills/impeccable/reference/mode-read.md
ae4fb01ed5c7a0a500a3ca487d923d29ce27faed8c7a11574e733e210891f88b  skills/impeccable/reference/new-work-comp.md
6a5f53d97c6a4c4942a5396149db2270cf1b38974478a97d5162732f7da53998  skills/impeccable/reference/new-work-world.md
ae5c7daeed5377221ddb46addfb1ad439cb12db9029ed7abaeeefc101eb20fde  skills/impeccable/reference/new-work.md
9fa9e5cd55b00cc17ddf0d8053b8f238ad833d0d4527933257d9f1622833c8de  skills/impeccable/reference/onboard.md
a9d2203acd45ca33a13d5c68b02b23ed512425ac15f0e8438318ed124b43729d  skills/impeccable/reference/operate.md
7ecc07226fa99b198eba37ea57f3c3e2465a80cc65093f0098dc888f7ee27273  skills/impeccable/reference/optimize.md
3bcedff7dd37d64e68ede038ecdfae05a1f5230367cd8da858c130fefde97a2a  skills/impeccable/reference/overdrive.md
ffca85ff278bbbe87a3cc9b9d234331f98792554eecca7204e7d858af9ce3be1  skills/impeccable/reference/polish.md
d7381979a2013734db54ebb8539e9857a991f5288a54666d5bf581343f059110  skills/impeccable/reference/quieter.md
6d21d8e2729effaecc5b6239dadbcffb1ec8d51e8bdadeb47a39827266a61c5e  skills/impeccable/reference/region-map.md
400419aaa20f710e1a7e5ca1fce9e8bc995c4db84053f40cf778d987619e0210  skills/impeccable/reference/routing.md
a55f016c046cb6a27c55bd7f346375aeb506a755c4fbca19a5f92dbd42309c23  skills/impeccable/reference/shape.md
36f60cc48e1093a4e22905aeb3426476f2e36a4ecd779b12031dc33c013010ac  skills/impeccable/reference/typeset.md
c31f746036fc0997e521d037c7d69d48195a42188842858bbbb41fee7425f9ae  skills/impeccable/reference/visualize.md
691087f859ce8399cb11902c2fb32ed9095a22d055f0bd7d8ff97274f5d6e650  skills/impeccable/scripts/VERSION
c6dcbeed7f13152205ca022c8f24d08683770835083f0a7325261c1c2d5f215c  skills/impeccable/scripts/command-metadata.json
835f19a0a3812f3652dd6979a2ce5597f654fd01f26e1b420b92d5f42b997ce4  skills/impeccable/scripts/data/font-index-failures.json
47edbdfaf27073c47033d1ac7dfee881be49e2dcbda7671d1157300481dde6da  skills/impeccable/scripts/data/font-index.json
03c67c13df6fb3a2d9e3dda271a0471306d992449aaff7e40a8de51a0fe860d4  skills/impeccable/scripts/engine-checksums.txt
4d405a06b9f13f0f92d08d4aa82cd66106a131b7d3dd5855531d09a6430db910  skills/impeccable/scripts/impeccable
67a39557950acc624113e4db011033f278dc98da1fbbabd5a82ec2153fc135ce  skills/impeccable/scripts/impeccable.cmd
4b379aff87ce0f485008a2b6a0dc711d00a869f5cf0ec2459279d6364fbf0c9e  skills/impeccable/scripts/live-browser-dom.js
ba8905ab865fde5162e34fc17eb80eba26cc990b319b14a6eed6ca89fd491897  skills/impeccable/scripts/live-browser-ignores.js
e042339a54d4521fc47555b602013ed5b51410ec9d7d8878d99a526f5f237f68  skills/impeccable/scripts/live-browser-session.js
3d2a723589f9d4caeca2a96ea1d0f5a4a595a35426dbd0ea1688d78159cd099a  skills/impeccable/scripts/live-browser.js
bb36665889124a0b6e15f16045265737449c3bdcf2712cdb08af3cfa01563e2b  skills/impeccable/scripts/modern-screenshot.umd.js
```
<!-- hashes:end -->
