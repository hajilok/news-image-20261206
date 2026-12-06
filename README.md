[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261206/hajilok/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261206/hajilok/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?ref=41fw6r6c)

# World News Editorial Broadsheet — Sunday, 6 December 2026

Entry for the [make.fun `news-image-20261206` competition](https://make.fun/r/41fw6r6c): a single `1024x1024` illustrated editorial broadsheet summarizing verified global news of **Sunday, 6 December 2026** across all major regions and beats.

## Architecture
- `src/stories.ts` — Verified, date-checked 6 December 2026 world news dataset across geopolitics, security, diplomacy, markets, disasters, science/climate, and sports.
- `src/illustrations.ts` — Bespoke SVG editorial illustrations and minimalist global locator map.
- `src/render.ts` — Offline HTML/SVG broadsheet renderer producing a crisp `1024x1024` PNG via headless Chromium and lossless/quantized optimization.
- `main.ts` — Zero-dependency Node 22 entrypoint that validates PNG chunk integrity, dimensions, and byte limits before writing `/output/entry.png` deterministically.

## Local Verification
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Join competitions on [make.fun](https://make.fun/r/41fw6r6c).
