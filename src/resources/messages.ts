import type { Page } from '../core/pagination.js';
import { encodePathSegment, toQuery } from '../core/query.js';
import type {
  Message,
  MessageCreateParams,
  Thread,
  ThreadClaimParams,
  ThreadCreateParams,
  ThreadHandoff,
  ThreadHandoffParams,
  ThreadListParams,
  ThreadNote,
  ThreadNoteCreateParams,
  ThreadNoteList,
  ThreadNoteListParams,
  ThreadUpdateParams,
  ThreadWithMessages,
} from '../types/messages.js';
import type { CallOptions } from './base.js';
import { APIResource } from './base.js';

/** {@link CallOptions}, plus a guard against overwriting someone else's change. */
export interface ThreadUpdateOptions extends CallOptions {
  /**
   * The `updated_at` you last read. If the thread changed since, nothing is
   * written and the call throws `PreconditionFailedError`.
   */
  ifMatch?: string;
}

/**
 * Support conversations.
 *
 * A thread is the conversation; `addMessage` appends a reply to one.
 */
export class Messages extends APIResource {
  /** `GET /messages` — auto-paging over threads. */
  list(params: ThreadListParams = {}, options?: CallOptions): Promise<Page<Thread>> {
    return this.listPage<Thread>('/messages', toQuery(params), options);
  }

  /** `GET /messages/:threadId` — includes the thread's messages. */
  get(threadId: string, options?: CallOptions): Promise<ThreadWithMessages> {
    return this.unwrap<ThreadWithMessages>('GET', `/messages/${encodePathSegment(threadId)}`, {
      options,
    });
  }

  /** `POST /messages` — opens a thread with its initial message. */
  create(params: ThreadCreateParams, options?: CallOptions): Promise<ThreadWithMessages> {
    return this.unwrap<ThreadWithMessages>('POST', '/messages', { body: params, options });
  }

  /** `PATCH /messages/:threadId` — returns the thread without its messages. */
  update(
    threadId: string,
    params: ThreadUpdateParams,
    options: ThreadUpdateOptions = {},
  ): Promise<Thread> {
    const { ifMatch, ...call } = options;
    return this.unwrap<Thread>('PATCH', `/messages/${encodePathSegment(threadId)}`, {
      body: params,
      options:
        ifMatch === undefined
          ? call
          : { ...call, headers: { ...call.headers, 'if-match': ifMatch } },
    });
  }

  /** `DELETE /messages/:threadId` */
  delete(threadId: string, options?: CallOptions): Promise<void> {
    return this.empty('DELETE', `/messages/${encodePathSegment(threadId)}`, { options });
  }

  /** `POST /messages/:threadId/messages` — appends a reply. */
  addMessage(
    threadId: string,
    params: MessageCreateParams,
    options?: CallOptions,
  ): Promise<Message> {
    return this.unwrap<Message>('POST', `/messages/${encodePathSegment(threadId)}/messages`, {
      body: params,
      options,
    });
  }

  /**
   * `POST /messages/:threadId/claim` — take ownership of a thread.
   *
   * Throws `ConflictError` if another key holds it. Claiming a thread you
   * already hold succeeds, which is also how a claim is kept alive: one that is
   * not refreshed for 60 minutes can be taken by anyone.
   */
  claim(
    threadId: string,
    params: ThreadClaimParams = {},
    options?: CallOptions,
  ): Promise<Thread> {
    return this.unwrap<Thread>('POST', `/messages/${encodePathSegment(threadId)}/claim`, {
      body: params,
      options,
    });
  }

  /** `POST /messages/:threadId/release` — give up a claim. */
  release(
    threadId: string,
    params: ThreadClaimParams = {},
    options?: CallOptions,
  ): Promise<Thread> {
    return this.unwrap<Thread>('POST', `/messages/${encodePathSegment(threadId)}/release`, {
      body: params,
      options,
    });
  }

  /** `POST /messages/:threadId/handoff` — release a claim and leave a note in one step. */
  handoff(
    threadId: string,
    params: ThreadHandoffParams,
    options?: CallOptions,
  ): Promise<ThreadHandoff> {
    return this.unwrap<ThreadHandoff>('POST', `/messages/${encodePathSegment(threadId)}/handoff`, {
      body: params,
      options,
    });
  }

  /**
   * `GET /messages/:threadId/notes` — notes left through the API, newest page
   * first. Notes a teammate wrote in the console are not included.
   */
  listNotes(
    threadId: string,
    params: ThreadNoteListParams = {},
    options?: CallOptions,
  ): Promise<ThreadNoteList> {
    return this.http.request<ThreadNoteList>({
      method: 'GET',
      path: `/messages/${encodePathSegment(threadId)}/notes`,
      query: toQuery(params),
      ...options,
    });
  }

  /** `POST /messages/:threadId/notes` — never shown to the customer. */
  addNote(
    threadId: string,
    params: ThreadNoteCreateParams,
    options?: CallOptions,
  ): Promise<ThreadNote> {
    return this.unwrap<ThreadNote>('POST', `/messages/${encodePathSegment(threadId)}/notes`, {
      body: params,
      options,
    });
  }
}
