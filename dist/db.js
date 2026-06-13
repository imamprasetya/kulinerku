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
exports.readDb = readDb;
exports.writeDb = writeDb;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const DB_PATH = path_1.default.resolve(process.cwd(), 'db.json');
// Simple write queue to prevent race conditions during concurrent write operations
let isWriting = false;
const writeQueue = [];
function acquireLock() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!isWriting) {
            isWriting = true;
            return;
        }
        return new Promise((resolve) => {
            writeQueue.push(resolve);
        });
    });
}
function releaseLock() {
    if (writeQueue.length > 0) {
        const next = writeQueue.shift();
        if (next) {
            next();
        }
    }
    else {
        isWriting = false;
    }
}
/**
 * Reads data from db.json.
 * Automatically initializes db.json if it doesn't exist or is invalid.
 */
function readDb() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const rawData = yield promises_1.default.readFile(DB_PATH, 'utf-8');
            return JSON.parse(rawData);
        }
        catch (error) {
            // If file doesn't exist or is invalid JSON, initialize it
            const defaultData = { customers: [], orders: [] };
            yield writeDb(defaultData);
            return defaultData;
        }
    });
}
/**
 * Writes data to db.json.
 * Uses a FIFO queue to guarantee serialized writes and prevent corruption.
 */
function writeDb(data) {
    return __awaiter(this, void 0, void 0, function* () {
        yield acquireLock();
        try {
            const tempPath = `${DB_PATH}.tmp`;
            // Write to temporary file first, then rename atomically to prevent data corruption on partial write
            yield promises_1.default.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
            yield promises_1.default.rename(tempPath, DB_PATH);
        }
        finally {
            releaseLock();
        }
    });
}
//# sourceMappingURL=db.js.map