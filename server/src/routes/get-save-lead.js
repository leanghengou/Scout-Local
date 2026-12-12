import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------Get saved state of a lead, or all saved leads-----------------
router.get('/api/get-save-lead', requireAuth, async (req, res) => {
  const supabase = supabaseForUser(req.accessToken);
  const lead_id = req.query.lead_id;

  // With lead_id: the saved state of one lead (used by its row button).
  if (lead_id) {
    const { data: existing, error: findError } = await supabase
      .from('user_leads')
      .select('id, saved')
      .eq('user_id', req.user.id)
      .eq('business_id', lead_id)
      .maybeSingle();

    if (findError) {
      console.error('get-save-lead lookup failed:', findError.code, findError.message);
      return res.status(400).json({ error: findError.message });
    }

    return res.status(200).json({ message: 'ok', data: { saved: existing?.saved ?? false } });
  }

  // Without lead_id: every saved lead, with its business fields.
  const { data, error } = await supabase
    .from('user_leads')
    .select('id, saved, businesses(id, google_place_id, name, phone, address, website, rating, review_count, lead_score)')
    .eq('user_id', req.user.id)
    .eq('saved', true)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('get-save-lead list failed:', error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ message: 'Saved leads', data });
});

export default router;
