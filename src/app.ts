import express from 'express';
import cors from 'cors';
import { customerRouter } from './routes/customer.routes';
import { orderRouter } from './routes/order.routes';
import { errorHandler } from './middlewares/error.middleware';

// Inisialisasi aplikasi Express
const app = express();

// Konfigurasi middleware global
app.use(cors());
app.use(express.json());

// Pendaftaran rute API utama
app.use('/customers', customerRouter);
app.use('/orders', orderRouter);

// Penanganan error global
app.use(errorHandler);

export { app };