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
exports.addOrder = addOrder;
exports.getOrders = getOrders;
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../db");
const custom_errors_1 = require("../errors/custom.errors");
/**
 * Adds a new order to the database.
 */
function addOrder(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { customer_id, items, total_price } = req.body;
            const db = yield (0, db_1.readDb)();
            // Verify customer exists
            const customerExists = db.customers.some((c) => c.id === customer_id);
            if (!customerExists) {
                throw new custom_errors_1.NotFoundError(`Customer with ID ${customer_id} not found`);
            }
            const newOrder = {
                id: crypto_1.default.randomUUID(),
                customer_id,
                items,
                total_price,
                createdAt: new Date().toISOString(),
            };
            db.orders.push(newOrder);
            yield (0, db_1.writeDb)(db);
            res.status(201).json({
                status: 'success',
                data: newOrder,
            });
        }
        catch (error) {
            next(error);
        }
    });
}
/**
 * Retrieves orders. Filters by customer_id if provided.
 */
function getOrders(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const customerId = req.query.customer_id;
            const db = yield (0, db_1.readDb)();
            if (customerId !== undefined) {
                if (typeof customerId !== 'string' || customerId.trim() === '') {
                    res.status(200).json({
                        status: 'success',
                        data: [],
                    });
                    return;
                }
                // Verify customer exists if customer_id is provided
                const customerExists = db.customers.some((c) => c.id === customerId);
                if (!customerExists) {
                    throw new custom_errors_1.NotFoundError(`Customer with ID ${customerId} not found`);
                }
                const filteredOrders = db.orders.filter((o) => o.customer_id === customerId);
                res.status(200).json({
                    status: 'success',
                    data: filteredOrders,
                });
                return;
            }
            // If no customer_id filter, return all orders
            res.status(200).json({
                status: 'success',
                data: db.orders,
            });
        }
        catch (error) {
            next(error);
        }
    });
}
//# sourceMappingURL=order.controller.js.map