/**
 * Test data factory - every call returns a brand-new user,
 * so tests never depend on (or collide with) an existing account.
 */

export interface ShopUser {
  title: 'Mr' | 'Mrs';
  name: string;
  email: string;
  password: string;
  birthDay: string;
  birthMonth: string; // Month number as string, e.g. '5'
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export interface CardDetails {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

const COUNTRIES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function uniqueId(): string {
  // Date.now() alone can collide when tests run in parallel workers
  return `${Date.now()}${randomInt(100, 999)}`;
}

export function generateUser(): ShopUser {
  const id = uniqueId();
  const firstName = 'Test';
  const lastName = `User${id.slice(-6)}`;

  return {
    title: Math.random() < 0.5 ? 'Mr' : 'Mrs',
    name: `pwuser${id}`,
    email: `pwuser${id}@example.com`,
    password: `Pw!${id}`,
    birthDay: String(randomInt(1, 28)),
    birthMonth: String(randomInt(1, 12)),
    birthYear: String(randomInt(1970, 2000)),
    firstName,
    lastName,
    company: `QA Company ${id.slice(-4)}`,
    address1: `${randomInt(1, 999)} Test Street`,
    address2: `Apartment ${randomInt(1, 99)}`,
    country: COUNTRIES[randomInt(0, COUNTRIES.length - 1)],
    state: 'Test State',
    city: 'Test City',
    zipcode: String(randomInt(10000, 99999)),
    mobileNumber: `2${randomInt(1000000, 9999999)}`,
  };
}

/** Fake card - the practice site accepts any values. */
export function generateCard(user: ShopUser): CardDetails {
  return {
    nameOnCard: `${user.firstName} ${user.lastName}`,
    cardNumber: '4111111111111111',
    cvc: String(randomInt(100, 999)),
    expiryMonth: String(randomInt(1, 12)).padStart(2, '0'),
    expiryYear: String(new Date().getFullYear() + randomInt(1, 5)),
  };
}

/** Turns a price label like "Rs. 1500" into 1500. */
export function parsePrice(text: string): number {
  return Number(text.replace(/[^0-9]/g, ''));
}
