import type { Page } from '../core/pagination.js';
import { encodePathSegment, toQuery } from '../core/query.js';
import type {
  Customer,
  CustomerCreateParams,
  CustomerListParams,
  CustomerUpdateParams,
  CustomerWithLinks,
} from '../types/customers.js';
import type { CallOptions } from './base.js';
import { APIResource } from './base.js';

/** The people who contact you. Available whichever features the project has on. */
export class Customers extends APIResource {
  /** `GET /customers` — auto-paging. */
  list(params: CustomerListParams = {}, options?: CallOptions): Promise<Page<Customer>> {
    return this.listPage<Customer>('/customers', toQuery(params), options);
  }

  /** `GET /customers/:id` */
  get(id: string, options?: CallOptions): Promise<CustomerWithLinks> {
    return this.unwrap<CustomerWithLinks>('GET', `/customers/${encodePathSegment(id)}`, {
      options,
    });
  }

  /** `POST /customers` — returns the existing customer when the email is already known. */
  create(params: CustomerCreateParams, options?: CallOptions): Promise<Customer> {
    return this.unwrap<Customer>('POST', '/customers', { body: params, options });
  }

  /** `PATCH /customers/:id` — rename, or link to another customer as the same person. */
  update(
    id: string,
    params: CustomerUpdateParams,
    options?: CallOptions,
  ): Promise<CustomerWithLinks> {
    return this.unwrap<CustomerWithLinks>('PATCH', `/customers/${encodePathSegment(id)}`, {
      body: params,
      options,
    });
  }

  /**
   * `DELETE /customers/:id` — needs the `admin` scope.
   *
   * **Also deletes the customer's threads, posts and satisfaction ratings.** To
   * stop grouping two customers, update `primary_customer_id` to `null` instead.
   */
  delete(id: string, options?: CallOptions): Promise<void> {
    return this.empty('DELETE', `/customers/${encodePathSegment(id)}`, { options });
  }
}
