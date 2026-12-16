# Asset register — FM06/FM07
Approved product specification: FR05, US08, NFR03, NFR10. Register records source files, licence evidence and intended integration; no binary assets are included in this change.

| Supplied file | Author/source | Licence and status | Planned usage |
|---|---|---|---|
| kenney_sportsPack.zip | Kenney Vleugels, https://opengameart.org/content/sports-pack-350 | CC0 1.0, verified included License.txt; approved | FM06B character sprites, equipment and pitch markings |
| Football (Soccer) Pack Vol 1.zip | JC Sounds, https://jcsounds.itch.io/footballpackvol1 | CC BY 4.0 verified publisher page; approved with attribution | FM07B kicks, tackles, referee, goal and crowd sounds |
| ball.all_.webp | https://opengameart.org/content/soccer-ball-animation-sprites-and-3d-texture | Licence/author not confirmed; blocked from distribution | FM06C rotation animation; 8x8 sprite grid |
| b-and-w.png | same ball asset page | Licence/author not confirmed; blocked | Optional texture, not needed for 2D |
| Pitch 1.png | https://opengameart.org/content/footballsoccer-assets | Licence/author not confirmed; blocked | FM06B perspective pitch |
| FootballManager2.tap.zip | Addictive Games original commercial game | Reference only; do not redistribute | Gameplay research, not runtime assets |

## Archive fingerprint and inventory
SHA-256 (original uploads, not transformed):
- kenney_sportsPack.zip: d8629a1afd6b6dc48b5cb2074810166744e06ed097ea392fe7669bdcef376de5
- Football (Soccer) Pack Vol 1.zip: c889e89345b4f0f065e01e44e633b6b34beacc3e9e17f38729b163fa9f0e44d0
- ball.all_.webp: c86460657156fdd365d58d7ea8727fac996a5f771adedb5e96854173f949ad98
- b-and-w.png: 9dae200a69b9880807a059a57b9637e183f443e1744cb244e676bd6ae68b8606
- Pitch 1.png: 1888a3062fa422e7b112789349a7aee951b9bd8032b10d380c53af2d50c655b7

Kenney: 206 PNG, 14 SVG, 14 SWF, 3 XML and one licence text. Select only relevant sprites/tiles and metadata; no Flash assets.
JC Sounds: 77 WAV files: ball impacts and kicks 25, movement and tackles 13, referee signals 12, UI 11, goal area 9, stadium atmosphere 7. Select relevant sounds, compress for browser delivery and identify modifications in credits.

## Credits to retain
- Sports pack by Kenney Vleugels (https://kenney.nl), CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/). Attribution optional but retained.
- Football (Soccer) Pack Vol. 1 by JC Sounds (https://jcsounds.itch.io/footballpackvol1), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Record actual edits/conversions when importing and provide visible in-game credits.

## Integration contract
- FM06A produces deterministic football events and score transitions without asset dependencies.
- FM06B uses a responsive pitch with normalised coordinates, visible kit distinction and text labels. If pitch licence remains unresolved, create original pitch graphics.
- FM06C maps ball/player animations to event actor, target, location and outcome; never invent independent goals.
- FM07A commentary describes the same event stream. FM07B maps selected sound clips to events; separate crowd/SFX/speech controls, no sound required for play, avoid masking speech.
- Reduced motion and text-only equivalents, pause/replay, adjustable playback speed. All controls scan-accessible.
- Store only curated, licensed runtime assets in repository; source archives remain outside public distribution. Record individual imported paths, authors, licence and modifications. Verify licence evidence before adding blocked images.
- The current connector writes UTF-8 text, not uploaded binary files. Registration is complete once merged; actual asset import is outstanding and must use a binary-capable route or a verified source retrieval workflow.
