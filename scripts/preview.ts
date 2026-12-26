// Prints an approximate HTML preview of both dashboard views (browser font, not the glasses font).
// npx tsx scripts/preview.ts [day] > preview.html
import { readFileSync } from 'node:fs';
import { widgetPayload } from '../src/widget';

const layout = JSON.parse(readFileSync('public/widget/layout.json', 'utf8'));
const data = widgetPayload(Number(process.argv[2] ?? 0));
const draw = (view: { textObject: any[]; imageObject: any[] }, w: number) =>
  `<div style="position:relative;width:${w}px;height:288px;background:#000;overflow:hidden">` +
  view.textObject.map((t) => `<div style="position:absolute;left:${t.xPosition}px;top:${t.yPosition}px;width:${t.width}px;height:${t.height}px;overflow:hidden">${data[t.containerName]}</div>`).join('') +
  view.imageObject.map((t) => `<img style="position:absolute;left:${t.xPosition}px;top:${t.yPosition}px" src="data:image/png;base64,${data[t.containerName]}">`).join('') +
  '</div>';
console.log(`<body style="margin:0;background:#444;display:grid;gap:8px;font:20px/28px sans-serif;color:#fff">${draw(layout.card, 352)}${draw(layout.expanded, 576)}</body>`);
