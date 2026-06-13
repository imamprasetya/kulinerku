import express from 'express';
import { addOrder, getOrders } from '../controllers/order.controller';
import { validateBody, validateOrderSchema } from '../middlewares/validate.middleware';

// Router untuk rute /orders
const orderRouter = express.Router();

// Menambahkan order baru dengan validasi data masukan
orderRouter.post('/', validateBody(validateOrderSchema), addOrder);

// Mengambil daftar seluruh order (bisa difilter menggunakan customer_id)
orderRouter.get('/', getOrders);

export { orderRouter };
