"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.customerRouter = void 0;
const express_1 = __importDefault(require("express"));
const customer_controller_1 = require("../controllers/customer.controller");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const customerRouter = express_1.default.Router();
exports.customerRouter = customerRouter;
customerRouter.post('/', (0, validate_middleware_1.validateBody)(validate_middleware_1.validateCustomerSchema), customer_controller_1.addCustomer);
customerRouter.get('/', customer_controller_1.getCustomers);
//# sourceMappingURL=customer.routes.js.map