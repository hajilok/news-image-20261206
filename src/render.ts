import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  EDITION_META,
  ILLUSTRATED_STORIES,
  WIRE_COLUMNS_18,
  type IllustratedStory,
  type WireColumn,
} from './stories.ts';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function loadArtDataUri(artDir: string, fileName: string): string {
  const bytes = readFileSync(join(artDir, fileName));
  return `data:image/jpeg;base64,${bytes.toString('base64')}`;
}

function renderCenterpiece(story: IllustratedStory, artDir: string): string {
  const src = loadArtDataUri(artDir, story.imageFile);
  return `
    <article class="card centerpiece">
      <div class="art-wrap center-art">
        <img src="${src}" alt="${escapeHtml(story.region)}" />
        <div class="art-scrim"></div>
        <span class="badge-left" style="background:${story.accent}">${escapeHtml(story.region)} · ${escapeHtml(story.beat)}</span>
        ${story.statBadge ? `<span class="badge-right">${escapeHtml(story.statBadge)}</span>` : ''}
      </div>
      <div class="center-body">
        <h1>${escapeHtml(story.headline)}</h1>
        <p>${escapeHtml(story.deck)} <span class="src-inline">(${escapeHtml(story.source)})</span></p>
      </div>
    </article>`;
}

function renderFeature(story: IllustratedStory, artDir: string): string {
  const src = loadArtDataUri(artDir, story.imageFile);
  return `
    <article class="card feature">
      <div class="art-wrap feat-art">
        <img src="${src}" alt="${escapeHtml(story.region)}" />
        <div class="art-scrim"></div>
        <span class="badge-left" style="background:${story.accent}">${escapeHtml(story.region)} · ${escapeHtml(story.beat)}</span>
        ${story.statBadge ? `<span class="badge-right">${escapeHtml(story.statBadge)}</span>` : ''}
      </div>
      <div class="feat-body">
        <h2>${escapeHtml(story.headline)}</h2>
        <p>${escapeHtml(story.deck)} <span class="src-inline">(${escapeHtml(story.source)})</span></p>
      </div>
    </article>`;
}

function renderMatrixCard(story: IllustratedStory, artDir: string): string {
  const src = loadArtDataUri(artDir, story.imageFile);
  return `
    <article class="card matrix-card">
      <div class="matrix-art">
        <img src="${src}" alt="${escapeHtml(story.region)}" />
      </div>
      <div class="matrix-body">
        <div class="matrix-meta">
          <span class="m-region" style="color:${story.accent}">${escapeHtml(story.region)} · ${escapeHtml(story.beat)}</span>
          <span class="m-src">${escapeHtml(story.source)}</span>
        </div>
        <h3>${escapeHtml(story.headline)}</h3>
        <p>${escapeHtml(story.deck)}</p>
      </div>
    </article>`;
}

function renderWireColumns(columns: WireColumn[]): string {
  return columns
    .map(
      (col) => `
      <section class="wire-col">
        <div class="wire-col-head" style="border-top-color:${col.accent};color:${col.accent}">${escapeHtml(col.title)}</div>
        <div class="wire-list">
          ${col.items
            .map(
              (item) => `
            <div class="wire-item">
              <span class="w-place" style="color:${col.accent}">${escapeHtml(item.place)}</span>
              <span class="w-text">${escapeHtml(item.text)}</span>
              <span class="w-src">(${escapeHtml(item.source)})</span>
            </div>`,
            )
            .join('')}
        </div>
      </section>`,
    )
    .join('');
}

export function buildBroadsheetHtml(artDir: string): string {
  const centerpiece = ILLUSTRATED_STORIES[0]!;
  const features = ILLUSTRATED_STORIES.slice(1, 3);
  const matrix = ILLUSTRATED_STORIES.slice(3, 12);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F9F5EC;
    color: #0F172A;
    font-family: 'Liberation Sans', 'Noto Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
  }
  .masthead {
    height: 64px;
    flex-shrink: 0;
    background: linear-gradient(96deg, #091324 0%, #122340 58%, #0C1A30 100%);
    border-bottom: 3px solid #C81E1E;
    padding: 5px 14px 5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #FFFFFF;
  }
  .mast-left {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .mast-kicker {
    font-size: 10.4px;
    font-weight: 800;
    letter-spacing: 1.6px;
    color: #FBBF24;
    text-transform: uppercase;
  }
  .mast-date {
    font-family: 'Noto Serif Display', 'Noto Serif', 'Liberation Serif', Georgia, serif;
    font-size: 37px;
    font-weight: 900;
    letter-spacing: -0.35px;
    line-height: 1.0;
    color: #FFFFFF;
  }
  .mast-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
  }
  .mast-seal {
    background: #C81E1E;
    color: #FFFFFF;
    font-size: 10.2px;
    font-weight: 900;
    letter-spacing: 0.65px;
    padding: 3.5px 8px;
    border-radius: 3px;
    white-space: nowrap;
  }
  .mast-sub {
    font-size: 9.8px;
    font-weight: 700;
    letter-spacing: 0.7px;
    color: #CBD5E1;
    white-space: nowrap;
  }
  .sheet {
    flex: 1;
    padding: 7px 10px 8px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-height: 0;
  }
  .card {
    background: #FFFFFF;
    border: 1px solid #D5CEC0;
    border-radius: 4px;
    overflow: hidden;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.07);
  }
  .hero-row {
    height: 272px;
    flex-shrink: 0;
    display: grid;
    grid-template-columns: 488px 250px 250px;
    gap: 8px;
  }
  .centerpiece, .feature {
    display: flex;
    flex-direction: column;
  }
  .art-wrap {
    position: relative;
    width: 100%;
    overflow: hidden;
    background: #0F172A;
    flex-shrink: 0;
  }
  .center-art { height: 174px; }
  .feat-art { height: 148px; }
  .art-wrap img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .art-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(8,16,32,0.08) 0%, rgba(8,16,32,0) 58%, rgba(8,16,32,0.52) 100%);
  }
  .badge-left {
    position: absolute;
    bottom: 6px;
    left: 6px;
    color: #FFFFFF;
    font-size: 9.5px;
    font-weight: 900;
    letter-spacing: 0.55px;
    padding: 2.5px 6.5px;
    border-radius: 2.5px;
    text-transform: uppercase;
  }
  .badge-right {
    position: absolute;
    bottom: 6px;
    right: 6px;
    background: rgba(9, 19, 36, 0.9);
    color: #FEF08A;
    border: 1px solid rgba(254, 240, 138, 0.55);
    font-size: 9.5px;
    font-weight: 900;
    letter-spacing: 0.45px;
    padding: 2px 6px;
    border-radius: 2.5px;
  }
  .center-body {
    flex: 1;
    padding: 6px 10px 6px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    background: #FFFDF9;
  }
  .center-body h1 {
    font-family: 'Noto Serif', 'Liberation Serif', Georgia, serif;
    font-size: 21.5px;
    font-weight: 900;
    line-height: 1.11;
    letter-spacing: -0.25px;
    color: #091324;
  }
  .center-body p {
    font-size: 12.6px;
    line-height: 1.24;
    color: #1E293B;
    font-weight: 500;
  }
  .feat-body {
    flex: 1;
    padding: 6px 8px 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: #FFFDF9;
  }
  .feat-body h2 {
    font-family: 'Noto Serif', 'Liberation Serif', Georgia, serif;
    font-size: 16.0px;
    font-weight: 900;
    line-height: 1.13;
    letter-spacing: -0.15px;
    color: #091324;
  }
  .feat-body p {
    font-size: 12.1px;
    line-height: 1.23;
    color: #1E293B;
    font-weight: 500;
  }
  .src-inline {
    color: #64748B;
    font-size: 10.5px;
    font-weight: 700;
    white-space: nowrap;
  }
  .matrix-grid {
    display: grid;
    grid-template-columns: repeat(3, 330px);
    grid-template-rows: repeat(3, 121px);
    gap: 6px 7px;
    flex-shrink: 0;
  }
  .matrix-card {
    display: flex;
    flex-direction: row;
    background: #FFFDF9;
  }
  .matrix-art {
    width: 116px;
    height: 100%;
    flex-shrink: 0;
    overflow: hidden;
    background: #0F172A;
  }
  .matrix-art img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .matrix-body {
    flex: 1;
    padding: 5px 7px 5px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .matrix-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 3px;
  }
  .m-region {
    font-size: 9.5px;
    font-weight: 900;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .m-src {
    font-size: 9.1px;
    font-weight: 700;
    color: #64748B;
    white-space: nowrap;
  }
  .matrix-body h3 {
    font-family: 'Noto Serif', 'Liberation Serif', Georgia, serif;
    font-size: 14.3px;
    font-weight: 900;
    line-height: 1.13;
    letter-spacing: -0.1px;
    color: #091324;
  }
  .matrix-body p {
    font-size: 11.75px;
    line-height: 1.2;
    color: #1E293B;
    font-weight: 500;
  }
  .wire-band {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-height: 0;
  }
  .wire-bar {
    height: 20px;
    flex-shrink: 0;
    background: #0B1628;
    color: #F8FAFC;
    border-radius: 3px;
    padding: 0 9px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.8px;
  }
  .wire-bar .gold {
    color: #FBBF24;
  }
  .wire-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, 330px);
    gap: 7px;
    min-height: 0;
  }
  .wire-col {
    background: #FFFDF9;
    border: 1px solid #D5CEC0;
    border-radius: 4px;
    padding: 4px 8px 4px;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .wire-col-head {
    border-top: 2.5px solid #0F172A;
    padding: 2.5px 0 3px;
    margin-bottom: 3px;
    border-bottom: 1px solid #E2DDD2;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.55px;
    flex-shrink: 0;
  }
  .wire-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 0;
  }
  .wire-item {
    font-size: 12.45px;
    line-height: 1.23;
    color: #111827;
    border-bottom: 1px dotted #D5CEC0;
    padding-bottom: 4px;
  }
  .wire-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .w-place {
    font-weight: 900;
    font-size: 10.4px;
    letter-spacing: 0.2px;
    margin-right: 4px;
  }
  .w-text { font-weight: 500; }
  .w-src {
    color: #64748B;
    font-size: 10px;
    font-weight: 700;
    margin-left: 3px;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <main class="page">
    <header class="masthead">
      <div class="mast-left">
        <span class="mast-kicker">${escapeHtml(EDITION_META.kicker30)}</span>
        <div class="mast-date">${escapeHtml(EDITION_META.dayLabel)}</div>
      </div>
      <div class="mast-right">
        <span class="mast-seal">${escapeHtml(EDITION_META.seal30)}</span>
        <span class="mast-sub">CONFLICT · DIPLOMACY · ELECTIONS · MARKETS · DISASTERS · SCIENCE · SPORT</span>
      </div>
    </header>

    <div class="sheet">
      <section class="hero-row">
        ${renderCenterpiece(centerpiece, artDir)}
        ${features.map((f) => renderFeature(f, artDir)).join('')}
      </section>

      <section class="matrix-grid">
        ${matrix.map((m) => renderMatrixCard(m, artDir)).join('')}
      </section>

      <section class="wire-band">
        <div class="wire-bar">
          <span>WORLD WIRE · 18 ADDITIONAL SOURCED DISPATCHES — SUNDAY, 6 DECEMBER 2026</span>
          <span class="gold">ALL 6 CONTINENTS · PRIMARY WIRE SOURCES</span>
        </div>
        <div class="wire-grid">
          ${renderWireColumns(WIRE_COLUMNS_18)}
        </div>
      </section>
    </div>
  </main>
</body>
</html>`;
}

export function renderBroadsheetPng(
  outPngPath: string,
  artDir = '/tmp/news20261206_art',
): void {
  const absPng = resolve(outPngPath);
  const htmlPath = absPng.replace(/\.png$/i, '.html');
  mkdirSync(dirname(absPng), { recursive: true });
  writeFileSync(htmlPath, buildBroadsheetHtml(artDir), 'utf8');

  const chromium = '/usr/local/bin/chromium';
  execFileSync(
    chromium,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1024,1024',
      `--screenshot=${absPng}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'pipe', timeout: 60_000 },
  );
  const size = statSync(absPng).size;
  console.log(`Rendered finalist -> ${absPng} (${size.toLocaleString('en-US')} bytes)`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const outPath = process.argv[2] ?? '/tmp/news20261206_r2/almanac30_final_raw.png';
  renderBroadsheetPng(outPath);
}
