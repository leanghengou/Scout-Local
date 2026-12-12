import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------Get business detail-----------------
router.get('/api/business/:businessId', requireAuth, async (req, res) => {

  const { businessId } = req.params;
const { data, error } = await supabaseForUser(req.accessToken)
.from('businesses')
.select('*')
.eq('id', businessId)
.single()

if (error) {
    console.error('business detail fetch failed:', error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ message: 'Business detail successfully obtain', data });
});

export default router;
