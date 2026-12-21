import { APIRequestContext, APIResponse } from '@playwright/test';
import { ShopUser } from './testData';

// Relative to the project's baseURL, so BASE_URL also moves the API calls
const API_BASE = '/api';

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: {
    usertype: { usertype: string };
    category: string;
  };
}

export interface ProductsResponse {
  responseCode: number;
  products?: Product[];
  message?: string;
}

interface MessageResponse {
  responseCode: number;
  message: string;
}

/**
 * Typed wrapper around the automationexercise.com API.
 *
 * Note: this API always answers with HTTP 200 and puts the "real" status
 * into the JSON body as `responseCode`, so we check that field, not response.status().
 * Write endpoints expect form data (not JSON).
 */
export class ShopApiClient {
  constructor(private readonly request: APIRequestContext) {}

  /** Parses the JSON body, with a readable error if the site sent something else (e.g. an outage page). */
  private async readJson<T>(response: APIResponse, action: string): Promise<T> {
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`${action}: expected JSON but got HTTP ${response.status()} with body "${text.slice(0, 200)}"`);
    }
  }

  async getProducts(): Promise<ProductsResponse> {
    const response = await this.request.get(`${API_BASE}/productsList`);
    return this.readJson<ProductsResponse>(response, 'getProducts');
  }

  async searchProducts(keyword: string): Promise<ProductsResponse> {
    const response = await this.request.post(`${API_BASE}/searchProduct`, {
      form: { search_product: keyword },
    });
    return this.readJson<ProductsResponse>(response, 'searchProducts');
  }

  /** Sends the search request without the required search_product field. */
  async searchProductsWithoutKeyword(): Promise<ProductsResponse> {
    const response = await this.request.post(`${API_BASE}/searchProduct`);
    return this.readJson<ProductsResponse>(response, 'searchProductsWithoutKeyword');
  }

  async createAccount(user: ShopUser): Promise<void> {
    const response = await this.request.post(`${API_BASE}/createAccount`, {
      form: {
        name: user.name,
        email: user.email,
        password: user.password,
        title: user.title,
        birth_date: user.birthDay,
        birth_month: user.birthMonth,
        birth_year: user.birthYear,
        firstname: user.firstName,
        lastname: user.lastName,
        company: user.company,
        address1: user.address1,
        address2: user.address2,
        country: user.country,
        zipcode: user.zipcode,
        state: user.state,
        city: user.city,
        mobile_number: user.mobileNumber,
      },
    });
    const body = await this.readJson<MessageResponse>(response, 'createAccount');
    if (body.responseCode !== 201) {
      throw new Error(`createAccount failed: ${body.responseCode} ${body.message}`);
    }
  }

  async deleteAccount(email: string, password: string): Promise<void> {
    const response = await this.request.delete(`${API_BASE}/deleteAccount`, {
      form: { email, password },
    });
    const body = await this.readJson<MessageResponse>(response, 'deleteAccount');
    if (body.responseCode !== 200) {
      throw new Error(`deleteAccount failed: ${body.responseCode} ${body.message}`);
    }
  }

  /**
   * Deletes the account if it exists. Used for cleanup after tests that may stop before
   * the account was created, so a missing account does not add a second, misleading error.
   * Returns false when there was no account to delete.
   */
  async deleteAccountIfExists(email: string, password: string): Promise<boolean> {
    const response = await this.request.delete(`${API_BASE}/deleteAccount`, {
      form: { email, password },
    });
    const body = await this.readJson<MessageResponse>(response, 'deleteAccountIfExists');
    if (body.responseCode === 404) return false;
    if (body.responseCode !== 200) {
      throw new Error(`deleteAccount failed: ${body.responseCode} ${body.message}`);
    }
    return true;
  }

  async verifyLogin(email: string, password: string): Promise<boolean> {
    const response = await this.request.post(`${API_BASE}/verifyLogin`, {
      form: { email, password },
    });
    const body = await this.readJson<MessageResponse>(response, 'verifyLogin');
    return body.responseCode === 200;
  }
}
