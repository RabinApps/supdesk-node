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

export type { PaginatedResponse, PaginationMeta, PaginationParams } from '../core/pagination.js';
