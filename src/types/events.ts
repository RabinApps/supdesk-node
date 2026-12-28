import type { Open } from './common.js';

export type EventType =
  | 'thread.created'
  | 'thread.updated'
  | 'thread.reopened'
  | 'thread.deleted'
  | 'thread.claimed'
  | 'thread.released'
  | 'thread.handed_off'
  | 'message.created'
  | 'note.created'
  | 'post.updated'
  | 'post.deleted';

/** One entry in the project's change feed. */
export interface ProjectEvent {
  /** Increases with every event; doubles as the feed's cursor. */
  id: number;
  type: Open<EventType>;
  resource_type: Open<'thread' | 'message' | 'post'>;
  resource_id: string;
  /** Name of the agent key that caused it, `null` otherwise. */
  actor_name: string | null;
  data: Record<string, unknown>;
  /** ISO 8601 timestamp. */
  created_at: string;
}

export interface EventListParams {
  /** Return events after this id. Omit to start from the oldest kept event. */
  after?: number;
  type?: EventType;
  /** Defaults to 25, max 100. */
  limit?: number;
}

export interface EventList {
  data: ProjectEvent[];
  pagination: {
    limit: number;
    has_more: boolean;
    /** Store this and pass it as `after` next time, even when `data` is empty. */
    next_cursor: number;
  };
}
