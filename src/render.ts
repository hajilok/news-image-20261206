import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  EDITION_META,
  HERO_STORIES,
  WIRE_COLUMNS_FINALIST,
  type HeroStory,
  type WireColumn,
} from './stories.ts';
import { renderHeroIllustration, renderWorldMapSvg } from './illustrations.ts';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderHeroCard(story: HeroStory): string {
  return `
    <article class="hero-card">
      <div class="hero-art">
        ${renderHeroIllustration(story.illustrationKey)}
        <span class="pin-num" style="background:${story.accent}">${story.id}</span>
        <span class="pill-region" style="border-left:3px solid ${story.accent}">${escapeHtml(story.region)}</span>
        <span class="pill-stat">${escapeHtml(story.statBadge)}</span>
      </div>
      <div class="hero-body">
        <h2>${escapeHtml(story.headline)}</h2>
        <p>${escapeHtml(story.summary)}</p>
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
              <span class="dateline" style="color:${col.accent}">${escapeHtml(item.dateline)}</span>
              <span class="wire-text">${escapeHtml(item.text)}</span>
            </div>`,
            )
            .join('')}
        </div>
      </section>`,
    )
    .join('');
}

export function buildFinalistHtml(): string {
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
    background: #F1F4F8;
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
    background: linear-gradient(95deg, #071224 0%, #102442 62%, #0B1B34 100%);
    color: #FFFFFF;
    padding: 8px 16px 7px;
    border-bottom: 3px solid #D97706;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 72px;
    flex-shrink: 0;
  }
  .mast-left {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .mast-kicker {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #FBBF24;
    text-transform: uppercase;
  }
  .mast-title {
    font-family: 'Noto Serif Display', 'Noto Serif', 'Liberation Serif', Georgia, serif;
    font-size: 37px;
    font-weight: 900;
    letter-spacing: -0.3px;
    line-height: 1.02;
    color: #FFFFFF;
  }
  .mast-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
  }
  .mast-pill {
    background: #DC2626;
    color: #FFFFFF;
    font-size: 10.8px;
    font-weight: 900;
    letter-spacing: 0.7px;
    padding: 4px 9px;
    border-radius: 3px;
    white-space: nowrap;
  }
  .mast-beats {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.55px;
    color: #CBD5E1;
    white-space: nowrap;
  }
  .content {
    flex: 1;
    padding: 7px 16px 9px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-height: 0;
  }
  .map-panel {
    position: relative;
    height: 124px;
    width: 100%;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid #94A3B8;
    box-shadow: 0 1px 3px rgba(15,23,42,0.14);
    flex-shrink: 0;
  }
  .map-tag {
    position: absolute;
    bottom: 5px;
    left: 7px;
    background: rgba(7,18,36,0.92);
    color: #F8FAFC;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.65px;
    padding: 2.5px 7px;
    border-radius: 3px;
    border-left: 3px solid #FBBF24;
  }
  .hero-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 224px);
    gap: 7px 10px;
    flex-shrink: 0;
  }
  .hero-card {
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 2px rgba(15,23,42,0.08);
  }
  .hero-art {
    position: relative;
    height: 104px;
    width: 100%;
    overflow: hidden;
    background: #0F172A;
    flex-shrink: 0;
  }
  .hero-art svg { display: block; width: 100%; height: 100%; }
  .pin-num {
    position: absolute;
    top: 5px;
    left: 5px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    color: #FFFFFF;
    border: 1.6px solid #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 900;
    box-shadow: 0 1px 2px rgba(0,0,0,0.45);
  }
  .pill-region {
    position: absolute;
    top: 5px;
    left: 31px;
    background: rgba(7, 18, 36, 0.92);
    color: #FFFFFF;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.55px;
    padding: 3px 6.5px;
    border-radius: 2.5px;
    text-transform: uppercase;
  }
  .pill-stat {
    position: absolute;
    bottom: 5px;
    right: 5px;
    background: rgba(7, 18, 36, 0.95);
    color: #FEF08A;
    border: 1.1px solid rgba(254, 240, 138, 0.7);
    font-size: 10.4px;
    font-weight: 900;
    letter-spacing: 0.4px;
    padding: 2px 6.5px;
    border-radius: 3px;
  }
  .hero-body {
    padding: 6px 10px 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
  }
  .hero-body h2 {
    font-family: 'Noto Serif', 'Liberation Serif', Georgia, serif;
    font-size: 18.2px;
    font-weight: 900;
    line-height: 1.12;
    letter-spacing: -0.2px;
    color: #091529;
  }
  .hero-body p {
    font-size: 13.3px;
    line-height: 1.24;
    color: #1E293B;
    font-weight: 500;
  }
  .wire-section {
    display: flex;
    flex-direction: column;
    gap: 5px;
    flex: 1;
    min-height: 0;
  }
  .wire-banner {
    background: #0B1B34;
    color: #F8FAFC;
    padding: 4px 10px;
    border-radius: 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10.6px;
    font-weight: 800;
    letter-spacing: 0.85px;
    flex-shrink: 0;
  }
  .wire-banner span.right {
    color: #FBBF24;
  }
  .wire-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    flex: 1;
    min-height: 0;
  }
  .wire-col {
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 5px;
    padding: 6px 8px 6px;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .wire-col-head {
    border-top: 3px solid #0F1D32;
    padding-top: 3px;
    padding-bottom: 3.5px;
    margin-bottom: 4px;
    border-bottom: 1px solid #E2E8F0;
    font-size: 10.6px;
    font-weight: 900;
    letter-spacing: 0.45px;
    flex-shrink: 0;
  }
  .wire-list {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    gap: 4px;
    min-height: 0;
  }
  .wire-item {
    font-size: 13.05px;
    line-height: 1.21;
    color: #111827;
    border-bottom: 1px dotted #CBD5E1;
    padding-bottom: 4px;
  }
  .wire-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .dateline {
    font-weight: 900;
    font-size: 11.4px;
    letter-spacing: 0.2px;
    margin-right: 4px;
  }
  .wire-text { font-weight: 500; }
</style>
</head>
<body>
  <main class="page">
    <header class="masthead">
      <div class="mast-left">
        <span class="mast-kicker">${escapeHtml(EDITION_META.kicker)}</span>
        <h1 class="mast-title">${escapeHtml(EDITION_META.dayLabel)}</h1>
      </div>
      <div class="mast-right">
        <span class="mast-pill">${escapeHtml(EDITION_META.editionBadge)}</span>
        <span class="mast-beats">${escapeHtml(EDITION_META.beatsLine)}</span>
      </div>
    </header>

    <div class="content">
      <section class="map-panel">
        ${renderWorldMapSvg()}
        <div class="map-tag">GLOBAL HOTSPOTS · 1–6 LEAD STORIES · DOTS: REGIONAL WIRE</div>
      </section>

      <section class="hero-grid">
        ${HERO_STORIES.map(renderHeroCard).join('')}
      </section>

      <section class="wire-section">
        <div class="wire-banner">
          <span>REGIONAL WORLD WIRE — SUNDAY, 6 DECEMBER 2026</span>
          <span class="right">GLOBAL DISPATCHES · ALL CONTINENTS</span>
        </div>
        <div class="wire-grid">
          ${renderWireColumns(WIRE_COLUMNS_FINALIST)}
        </div>
      </section>
    </div>
  </main>
</body>
</html>`;
}

export function renderFinalistPng(outPngPath: string): void {
  const absPng = resolve(outPngPath);
  const htmlPath = absPng.replace(/\.png$/i, '.html');
  mkdirSync(dirname(absPng), { recursive: true });
  writeFileSync(htmlPath, buildFinalistHtml(), 'utf8');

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
  const outPath = process.argv[2] ?? '/tmp/news20261206/v2_raw.png';
  renderFinalistPng(outPath);
}
