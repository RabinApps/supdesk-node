import type { Page } from '../core/pagination.js';
import { encodePathSegment, toQuery } from '../core/query.js';
import type {
  Feedback,
  FeedbackCreateParams,
  FeedbackListParams,
  FeedbackUpdateParams,
} from '../types/feedback.js';
import type { CallOptions } from './base.js';
import { APIResource } from './base.js';

/** General product feedback, separate from bug/feature submissions. */
export class FeedbackResource extends APIResource {
  /** `GET /feedback` — auto-paging. */
  list(params: FeedbackListParams = {}, options?: CallOptions): Promise<Page<Feedback>> {
    return this.listPage<Feedback>('/feedback', toQuery(params), options);
  }

  /** `GET /feedback/:id` */
  get(id: string, options?: CallOptions): Promise<Feedback> {
    return this.unwrap<Feedback>('GET', `/feedback/${encodePathSegment(id)}`, { options });
  }

  /**
   * `POST /feedback`
   *
   * Metered against the same monthly submission quota as `submissions.create`.
   */
  create(params: FeedbackCreateParams, options?: CallOptions): Promise<Feedback> {
    return this.unwrap<Feedback>('POST', '/feedback', { body: params, options });
  }

  /** `PATCH /feedback/:id` — move it along the board, retitle it, or make it private. */
  update(id: string, params: FeedbackUpdateParams, options?: CallOptions): Promise<Feedback> {
    return this.unwrap<Feedback>('PATCH', `/feedback/${encodePathSegment(id)}`, {
      body: params,
      options,
    });
  }

  /** `DELETE /feedback/:id` — permanent, with its votes and comments. Needs the `admin` scope. */
  delete(id: string, options?: CallOptions): Promise<void> {
    return this.empty('DELETE', `/feedback/${encodePathSegment(id)}`, { options });
  }
}
