/**
 * A string union that still accepts unknown values.
 *
 * Response fields use this so that a new status or type added server-side is a
 * runtime detail rather than a type error, while editors keep autocompleting
 * the documented values. Request parameters stay strict.
 */
export type Open<T extends string> = T | (string & {});

/** Locales SupDesk accepts for end-user notification emails and content. */
export type Locale =
  | 'en'
  | 'ar'
  | 'de'
  | 'es'
  | 'fr'
  | 'he'
  | 'hi'
  | 'it'
  | 'ja'
  | 'ru'
  | 'zh';

/**
 * Languages a changelog entry can be written in. Wider than {@link Locale},
 * which covers the languages SupDesk sends notification emails in.
 */
export type ChangelogLocale =
  | Locale
  | 'cs'
  | 'da'
  | 'fi'
  | 'id'
  | 'ko'
  | 'nl'
  | 'no'
  | 'pl'
  | 'pt'
  | 'sv'
  | 'th'
  | 'tr'
  | 'uk'
  | 'vi'
  | 'zh-TW';

/** Shared workflow status across submissions and feedback. */
export type PostStatus = 'backlog' | 'open' | 'planned' | 'in_progress' | 'done';

/**
 * Where a post sits in spam moderation.
 *
 * Every post created through the API runs the same spam assessment as a portal
 * submission. A held post triggers no notifications and waits in Spam &
 * moderation in the console for a team member.
 */
export type ModerationStatus = 'published' | 'pending' | 'spam';

/** Device and OS details of the end user a post is about. Up to 64 characters each. */
export interface DeviceParams {
  os?: string;
  osVersion?: string;
  model?: string;
  browser?: string;
  appVersion?: string;
}

/** Device details stored with a post: what you sent, then what the User-Agent revealed. */
export interface DeviceContext {
  source: Open<'web' | 'api'>;
  os?: string | null;
  osVersion?: string | null;
  model?: string | null;
  browser?: string | null;
  appVersion?: string | null;
}

/** Fields a submission or feedback post can change. Send at least one. */
export interface PostUpdateParams {
  status?: PostStatus;
  /** Max 200 characters. */
  title?: string;
  /** `null` clears it. */
  body?: string | null;
  /** Hides the post from your public portal. */
  is_private?: boolean;
}

export type { PaginatedResponse, PaginationMeta, PaginationParams } from '../core/pagination.js';
