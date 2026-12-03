"use strict";
/**
 * AI Transcription Router
 *
 * Proxies audio transcription requests to Flask AI service.
 * Handles multipart file uploads and forwards to Whisper API via Flask.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const form_data_1 = __importDefault(require("form-data"));
const session_1 = require("../auth/session");
const config_1 = require("../config");
const transcriptionRouter = (0, express_1.Router)();
// Configure multer for memory storage (temporary, file not saved to disk)
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024, // 25MB max (Whisper API limit)
    },
    fileFilter: (_req, file, cb) => {
        // Accept common audio formats
        const allowedMimeTypes = [
            'audio/webm',
            'audio/mp4',
            'audio/mpeg',
            'audio/m4a',
            'audio/wav',
            'audio/ogg',
        ];
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error(`Unsupported audio format: ${file.mimetype}`));
        }
    },
});
/**
 * POST /api/ai/transcribe
 * Transcribe audio file to text
 *
 * Auth: requires valid session
 *
 * Request: multipart/form-data with 'audio' file
 *
 * Response:
 * {
 *   "transcript": "transcribed text",
 *   "language": "en",
 *   "confidence": 0.85,
 *   "source": "openai_whisper"
 * }
 *
 * Error response:
 * {
 *   "error": "api_key_missing" | "transcription_failed" | ...,
 *   "message": "Clear fallback message for user"
 * }
 */
transcriptionRouter.post('/transcribe', async (req, res) => {
    const session = await (0, session_1.requireSession)(req, res);
    if (!session)
        return;
    // Use multer middleware inline
    upload.single('audio')(req, res, async (err) => {
        if (err) {
            if (err instanceof multer_1.default.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    res.status(400).json({
                        error: 'file_too_large',
                        message: 'Audio file exceeds 25MB limit. Please record a shorter clip or type your entry.',
                    });
                    return;
                }
            }
            res.status(400).json({
                error: 'upload_failed',
                message: err.message || 'Audio upload failed. Please try again or type your entry.',
            });
            return;
        }
        if (!req.file) {
            res.status(400).json({
                error: 'no_file',
                message: 'No audio file provided. Please record audio or type your entry.',
            });
            return;
        }
        try {
            // Forward audio to Flask AI service
            const flaskUrl = config_1.config.flaskAiUrl || 'http://localhost:5000';
            const formData = new form_data_1.default();
            formData.append('audio', req.file.buffer, {
                filename: req.file.originalname || 'audio.webm',
                contentType: req.file.mimetype,
            });
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 35000); // 35s timeout (Whisper can take 30s)
            try {
                const response = await fetch(`${flaskUrl}/api/ai/transcribe`, {
                    method: 'POST',
                    body: formData,
                    headers: formData.getHeaders(),
                    signal: controller.signal,
                });
                clearTimeout(timeoutId);
                const result = await response.json();
                if (!response.ok) {
                    // Flask returned an error - pass it through
                    res.status(response.status).json(result);
                    return;
                }
                // Success - return transcript
                res.json(result);
            }
            catch (fetchErr) {
                clearTimeout(timeoutId);
                if (fetchErr.name === 'AbortError') {
                    res.status(503).json({
                        error: 'transcription_timeout',
                        message: 'Voice transcription timed out. Please try again or type your entry.',
                    });
                    return;
                }
                console.error('[transcription] Flask fetch error:', fetchErr);
                res.status(503).json({
                    error: 'ai_service_unavailable',
                    message: 'Voice transcription service is unavailable. Please type your entry instead.',
                });
                return;
            }
        }
        catch (err) {
            console.error('[transcription] Unexpected error:', err);
            res.status(500).json({
                error: 'internal_error',
                message: 'Voice transcription failed. Please type your entry instead.',
            });
        }
    });
});
exports.default = transcriptionRouter;
//# sourceMappingURL=transcriptionRouter.js.map