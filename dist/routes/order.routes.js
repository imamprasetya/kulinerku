"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderRouter = void 0;
const express_1 = __importDefault(require("express"));
const order_controller_1 = require("../controllers/order.controller");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const orderRouter = express_1.default.Router();
exports.orderRouter = orderRouter;
orderRouter.post('/', (0, validate_middleware_1.validateBody)(validate_middleware_1.validateOrderSchema), order_controller_1.addOrder);
orderRouter.get('/', order_controller_1.getOrders);
//# sourceMappingURL=order.routes.js.map