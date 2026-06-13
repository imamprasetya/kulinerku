"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const custom_errors_1 = require("../errors/custom.errors");
function errorHandler(err, _req, res, _next) {
    if (err instanceof custom_errors_1.AppError) {
        res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
        });
        return;
    }
    // Log unexpected errors
    console.error('Unhandled server error:', err);
    res.status(500).json({
        status: 'error',
        message: 'Internal Server Error',
    });
}
//# sourceMappingURL=error.middleware.js.map