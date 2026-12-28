import type {
  DeviceContext,
  DeviceParams,
  Locale,
  ModerationStatus,
  Open,
  PaginationParams,
  PostStatus,
  PostUpdateParams,
} from './common.js';

export interface Feedback {
  id: string;
  type: Open<'feedback'>;
  title: string;
  body: string | null;
  status: Open<PostStatus>;
  /** Whether the post is hidden from your public portal. */
  is_private: boolean;
  /** Outcome of the spam assessment every API-created post runs through. */
  moderation_status: Open<ModerationStatus>;
  /** Device the report came from, or `null` when unknown. */
  device_context: DeviceContext | null;
  /** ISO 8601 timestamp. */
  created_at: string;
}

export interface FeedbackListParams extends PaginationParams {
  status?: PostStatus;
}

export interface FeedbackCreateParams {
  title: string;
  /** End-user email address. */
  email: string;
  body?: string;
  name?: string;
  locale?: Locale;
  /** Overrides, field by field, what SupDesk reads from the User-Agent header. */
  device?: DeviceParams;
}

export type FeedbackUpdateParams = PostUpdateParams;
