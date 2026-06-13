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
/**
 * Reads data from db.json.
 * Automatically initializes db.json if it doesn't exist or is invalid.
 */
export declare function readDb(): Promise<Database>;
/**
 * Writes data to db.json.
 * Uses a FIFO queue to guarantee serialized writes and prevent corruption.
 */
export declare function writeDb(data: Database): Promise<void>;
//# sourceMappingURL=db.d.ts.map