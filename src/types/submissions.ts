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

export type SubmissionType = 'bug' | 'feature';

export interface Submission {
  id: string;
  type: Open<SubmissionType>;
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

export interface SubmissionListParams extends PaginationParams {
  status?: PostStatus;
  type?: SubmissionType;
}

export interface SubmissionCreateParams {
  type: SubmissionType;
  title: string;
  /** End-user email address. */
  email: string;
  body?: string;
  /** Display name for the end user. */
  name?: string;
  /** Language for notification emails. Defaults to `en`. */
  locale?: Locale;
  /** Overrides, field by field, what SupDesk reads from the User-Agent header. */
  device?: DeviceParams;
}

export type SubmissionUpdateParams = PostUpdateParams;
