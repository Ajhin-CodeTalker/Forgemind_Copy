"use strict";
/**
 * Owned item photo upload routes.
 * POST /inventory/photos - upload a photo for owned items
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.photoItems = photoItems;
exports.validateOwnedPhotoReferences = validateOwnedPhotoReferences;
exports.createInventoryPhotosRouter = createInventoryPhotosRouter;
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const crypto_1 = require("crypto");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const session_1 = require("../auth/session");
const photoLimits_1 = require("../marketplace/photoLimits");
const db_1 = require("../db");
// Outside the public /uploads static directory.
const UPLOADS_DIR = path.join(__dirname, '../../private/inventory-photos');
/** Verify file type from magic bytes */
function verifyFileType(buffer) {
    const jpeg = photoLimits_1.MAGIC_BYTES.jpeg.every((byte, i) => buffer[i] === byte);
    if (jpeg)
        return 'image/jpeg';
    const png = photoLimits_1.MAGIC_BYTES.png.every((byte, i) => buffer[i] === byte);
    if (png)
        return 'image/png';
    // WebP: first 4 bytes are RIFF, bytes 8-11 are WEBP
    const webp = buffer.slice(0, 4).every((byte, i) => photoLimits_1.MAGIC_BYTES.webp[i] === byte) &&
        buffer.slice(8, 12).toString() === 'WEBP';
    if (webp)
        return 'image/webp';
    return null;
}
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: photoLimits_1.MAX_PHOTO_BYTES },
});
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const filenamePattern = new RegExp(`^${UUID}\\.(?:png|jpg|webp)$`, 'i');
const userPattern = new RegExp(`^${UUID}$`, 'i');
async function photoItems(filename, viewer, legacy) {
    const suffix = legacy ? `/uploads/owned-items/${filename}` : `/inventory/photos/${filename}`;
    return (0, db_1.query)(`SELECT a.user_id,
       ARRAY(SELECT DISTINCT h.person FROM inventory_item_history i
         CROSS JOIN LATERAL (VALUES (i.from_user_id), (i.to_user_id)) h(person)
         WHERE i.item_id = a.attire_id AND h.person IS NOT NULL) AS owners,
       EXISTS (SELECT 1 FROM listings l WHERE l.item_id = a.attire_id AND l.listing_status = 'active') AS active,
       EXISTS (SELECT 1 FROM structured_offers o JOIN listings l ON l.listing_id = o.listing_id
         WHERE (l.item_id = a.attire_id OR o.offered_item_id = a.attire_id)
           AND (o.proposer_user_id = $2 OR l.seller_user_id = $2)) AS party
     FROM owned_attire a
     WHERE EXISTS (SELECT 1 FROM jsonb_array_elements_text(COALESCE(a.photo_urls, '[]'::jsonb)) p(url)
       WHERE p.url = $1 OR ($3::boolean AND right(p.url, length($1)) = $1))`, [suffix, viewer, legacy]);
}
async function existingPrivatePhoto(base, filename, owners) {
    for (const owner of [...new Set(owners)]) {
        if (!userPattern.test(owner))
            continue;
        const file = path.join(base, owner, filename);
        try {
            await fs.promises.access(file);
            return file;
        }
        catch (error) {
            if (error.code !== 'ENOENT')
                throw error;
        }
    }
    return null;
}
/** New inventory references must point to the owner's uploaded file or an
 * already-owned legacy reference. This prevents claiming another user's old
 * public URL in order to pass the legacy retrieval check. */
async function validateOwnedPhotoReferences(owner, refs) {
    if (!Array.isArray(refs) || refs.length > 5)
        return false;
    const uuid = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
    if (!new RegExp(`^${uuid}$`, 'i').test(owner))
        return false;
    for (const ref of refs) {
        if (ref === null)
            continue;
        if (typeof ref !== 'string')
            return false;
        const match = new RegExp(`^/inventory/photos/(${uuid}\\.(?:png|jpg|webp))$`, 'i').exec(ref);
        if (match) {
            const items = await photoItems(match[1], owner, false);
            const owned = items.filter(item => item.user_id === owner);
            if (items.length && !owned.length)
                return false;
            const locations = [owner, ...owned.flatMap(item => item.owners)];
            if (!await existingPrivatePhoto(UPLOADS_DIR, match[1], locations))
                return false;
            continue;
        }
        const legacy = new RegExp(`(?:^|https?://[^/]+)(/uploads/owned-items/${uuid}\\.(?:png|jpg|webp))$`, 'i').exec(ref);
        if (!legacy)
            return false;
        const rows = await (0, db_1.query)(`SELECT EXISTS (SELECT 1 FROM owned_attire o CROSS JOIN LATERAL jsonb_array_elements_text(COALESCE(o.photo_urls, '[]'::jsonb)) p(url) WHERE o.user_id = $1 AND right(p.url, length($2)) = $2) AS found`, [owner, legacy[1]]);
        if (!rows[0]?.found)
            return false;
        try {
            await fs.promises.access(path.join(__dirname, '../../uploads/owned-items', path.basename(legacy[1])));
        }
        catch {
            return false;
        }
    }
    return true;
}
/**
 * POST /inventory/photos
 * Upload a single photo for an owned item.
 * Returns {photo_id, url} with full URL for cross-device persistence.
 */
function createInventoryPhotosRouter(options = {}) {
    const router = express_1.default.Router();
    const authenticate = options.authenticate ?? session_1.requireSession;
    const uploadsDir = options.uploadsDir ?? UPLOADS_DIR;
    const legacyDir = options.legacyDir ?? path.join(__dirname, '../../uploads/owned-items');
    const isReferenced = options.isReferenced ?? (async (owner, suffix) => {
        const rows = await (0, db_1.query)(`SELECT EXISTS (SELECT 1 FROM owned_attire o CROSS JOIN LATERAL jsonb_array_elements_text(COALESCE(o.photo_urls, '[]'::jsonb)) p(url) WHERE o.user_id = $1 AND right(p.url, length($2)) = $2) AS found`, [owner, suffix]);
        return !!rows[0]?.found;
    });
    const auth = async (req, res, next) => {
        try {
            const user = await authenticate(req, res);
            if (user) {
                res.locals.inventoryOwner = user.user_id;
                next();
            }
        }
        catch (error) {
            next(error);
        }
    };
    const photoPath = (owner, filename) => {
        const uuid = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
        if (!new RegExp(`^${uuid}$`, 'i').test(owner) || !new RegExp(`^${uuid}\\.(?:png|jpg|webp)$`, 'i').test(filename))
            return null;
        return path.join(uploadsDir, owner, filename);
    };
    router.post('/photos', auth, upload.single('photo'), async (req, res, next) => {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'no_file', message: 'No photo file provided.' });
            }
            const mime = verifyFileType(req.file.buffer);
            if (!mime) {
                return res.status(400).json({ error: 'unsupported_type', message: 'File is not a valid JPEG, PNG or WebP image.' });
            }
            const photoId = (0, crypto_1.randomUUID)();
            const extension = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
            const filename = `${photoId}.${extension}`;
            const filePath = photoPath(res.locals.inventoryOwner, filename);
            if (!filePath)
                return res.status(400).json({ error: 'invalid_owner' });
            await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
            await fs.promises.writeFile(filePath, req.file.buffer, { flag: 'wx' });
            res.json({ photo_id: photoId, url: `/inventory/photos/${filename}` });
        }
        catch (error) {
            next(error);
        }
    });
    router.get('/photos/:filename', auth, async (req, res, next) => {
        const filename = req.params.filename;
        const viewer = res.locals.inventoryOwner;
        if (!filenamePattern.test(filename) || !userPattern.test(viewer))
            return res.status(404).end();
        try {
            const items = await photoItems(filename, viewer, false);
            const authorized = items.filter(item => item.user_id === viewer || item.active || item.party);
            // Pending uploads have no item row yet and may only be read from the uploader's own folder.
            const locations = authorized.flatMap(item => [item.user_id, ...item.owners]);
            if (items.length === 0)
                locations.push(viewer);
            const file = await existingPrivatePhoto(uploadsDir, filename, locations);
            if (!file)
                return res.status(404).end();
            res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
            return res.sendFile(file, error => { if (error && !res.headersSent)
                next(error); });
        }
        catch (error) {
            if (error.code === 'ENOENT')
                return res.status(404).end();
            return next(error);
        }
    });
    router.get('/photos/legacy/:filename', auth, async (req, res, next) => {
        const filename = req.params.filename;
        if (!photoPath(res.locals.inventoryOwner, filename))
            return res.status(404).end();
        try {
            const items = await photoItems(filename, res.locals.inventoryOwner, true);
            if (!items.some(item => item.user_id === res.locals.inventoryOwner || item.active || item.party))
                return res.status(404).end();
            res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
            return res.sendFile(path.join(legacyDir, filename), error => { if (error && !res.headersSent)
                res.status(404).end(); });
        }
        catch (error) {
            return next(error);
        }
    });
    router.delete('/photos/:filename', auth, async (req, res, next) => {
        const file = photoPath(res.locals.inventoryOwner, req.params.filename);
        if (!file)
            return res.status(404).end();
        try {
            if (await isReferenced(res.locals.inventoryOwner, `/inventory/photos/${req.params.filename}`))
                return res.status(409).json({ error: 'photo_in_use' });
            await fs.promises.unlink(file);
            return res.status(204).end();
        }
        catch (error) {
            if (error.code === 'ENOENT')
                return res.status(404).end();
            return next(error);
        }
    });
    /** Handle 413 payload too large from multer */
    router.use((err, req, res, next) => {
        if (err instanceof multer_1.default.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ error: 'photo_too_large', message: 'Photo exceeds 5 MB limit.' });
        }
        next(err);
    });
    return router;
}
exports.default = createInventoryPhotosRouter();
//# sourceMappingURL=photosRouter.js.map