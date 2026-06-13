import type { Request, Response, NextFunction } from 'express';
/**
 * Adds a new order to the database.
 */
export declare function addOrder(req: Request, res: Response, next: NextFunction): Promise<void>;
/**
 * Retrieves orders. Filters by customer_id if provided.
 */
export declare function getOrders(req: Request, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=order.controller.d.ts.map