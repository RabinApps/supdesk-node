import { toQuery } from '../core/query.js';
import type { EventList, EventListParams } from '../types/events.js';
import type { CallOptions } from './base.js';
import { APIResource } from './base.js';

/** The project's change feed. */
export class Events extends APIResource {
  /**
   * `GET /events` — oldest first.
   *
   * Store `pagination.next_cursor` and pass it as `after` on the next call.
   * Events appear about two seconds after they happen and are kept for 90 days.
   */
  list(params: EventListParams = {}, options?: CallOptions): Promise<EventList> {
    return this.http.request<EventList>({
      method: 'GET',
      path: '/events',
      query: toQuery(params),
      ...options,
    });
  }
}
