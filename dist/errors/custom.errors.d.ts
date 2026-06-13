export declare class AppError extends Error {
    readonly statusCode: number;
    constructor(message: string, statusCode: number);
}
export declare class BadRequestError extends AppError {
    constructor(message: string);
}
export declare class NotFoundError extends AppError {
    constructor(message: string);
}
//# sourceMappingURL=custom.errors.d.ts.map