import {
  OsEventTypeList,
  StartUpPageCreateResult,
  type EvenAppBridge,
  type TextContainerProperty,
} from '@evenrealities/even_hub_sdk';
import { GLASSES_COLUMN, GLASSES_PORTRAIT, crop, drawPortraitAt, forLens, meander, type Gray, type Mood } from './portraits';
import { encodePng, pngFingerprint } from './png';
import { NAMES, THEMES, dateLabel, quoteFor } from './quotes';

/** 576x288 page: a 260px portrait column on the left, words on the right. */
const SIDE = GLASSES_PORTRAIT;
export const TEXT_X = 272;
export const TEXT_W = 576 - TEXT_X;
export const BODY_LINES = 6;
const LINE = 27;

const ID = { head: 1, body: 2, foot: 3, top: 4, bottom: 5, key: 6 } as const;
const NAME = { [ID.head]: 'head', [ID.body]: 'body', [ID.foot]: 'foot', [ID.top]: 'face-top', [ID.bottom]: 'face-bottom', [ID.key]: 'key' };
const MENU = { today: 1, practice: 2, random: 3, favorite: 4 } as const;

export interface Model {
  day: number;
  practice: boolean;
}

export interface Store {
  get(): Model;
  today(): number;
  set(next: Partial<Model>): void;
  isFavorite(day: number): boolean;
  toggleFavorite(day: number): void;
}

export function footer(day: number, favorite: boolean): string {
  const q = quoteFor(day);
  return `${NAMES[q.sage]}${favorite ? ' ★' : ''}\n${q.source}`;
}

export class GlassesView {
  private queue: Promise<unknown> = Promise.resolve();
  private shown = new Map<number, string>();
  private timer?: ReturnType<typeof setTimeout>;
  private visible = true;

  constructor(private bridge: EvenAppBridge, private store: Store) {}

  async start(): Promise<boolean> {
    const text = (containerID: 1 | 2 | 3, y: number, lines: number, textColor: number): TextContainerProperty =>
      ({
        containerID,
        containerName: NAME[containerID],
        xPosition: TEXT_X,
        yPosition: y,
        width: TEXT_W,
        height: lines * LINE,
        zOrderIndex: containerID,
        content: this.words()[containerID],
        textColor,
        isEventCapture: containerID === ID.body ? 1 : 0,
      }) as TextContainerProperty;
    const image = (containerID: 4 | 5 | 6, xPosition: number, yPosition: number, width: number, height: number) =>
      ({ containerID, containerName: NAME[containerID], xPosition, yPosition, width, height, zOrderIndex: containerID });

    const result = await this.bridge.createStartUpPageContainer({
      containerTotalNum: 6,
      textObject: [text(ID.head, 4, 1, 2), text(ID.body, 38, BODY_LINES, 4), text(ID.foot, 230, 2, 2)],
      imageObject: [image(ID.top, 0, 0, GLASSES_COLUMN, SIDE / 2), image(ID.bottom, 0, SIDE / 2, GLASSES_COLUMN, SIDE / 2), image(ID.key, TEXT_X, 204, 256, 20)],
      menuObject: {
        menuItems: [
          { itemID: MENU.today, itemName: "Today's quote" },
          { itemID: MENU.practice, itemName: 'Quote / exercise' },
          { itemID: MENU.random, itemName: 'Random quote' },
          { itemID: MENU.favorite, itemName: 'Favorite on / off' },
        ],
      },
    } as Parameters<EvenAppBridge['createStartUpPageContainer']>[0]);
    if (result !== StartUpPageCreateResult.success) {
      console.error('Glasses page was not created:', result);
      return false;
    }

    for (const id of [ID.head, ID.body, ID.foot] as const) this.shown.set(id, this.words()[id]);
    this.bridge.onEvenHubEvent((event) => this.onEvent(event));
    this.send(ID.key, { width: 256, height: 20, data: pad(meander(16, 2, 3), 20) });
    // The sage meets your eye first, then reacts to the words.
    this.face('calm');
    this.render();
    return true;
  }

  render(): void {
    const words = this.words();
    for (const id of [ID.head, ID.body, ID.foot] as const) {
      const content = words[id];
      if (this.shown.get(id) === content) continue;
      this.shown.set(id, content);
      this.enqueue(() => this.bridge.textContainerUpgrade({ containerID: id, containerName: NAME[id], content } as never));
    }
    this.face(this.mood());
    this.scheduleBlink();
  }

  private words(): Record<1 | 2 | 3, string> {
    const { day, practice } = this.store.get();
    const q = quoteFor(day);
    const label = day === this.store.today() ? `Today · ${dateLabel(day)}` : dateLabel(day);
    return {
      [ID.head]: practice ? `Practice · ${dateLabel(day)}` : label,
      [ID.body]: practice ? THEMES[q.theme].practice : q.text,
      [ID.foot]: footer(day, this.store.isFavorite(day)),
    } as Record<1 | 2 | 3, string>;
  }

  /** The exercise is spoken kindly, whatever the mood of the quote. */
  private mood(): Mood {
    const { day, practice } = this.store.get();
    return practice ? 'warm' : THEMES[quoteFor(day).theme].mood;
  }

  private face(mood: Mood, blink = false): void {
    const img = forLens(drawPortraitAt(quoteFor(this.store.get().day).sage, mood, blink, GLASSES_PORTRAIT));
    this.send(ID.top, crop(img, 0, 0, GLASSES_COLUMN, SIDE / 2));
    this.send(ID.bottom, crop(img, 0, SIDE / 2, GLASSES_COLUMN, SIDE / 2));
  }

  /** Queue an image unless the lens already shows it; only changed tiles use the radio. */
  private send(id: 4 | 5 | 6, img: Gray): void {
    const imageData = encodePng(img);
    const key = pngFingerprint(imageData);
    this.enqueue(async () => {
      if (this.shown.get(id) === key) return;
      const result = await this.bridge.updateImageRawData({ containerID: id, containerName: NAME[id], imageData } as never);
      if (result === 'success') this.shown.set(id, key);
      else console.warn('Image update failed:', NAME[id], result);
    });
  }

  /** The glasses take one update at a time. */
  private enqueue(job: () => Promise<unknown>): void {
    this.queue = this.queue.then(job).catch((e) => console.warn('Glasses update failed:', e));
  }

  private scheduleBlink(): void {
    clearTimeout(this.timer);
    if (!this.visible) return;
    this.timer = setTimeout(() => {
      this.face(this.mood(), true);
      this.face(this.mood());
      this.scheduleBlink();
    }, 9000 + Math.random() * 6000);
  }

  private onEvent(event: Parameters<Parameters<EvenAppBridge['onEvenHubEvent']>[0]>[0]): void {
    const { day, practice } = this.store.get();
    if (event.menuItemClickEvent) {
      switch (event.menuItemClickEvent.itemID) {
        case MENU.today: return this.store.set({ day: this.store.today(), practice: false });
        case MENU.practice: return this.store.set({ practice: !practice });
        case MENU.random: return this.store.set({ day: this.store.today() - 1 - Math.floor(Math.random() * 364), practice: false });
        case MENU.favorite: return this.store.toggleFavorite(day);
      }
      return;
    }
    const source = event.textEvent ?? event.sysEvent;
    if (!source) return;
    // Protobuf drops zero values, so a plain click can arrive with no type at all.
    switch (source.eventType ?? OsEventTypeList.CLICK_EVENT) {
      case OsEventTypeList.CLICK_EVENT: return this.store.set({ practice: !practice });
      case OsEventTypeList.SCROLL_TOP_EVENT: return this.store.set({ day: day - 1, practice: false });
      case OsEventTypeList.SCROLL_BOTTOM_EVENT:
        // Tomorrow's quote waits for tomorrow.
        return this.store.set({ day: Math.min(day + 1, this.store.today()), practice: false });
      case OsEventTypeList.DOUBLE_CLICK_EVENT:
        void this.bridge.shutDownPageContainer(1);
        return;
      case OsEventTypeList.FOREGROUND_EXIT_EVENT:
      case OsEventTypeList.ABNORMAL_EXIT_EVENT:
      case OsEventTypeList.SYSTEM_EXIT_EVENT:
        this.visible = false;
        clearTimeout(this.timer);
        return;
      case OsEventTypeList.FOREGROUND_ENTER_EVENT:
        this.visible = true;
        this.render();
    }
  }
}

function pad(img: Gray, height: number): Uint8Array {
  const out = new Uint8Array(img.width * height);
  out.set(img.data, Math.floor((height - img.height) / 2) * img.width);
  return out;
}
