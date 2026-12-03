import { Router, type Request, type Response } from 'express';
import { materialCatalog, parseMaterialRequest, suggestMaterials } from '../ai/materials';
import { CORRECTION_CONSENT_TEXT, CORRECTION_CONSENT_VERSION, CORRECTION_RETENTION_DAYS,
  exportCorrections, isCorrectionId, newCorrection, parseCorrection, type CorrectionStore } from './corrections';

interface Options {
  requireUser: (req: Request, res: Response) => Promise<{ user_id: string } | null>;
  store: CorrectionStore;
  now?: () => Date;
}
/** Labels-only APIs; no model calls, uploads, training or inventory writes. */
export function createLearningRouter(options: Options): Router {
  const router = Router();
  router.use((_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
  router.use(async (req, res, next) => {
    try {
      const user = await options.requireUser(req, res);
      if (user) { res.locals.correctionUser = user.user_id; next(); }
    } catch { res.status(503).json({ error: 'learning_unavailable' }); }
  });
  router.get('/materials/catalog', (_req, res) => { res.json(materialCatalog()); });
  router.post('/materials', (req, res) => {
    const value = parseMaterialRequest(req.body);
    if (!value) { res.status(400).json({ error: 'invalid_material_request' }); return; }
    res.json(suggestMaterials(value));
  });
  router.get('/corrections/policy', (_req, res) => {
    res.json({ consent_version: CORRECTION_CONSENT_VERSION, text: CORRECTION_CONSENT_TEXT,
      retention_days: CORRECTION_RETENTION_DAYS, stores_photos: false, trains_automatically: false });
  });
  router.post('/corrections', async (req, res) => {
    const value = parseCorrection(req.body);
    if (!value) { res.status(400).json({ error: 'invalid_or_unconfirmed_correction' }); return; }
    try {
      const record = newCorrection(res.locals.correctionUser, value, options.now?.() ?? new Date());
      await options.store.insert(record);
      res.status(201).json({ id: record.id, created_at: record.created_at, expires_at: record.expires_at });
    } catch { res.status(503).json({ error: 'learning_unavailable' }); }
  });
  router.get('/corrections/export', async (_req, res) => {
    try {
      const now = options.now?.() ?? new Date();
      const rows = await options.store.list(res.locals.correctionUser, now.toISOString());
      const output = exportCorrections(rows, res.locals.correctionUser, now);
      res.setHeader('Content-Disposition', 'attachment; filename="forgemind-corrections.ndjson"');
      res.type('application/x-ndjson').send(output ? output + '\n' : '');
    } catch { res.status(503).json({ error: 'learning_unavailable' }); }
  });
  const remove = async (req: Request, res: Response) => {
    const id = req.params.id;
    if (id !== undefined && !isCorrectionId(id)) { res.status(400).json({ error: 'invalid_correction_id' }); return; }
    try {
      const deleted = await options.store.remove(res.locals.correctionUser, id);
      res.json({ deleted });
    } catch { res.status(503).json({ error: 'learning_unavailable' }); }
  };
  router.delete('/corrections/:id', remove);
  router.delete('/corrections', remove);
  return router;
}
