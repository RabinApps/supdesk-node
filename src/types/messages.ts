import type { Locale, ModerationStatus, Open, PaginationParams } from './common.js';

/**
 * A customer message reopens a `closed` thread; a `wont_fix` thread stays
 * closed. Setting `wont_fix`, or changing the status of a `wont_fix` thread,
 * needs a key with the `admin` scope.
 */
export type ThreadStatus = 'open' | 'closed' | 'wont_fix';
export type ThreadPriority = 'low' | 'normal' | 'high' | 'urgent';
export type MessageSender = 'end_user' | 'member' | 'system';

export interface Message {
  id: string;
  sender: Open<MessageSender>;
  /** Set when a workspace member sent the message, `null` otherwise. */
  member_id: string | null;
  body: string;
  /** Channel the message arrived through. */
  via: string;
  /** Name of the agent key that wrote it, `null` otherwise. */
  agent_name: string | null;
  /** ISO 8601 timestamp. */
  created_at: string;
}

export interface Thread {
  id: string;
  end_user_id: string;
  subject: string | null;
  status: Open<ThreadStatus>;
  /** Spam verdict from the portal or contact form. Threads made through the API are not assessed. */
  moderation_status: Open<ModerationStatus>;
  priority: Open<ThreadPriority>;
  /** Your own id for the thread, when you created it with one. */
  external_id: string | null;
  /** The API key holding the claim, or `null` when unclaimed. */
  claimed_by_key_id: string | null;
  claimed_at: string | null;
  /** ISO 8601 timestamp. */
  created_at: string;
  /** Last change. Pass it as `ifMatch` to update only if nothing changed since. */
  updated_at: string;
}

/** A thread fetched by id, which includes its messages. */
export interface ThreadWithMessages extends Thread {
  messages: Message[];
}

export interface ThreadListParams extends PaginationParams {
  status?: ThreadStatus;
  priority?: ThreadPriority;
  /** `false` returns only unclaimed threads, `true` only claimed ones. */
  claimed?: boolean;
  external_id?: string;
  /** ISO 8601 timestamp: only threads changed after it. */
  updated_after?: string;
  /** Defaults to `created_at`. */
  sort?: 'created_at' | 'updated_at';
  /** Defaults to `desc`. */
  order?: 'asc' | 'desc';
}

export interface ThreadCreateParams {
  /** End-user email address. */
  email: string;
  name?: string;
  subject?: string;
  /** First message. Required when `sender` is `end_user`. */
  body?: string;
  /**
   * Who wrote `body`. `member` (default) is your team reaching out, and emails
   * the customer. `end_user` is the customer's own words passed on by your form,
   * and notifies your team.
   */
  sender?: 'member' | 'end_user';
  /** Defaults to `normal`. */
  priority?: ThreadPriority;
  /**
   * Your own id, unique per project, max 200 characters. Creating again with the
   * same id returns the existing thread and notifies nobody.
   */
  external_id?: string;
  /** `false` records the thread without notifying anyone. Defaults to `true`. */
  notify?: boolean;
  locale?: Locale;
}

export interface ThreadUpdateParams {
  status?: ThreadStatus;
  /** `null` clears it. */
  subject?: string | null;
  priority?: ThreadPriority;
}

export interface MessageCreateParams {
  body: string;
  /** Defaults to `member`. */
  sender?: MessageSender;
  locale?: Locale;
  /** `false` records the message without notifying anyone. Defaults to `true`. */
  notify?: boolean;
}

/** An internal note: your team and other API keys can read it, the customer never can. */
export interface ThreadNote {
  id: string;
  thread_id: string;
  body: string;
  /** Name of the agent key that wrote it, `null` for an unnamed key. */
  agent_name: string | null;
  /** ISO 8601 timestamp. */
  created_at: string;
}

export interface ThreadNoteListParams {
  /** Defaults to 100, capped at 200 by the API. */
  limit?: number;
  /** The `next_cursor` of the previous page, to read older notes. */
  cursor?: string;
}

/** One page of notes. The first page holds the newest; each page is oldest first. */
export interface ThreadNoteList {
  data: ThreadNote[];
  /** Pass as `cursor` for the next-older page; `null` when there is none. */
  next_cursor: string | null;
}

export interface ThreadNoteCreateParams {
  /** Max 5,000 characters. */
  body: string;
}

export interface ThreadClaimParams {
  /** Act on a claim another key holds. Needs the `admin` scope. */
  force?: boolean;
}

export interface ThreadHandoffParams {
  /** What the next person or agent needs to know. Max 5,000 characters. */
  note: string;
  /** Who should pick it up. Informational, max 80 characters. */
  to?: string;
}

export interface ThreadHandoff {
  thread: Thread;
  note: ThreadNote;
}
