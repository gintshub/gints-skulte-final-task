import { APIRequestContext } from '@playwright/test';
import { ShopUser } from './testData';

const API_BASE = 'https://automationexercise.com/api';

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
 * into the JSON body as `responseCode`, so we check that field, not res.status().
 * Write endpoints expect form data (not JSON).
 */
export class ShopApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getProducts(): Promise<ProductsResponse> {
    const res = await this.request.get(`${API_BASE}/productsList`);
    return (await res.json()) as ProductsResponse;
  }

  async searchProducts(keyword: string): Promise<ProductsResponse> {
    const res = await this.request.post(`${API_BASE}/searchProduct`, {
      form: { search_product: keyword },
    });
    return (await res.json()) as ProductsResponse;
  }

  /** Sends the search request without the required search_product field. */
  async searchProductsWithoutKeyword(): Promise<ProductsResponse> {
    const res = await this.request.post(`${API_BASE}/searchProduct`);
    return (await res.json()) as ProductsResponse;
  }

  async createAccount(user: ShopUser): Promise<void> {
    const res = await this.request.post(`${API_BASE}/createAccount`, {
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
    const body = (await res.json()) as MessageResponse;
    if (body.responseCode !== 201) {
      throw new Error(`createAccount failed: ${body.responseCode} ${body.message}`);
    }
  }

  async deleteAccount(email: string, password: string): Promise<void> {
    const res = await this.request.delete(`${API_BASE}/deleteAccount`, {
      form: { email, password },
    });
    const body = (await res.json()) as MessageResponse;
    if (body.responseCode !== 200) {
      throw new Error(`deleteAccount failed: ${body.responseCode} ${body.message}`);
    }
  }

  async verifyLogin(email: string, password: string): Promise<boolean> {
    const res = await this.request.post(`${API_BASE}/verifyLogin`, {
      form: { email, password },
    });
    const body = (await res.json()) as MessageResponse;
    return body.responseCode === 200;
  }
}
