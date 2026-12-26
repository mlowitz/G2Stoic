import { dayNumber } from '../src/quotes';
import { widgetPayload } from '../src/widget';

/** Stateless Cloudflare Worker behind the dashboard widget. It stores and logs nothing. */
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/today') return new Response('Not found', { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });

    const now = new Date();
    const cf = (request as Request & { cf?: { timezone?: string } }).cf;
    let day = dayNumber(now, 'UTC');
    for (const zone of [url.searchParams.get('tz'), cf?.timezone]) {
      if (!zone) continue;
      try {
        day = dayNumber(now, zone);
        break;
      } catch {
        // Not a zone this runtime knows: try the next source.
      }
    }
    return Response.json(widgetPayload(day), {
      headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' },
    });
  },
};
