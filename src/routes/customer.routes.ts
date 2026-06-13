import express from 'express';
import { addCustomer, getCustomers } from '../controllers/customer.controller';
import { validateBody, validateCustomerSchema } from '../middlewares/validate.middleware';

// Router untuk rute /customers
const customerRouter = express.Router();

// Menambahkan customer baru dengan validasi data masukan
customerRouter.post('/', validateBody(validateCustomerSchema), addCustomer);

// Mengambil daftar seluruh customer
customerRouter.get('/', getCustomers);

export { customerRouter };
