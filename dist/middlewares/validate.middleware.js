"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = validateBody;
exports.validateCustomerSchema = validateCustomerSchema;
exports.validateOrderSchema = validateOrderSchema;
const custom_errors_1 = require("../errors/custom.errors");
function validateBody(validator) {
    return (req, _res, next) => {
        if (!req.body || typeof req.body !== 'object') {
            next(new custom_errors_1.BadRequestError('Request body must be a valid JSON object'));
            return;
        }
        const errorMsg = validator(req.body);
        if (errorMsg) {
            next(new custom_errors_1.BadRequestError(errorMsg));
            return;
        }
        next();
    };
}
// Regex for basic email validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Regex for basic phone validation (allows digits, spaces, plus sign, dashes, parentheses)
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;
function validateCustomerSchema(body) {
    const { name, email, phone } = body;
    if (name === undefined || name === null)
        return 'Field "name" is required';
    if (typeof name !== 'string' || name.trim() === '')
        return 'Field "name" must be a non-empty string';
    if (email === undefined || email === null)
        return 'Field "email" is required';
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email))
        return 'Field "email" must be a valid email address';
    if (phone === undefined || phone === null)
        return 'Field "phone" is required';
    if (typeof phone !== 'string' || !PHONE_REGEX.test(phone))
        return 'Field "phone" must be a valid phone number (7 to 20 digits)';
    return null;
}
function validateOrderSchema(body) {
    const { customer_id, items, total_price } = body;
    if (customer_id === undefined || customer_id === null)
        return 'Field "customer_id" is required';
    if (typeof customer_id !== 'string' || customer_id.trim() === '')
        return 'Field "customer_id" must be a non-empty string';
    if (items === undefined || items === null)
        return 'Field "items" is required';
    if (!Array.isArray(items))
        return 'Field "items" must be an array';
    if (items.length === 0)
        return 'Field "items" cannot be empty';
    for (let i = 0; i < items.length; i++) {
        if (typeof items[i] !== 'string' || items[i].trim() === '') {
            return `Item at index ${i} must be a non-empty string`;
        }
    }
    if (total_price === undefined || total_price === null)
        return 'Field "total_price" is required';
    if (typeof total_price !== 'number' || total_price <= 0)
        return 'Field "total_price" must be a positive number';
    return null;
}
//# sourceMappingURL=validate.middleware.js.map