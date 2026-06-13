import fs from 'fs/promises';
import path from 'path';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customer_id: string;
  items: string[];
  total_price: number;
  createdAt: string;
}

export interface Database {
  customers: Customer[];
  orders: Order[];
}

const DB_PATH = path.resolve(process.cwd(), 'db.json');

// Antrean penulisan sederhana untuk mencegah persaingan data saat penulisan bersamaan
let isWriting = false;
const writeQueue: (() => void)[] = [];

async function acquireLock(): Promise<void> {
  if (!isWriting) {
    isWriting = true;
    return;
  }
  return new Promise<void>((resolve) => {
    writeQueue.push(resolve);
  });
}

function releaseLock(): void {
  if (writeQueue.length > 0) {
    const next = writeQueue.shift();
    if (next) {
      next();
    }
  } else {
    isWriting = false;
  }
}

// Membaca data dari berkas db.json (otomatis membuat default data jika file kosong/invalid)
export async function readDb(): Promise<Database> {
  try {
    const rawData = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(rawData) as Database;
  } catch (error: any) {
    // Jika file tidak ada atau format JSON salah, inisialisasi ulang dengan data default
    const defaultData: Database = { customers: [], orders: [] };
    await writeDb(defaultData);
    return defaultData;
  }
}

// Menulis data ke berkas db.json menggunakan mekanisme FIFO queue agar data aman dari korup
export async function writeDb(data: Database): Promise<void> {
  await acquireLock();
  try {
    const tempPath = `${DB_PATH}.tmp`;
    // Tulis ke berkas sementara (.tmp), lalu ganti nama secara atomik agar file tidak rusak jika terputus di tengah jalan
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tempPath, DB_PATH);
  } finally {
    releaseLock();
  }
}
