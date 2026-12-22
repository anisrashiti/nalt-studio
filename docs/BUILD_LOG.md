# Build log: moth redesign

Decisions and results per stage. Anis approved Stage 0 and asked for Stages 1 to 6 without stops on 22 December 2026. Screenshots are in `docs/build/`.

## Stage 1: the moth

**Result: passes.** It reads as a moth in all four views: furry thorax, plumed antennae, banded wings, orange eye spots. Compared side by side with dragonfly.com, the moth is larger and more detailed, and the branch and leaves give similar depth.

Screenshots: [opening](build/stage-1/opening-desktop.webp), [opening on a phone](build/stage-1/opening-phone.webp), [head](build/stage-1/head-desktop.webp), [wing](build/stage-1/wing-desktop.webp), [folded](build/stage-1/folded-desktop.webp).

- **Licence:** the file itself states CC BY 4.0 by Osian3D. Credit is in `public/models/CREDITS.md` and goes on the Privacy page.
- **Size:** 31.8 MB down to 434 KB with `scripts/build-moth.mjs`, which can be rerun. 24,064 triangles and one greyscale texture.
- **The wings fold cleanly.** Each wing has its own root bone, so the landing uses the real skeleton. No fallback was needed.
- **Fur is made in code:** 5,200 short strands on the thorax, head and abdomen. This fixed the model's weak spot.
- **Changed from the real animal:** antennae are 1.45 times larger and the eye spot rings are wider, because both are thinner than one character.
- **Character size:** 6 by 10 pixels on desktop and 5 by 9 on phones. The plan's starting sizes (7 by 11 and 6 by 10) lost the antennae.
