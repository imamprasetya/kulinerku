import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { readDb, writeDb, Order } from '../db';
import { NotFoundError } from '../errors/custom.errors';

// Menambahkan order baru ke database
export async function addOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { customer_id, items, total_price } = req.body;

    const db = await readDb();

    // Verifikasi bahwa customer terdaftar
    const customerExists = db.customers.some((c) => c.id === customer_id);
    if (!customerExists) {
      throw new NotFoundError(`Customer with ID ${customer_id} not found`);
    }

    const newOrder: Order = {
      id: crypto.randomUUID(),
      customer_id,
      items,
      total_price,
      createdAt: new Date().toISOString(),
    };

    db.orders.push(newOrder);
    await writeDb(db);

    res.status(201).json({
      status: 'success',
      data: newOrder,
    });
  } catch (error) {
    next(error);
  }
}

// Mengambil daftar order (dengan filter customer_id jika dilampirkan)
export async function getOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const customerId = req.query.customer_id;
    const db = await readDb();

    if (customerId !== undefined) {
      if (typeof customerId !== 'string' || customerId.trim() === '') {
        res.status(200).json({
          status: 'success',
          data: [],
        });
        return;
      }

      // Verifikasi bahwa customer terdaftar jika customer_id dilampirkan
      const customerExists = db.customers.some((c) => c.id === customerId);
      if (!customerExists) {
        throw new NotFoundError(`Customer with ID ${customerId} not found`);
      }

      const filteredOrders = db.orders.filter((o) => o.customer_id === customerId);
      res.status(200).json({
        status: 'success',
        data: filteredOrders,
      });
      return;
    }

    // Jika tidak ada penyaringan customer_id, kembalikan semua data order
    res.status(200).json({
      status: 'success',
      data: db.orders,
    });
  } catch (error) {
    next(error);
  }
}
