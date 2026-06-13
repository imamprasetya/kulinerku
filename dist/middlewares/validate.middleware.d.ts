import type { Request, Response, NextFunction } from 'express';
export type ValidatorFunc = (body: any) => string | null;
export declare function validateBody(validator: ValidatorFunc): (req: Request, _res: Response, next: NextFunction) => void;
export declare function validateCustomerSchema(body: any): string | null;
export declare function validateOrderSchema(body: any): string | null;
//# sourceMappingURL=validate.middleware.d.ts.map