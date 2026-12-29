import { waitForEvenAppBridge, type EvenAppBridge } from '@evenrealities/even_hub_sdk';
import { GlassesView, type Model } from './glasses';
import { drawPortraitAt, GLASSES_PORTRAIT } from './portraits';
import { NAMES, QUOTES, THEMES, dateLabel, dayNumber, quoteFor } from './quotes';
import './style.css';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let bridge: EvenAppBridge | undefined;
let glasses: GlassesView | undefined;
let favorites = new Set<string>();
let model: Model = { day: dayNumber(new Date()), practice: false };

const today = () => dayNumber(new Date());
/** Favourites follow the quote, not the date, so they survive the next cycle. */
const keyOf = (day: number) => quoteFor(day).text;

const store = {
  get: () => model,
  today,
  set(next: Partial<Model>) {
    model = { ...model, ...next };
    render();
  },
  isFavorite: (day: number) => favorites.has(keyOf(day)),
  toggleFavorite(day: number) {
    const key = keyOf(day);
    if (!favorites.delete(key)) favorites.add(key);
    void bridge?.setLocalStorage('favorites', JSON.stringify([...favorites]));
    render();
  },
};

function render(): void {
  const { day, practice } = model;
  const q = quoteFor(day);
  const theme = THEMES[q.theme];
  const img = drawPortraitAt(q.sage, practice ? 'warm' : theme.mood, false, GLASSES_PORTRAIT);
  const canvas = $<HTMLCanvasElement>('portrait');
  canvas.setAttribute('aria-label', `Pixel portrait of ${NAMES[q.sage]}`);
  const ctx = canvas.getContext('2d')!;
  const px = ctx.createImageData(img.width, img.height);
  img.data.forEach((v, i) => px.data.set([v * 0.42, v, v * 0.55, 255], i * 4));
  ctx.putImageData(px, 0, 0);

  $('date').textContent = day === today() ? `Today · ${dateLabel(day)}` : dateLabel(day);
  $('quote').textContent = q.text;
  $('author').textContent = NAMES[q.sage];
  $('source').textContent = q.source;
  $('practice').textContent = theme.practice;
  $<HTMLButtonElement>('next').disabled = day >= today();
  const fav = store.isFavorite(day);
  $('favorite').textContent = fav ? '★ Favorite' : '☆ Favorite';
  $('favorite').setAttribute('aria-pressed', String(fav));

  $('saved').replaceChildren(
    ...QUOTES.flatMap((quote, i) => {
      if (!favorites.has(quote.text)) return [];
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.textContent = `${quote.text} (${NAMES[quote.sage]})`;
      // The latest day, up to today, on which this quote was shown.
      const n = QUOTES.length;
      button.onclick = () => store.set({ day: today() - ((((today() - i) % n) + n) % n), practice: false });
      li.append(button);
      return [li];
    }),
  );
  $('saved-section').hidden = favorites.size === 0;
  glasses?.render();
}

$('prev').onclick = () => store.set({ day: model.day - 1, practice: false });
$('next').onclick = () => store.set({ day: Math.min(model.day + 1, today()), practice: false });
$('favorite').onclick = () => store.toggleFavorite(model.day);

// Roll over at midnight while the app stays open.
let lastToday = today();
setInterval(() => {
  const now = today();
  if (now === lastToday) return;
  const follow = model.day === lastToday;
  lastToday = now;
  store.set(follow ? { day: now, practice: false } : {});
}, 30_000);

render();

async function connect(): Promise<void> {
  bridge = await waitForEvenAppBridge();
  // The dashboard widget reads this so that its day turns over with yours.
  void bridge.setLocalStorage('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
  try {
    const saved: unknown = JSON.parse((await bridge.getLocalStorage('favorites')) || '[]');
    if (Array.isArray(saved)) favorites = new Set([...favorites, ...saved.filter((s) => typeof s === 'string')]);
  } catch (e) {
    console.warn('Could not read favorites:', e);
  }
  const view = new GlassesView(bridge, store);
  if (await view.start()) {
    glasses = view;
    $('status').textContent = 'On your glasses. Tap for the exercise, swipe for other days, double tap to close.';
  } else {
    $('status').textContent = 'Could not open the page on your glasses. Close the app and open it again.';
  }
  render();
}
void connect();
