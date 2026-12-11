import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

// -----------Middleware - RequireAuth-------
router.get("/api/me", requireAuth, (req, res) => res.json({
  id: req.user.id,
  email: req.user.email
}));

export default router;
