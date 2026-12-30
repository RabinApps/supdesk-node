import type { Open, PaginationParams } from './common.js';

export type BetaProgramStatus = 'draft' | 'active' | 'closed';
export type BetaTesterStatus = 'invited' | 'joined' | 'declined' | 'revoked';

export interface BetaProgram {
  id: string;
  project_id: string;
  name: string;
  version: string | null;
  slug: string;
  summary: string | null;
  access_url: string | null;
  access_instructions: string | null;
  status: Open<BetaProgramStatus>;
  allow_public_signup: boolean;
  /** ISO 8601 timestamp. */
  feedback_deadline: string | null;
  created_at: string;
}

export interface BetaTester {
  id: string;
  beta_program_id: string;
  email: string;
  token: string;
  source: string;
  status: Open<BetaTesterStatus>;
  end_user_id: string | null;
  invited_at: string | null;
  joined_at: string | null;
}

export interface BetaProgramListParams extends PaginationParams {
  status?: Open<BetaProgramStatus>;
}

export interface BetaProgramCreateParams {
  name: string;
  version?: string;
  summary?: string;
  access_url?: string;
  access_instructions?: string;
  status?: Open<BetaProgramStatus>;
  allow_public_signup?: boolean;
  /** ISO 8601 timestamp. */
  feedback_deadline?: string;
}

export type BetaProgramUpdateParams = Partial<BetaProgramCreateParams>;

export interface BetaTesterListParams extends PaginationParams {
  status?: Open<BetaTesterStatus>;
}

export interface BetaTesterCreateParams {
  email: string;
}
