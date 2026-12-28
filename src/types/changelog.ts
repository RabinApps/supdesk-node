import type { ChangelogLocale, Open, PaginationParams } from './common.js';

export type ChangelogStatus = 'draft' | 'scheduled' | 'published';

export interface ChangelogEntry {
  id: string;
  title: string;
  body: string | null;
  /** `new`, `improved` or `fixed`. */
  labels: string[];
  /** ISO 8601 timestamp, or `null` while the entry is a draft. */
  published_at: string | null;
  locale: Open<ChangelogLocale>;
  /** Semver string. */
  version: string;
}

export interface ChangelogListParams extends PaginationParams {
  locale?: ChangelogLocale;
}

export interface ChangelogGetParams {
  locale?: ChangelogLocale;
}

export interface ChangelogCreateParams {
  title: string;
  /** Markdown. */
  body?: string;
  /** `new`, `improved` or `fixed`, in lowercase. The API drops anything else. */
  labels?: string[];
  /** Semver, unique per project. Defaults to the highest existing version + 0.0.1. */
  version?: string;
  /**
   * Defaults to `draft`. Publishing emails your changelog subscribers the first
   * time, on plans that include changelog emails.
   */
  status?: ChangelogStatus;
  /** Defaults to `en`. */
  locale?: ChangelogLocale;
}

export type ChangelogUpdateParams = Partial<ChangelogCreateParams>;
