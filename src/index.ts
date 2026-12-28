// Named export only, deliberately. Mixing a default export with named exports
// forces CJS consumers into `require('supdesk').default`, which is a wart that
// is much easier to avoid than to explain.
export { SupDesk, type SupDeskOptions } from './client.js';

export { VERSION } from './version.js';

export {
  DEFAULT_BASE_URL,
  DEFAULT_TIMEOUT_MS,
  MAX_REQUEST_BYTES,
  HttpClient,
  type HttpClientConfig,
  type HttpClientOptions,
  type HttpMethod,
  type RequestOptions,
} from './core/http.js';

export {
  ConflictError,
  ForbiddenError,
  InternalServerError,
  InvalidRequestError,
  LimitReachedError,
  NotFoundError,
  PreconditionFailedError,
  RateLimitedError,
  RequestTooLargeError,
  SupDeskAPIError,
  SupDeskConfigurationError,
  SupDeskConnectionError,
  SupDeskError,
  SupDeskSignatureVerificationError,
  SupDeskTimeoutError,
  UnauthorizedError,
  isSupDeskAPIError,
  isSupDeskError,
  type SupDeskErrorCode,
  type SupDeskErrorDetail,
  type SupDeskErrorPayload,
} from './core/errors.js';

export { isBrowserLike } from './core/runtime.js';

export { Page } from './core/pagination.js';
export type { PageFetcher, PaginatedResponse, PaginationMeta, PaginationParams } from './core/pagination.js';

export { DEFAULT_MAX_RETRIES, MAX_RETRY_DELAY_MS } from './core/retry.js';

export { APIResource, type CallOptions } from './resources/base.js';
export { Articles } from './resources/articles.js';
export { ArticleCategories } from './resources/article-categories.js';
export { Beta, BetaPrograms, BetaTesters } from './resources/beta.js';
export { Changelog } from './resources/changelog.js';
export { Customers } from './resources/customers.js';
export { Events } from './resources/events.js';
export { FeedbackResource } from './resources/feedback.js';
export { Messages, type ThreadUpdateOptions } from './resources/messages.js';
export { Submissions } from './resources/submissions.js';
export { Waitlist } from './resources/waitlist.js';

export {
  DEFAULT_WEBHOOK_TOLERANCE_SECONDS,
  SUPDESK_EVENT_ID_HEADER,
  SUPDESK_SIGNATURE_HEADER,
  SUPDESK_SIGNATURE_V2_HEADER,
  SUPDESK_TIMESTAMP_HEADER,
  Webhooks,
  computeWebhookSignature,
  constructEvent,
  constructEventFromRequest,
  constructEventV2,
  constructEventV2FromRequest,
  verifyWebhookSignature,
  verifyWebhookSignatureV2,
  type PostMergedData,
  type SupDeskWebhookEnvelope,
  type SupDeskWebhookEvent,
  type SupDeskWebhookEventType,
  type UnknownEventData,
  type VerifyWebhookOptions,
  type VerifyWebhookV2Options,
  type WebhookPayload,
} from './webhooks.js';

export type {
  ChangelogLocale,
  DeviceContext,
  DeviceParams,
  Locale,
  ModerationStatus,
  Open,
  PostStatus,
  PostUpdateParams,
} from './types/common.js';
export type * from './types/beta.js';
export type * from './types/changelog.js';
export type * from './types/customers.js';
export type * from './types/events.js';
export type * from './types/feedback.js';
export type * from './types/help-center.js';
export type * from './types/messages.js';
export type * from './types/submissions.js';
export type * from './types/waitlist.js';
