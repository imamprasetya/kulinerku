import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, Customer } from '../db';
import { BadRequestError } from '../errors/custom.errors';

// Menambahkan customer baru ke database
export async function addCustomer(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, phone } = req.body;

    const db = await readDb();

    // Periksa apakah email sudah terdaftar
    const emailExists = db.customers.some(
      (c) => c.email.toLowerCase() === email.toLowerCase()
    );
    if (emailExists) {
      throw new BadRequestError(`Customer with email ${email} already exists`);
    }

    const newCustomer: Customer = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      createdAt: new Date().toISOString(),
    };

    db.customers.push(newCustomer);
    await writeDb(db);

    res.status(201).json({
      status: 'success',
      data: newCustomer,
    });
  } catch (error) {
    next(error);
  }
}

// Mengambil semua data customer
export async function getCustomers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const db = await readDb();
    res.status(200).json({
      status: 'success',
      data: db.customers,
    });
  } catch (error) {
    next(error);
  }
}
