"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addCustomer = addCustomer;
exports.getCustomers = getCustomers;
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../db");
const custom_errors_1 = require("../errors/custom.errors");
/**
 * Adds a new customer to the database.
 */
function addCustomer(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { name, email, phone } = req.body;
            const db = yield (0, db_1.readDb)();
            // Check if email already exists
            const emailExists = db.customers.some((c) => c.email.toLowerCase() === email.toLowerCase());
            if (emailExists) {
                throw new custom_errors_1.BadRequestError(`Customer with email ${email} already exists`);
            }
            const newCustomer = {
                id: crypto_1.default.randomUUID(),
                name,
                email,
                phone,
                createdAt: new Date().toISOString(),
            };
            db.customers.push(newCustomer);
            yield (0, db_1.writeDb)(db);
            res.status(201).json({
                status: 'success',
                data: newCustomer,
            });
        }
        catch (error) {
            next(error);
        }
    });
}
/**
 * Retrieves all customers.
 */
function getCustomers(_req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const db = yield (0, db_1.readDb)();
            res.status(200).json({
                status: 'success',
                data: db.customers,
            });
        }
        catch (error) {
            next(error);
        }
    });
}
//# sourceMappingURL=customer.controller.js.map