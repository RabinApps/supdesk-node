import type { PaginationParams } from './common.js';

export interface Customer {
  id: string;
  email: string;
  name: string | null;
  /** ISO 8601 timestamp. */
  created_at: string;
  /** Set when this customer is linked to another as the same person. */
  primary_customer_id: string | null;
}

export interface LinkedCustomer {
  id: string;
  email: string;
  name: string | null;
}

/** A customer fetched by id or updated, which includes the customers linked to it. */
export interface CustomerWithLinks extends Customer {
  linked_customers: LinkedCustomer[];
}

export interface CustomerListParams extends PaginationParams {
  /** Searches name and email. */
  q?: string;
}

export interface CustomerCreateParams {
  email: string;
  name?: string;
}

export interface CustomerUpdateParams {
  /** `null` clears it. */
  name?: string | null;
  /** Links this customer to another as the same person; `null` unlinks. */
  primary_customer_id?: string | null;
}
