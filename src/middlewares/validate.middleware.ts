import type { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../errors/custom.errors';

export type ValidatorFunc = (body: any) => string | null;

export function validateBody(validator: ValidatorFunc) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.body || typeof req.body !== 'object') {
      next(new BadRequestError('Request body must be a valid JSON object'));
      return;
    }
    const errorMsg = validator(req.body);
    if (errorMsg) {
      next(new BadRequestError(errorMsg));
      return;
    }
    next();
  };
}

// Regex untuk validasi email dasar
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Regex untuk validasi telepon dasar (membolehkan angka, spasi, tanda tambah, strip, kurung)
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export function validateCustomerSchema(body: any): string | null {
  const { name, email, phone } = body;

  if (name === undefined || name === null) return 'Field "name" is required';
  if (typeof name !== 'string' || name.trim() === '') return 'Field "name" must be a non-empty string';

  if (email === undefined || email === null) return 'Field "email" is required';
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) return 'Field "email" must be a valid email address';

  if (phone === undefined || phone === null) return 'Field "phone" is required';
  if (typeof phone !== 'string' || !PHONE_REGEX.test(phone)) return 'Field "phone" must be a valid phone number (7 to 20 digits)';

  return null;
}

export function validateOrderSchema(body: any): string | null {
  const { customer_id, items, total_price } = body;

  if (customer_id === undefined || customer_id === null) return 'Field "customer_id" is required';
  if (typeof customer_id !== 'string' || customer_id.trim() === '') return 'Field "customer_id" must be a non-empty string';

  if (items === undefined || items === null) return 'Field "items" is required';
  if (!Array.isArray(items)) return 'Field "items" must be an array';
  if (items.length === 0) return 'Field "items" cannot be empty';
  for (let i = 0; i < items.length; i++) {
    if (typeof items[i] !== 'string' || items[i].trim() === '') {
      return `Item at index ${i} must be a non-empty string`;
    }
  }

  if (total_price === undefined || total_price === null) return 'Field "total_price" is required';
  if (typeof total_price !== 'number' || total_price <= 0) return 'Field "total_price" must be a positive number';

  return null;
}
