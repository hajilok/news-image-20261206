[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261206/hajilok/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261206/hajilok/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?ref=41fw6r6c)

# World News Editorial Broadsheet — Sunday, 6 December 2026

Entry for the [make.fun `news-image-20261206` competition](https://make.fun/r/41fw6r6c): a single `1024x1024` illustrated front-page broadsheet summarizing **30 sourced world news reports** across **all 6 continents** and **12 bespoke gouache-and-ink editorial scenes** for **Sunday, 6 December 2026**.

## Architecture
- `src/stories.ts` — Verified, primary-source attributed 6 December 2026 dataset covering 12 illustrated lead stories and 18 regional wire dispatches across conflict, diplomacy, elections, markets, disasters, science, and sport.
- `src/render.ts` — Offline HTML/CSS broadsheet compositor producing a lossless `1024x1024` PNG via headless Chromium.
- `main.ts` — Zero-dependency Node 22 entrypoint that validates PNG signature, chunk CRC-32 checksums, IHDR dimensions, 1 MiB byte cap, and SHA-256 digest before writing `/output/entry.png` deterministically.

## Local Verification
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Join competitions on [make.fun](https://make.fun/r/41fw6r6c).
