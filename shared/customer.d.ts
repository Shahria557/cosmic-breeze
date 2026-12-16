import type { Customer } from '../src/lib/types';
export type CustomerErrors = Partial<Record<keyof Customer, string>>;
export function normalizePhone(value: unknown): string;
export function validateDelivery(input: unknown, options?: { requireEmail?: boolean }): { value: Customer; errors: CustomerErrors };
