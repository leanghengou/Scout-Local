import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------Set save state of a lead-----------------
// The client sends the state it wants (saved: true/false), so repeated clicks can't flip it twice.
router.post('/api/save-lead', requireAuth, async (req, res) => {
  const { lead_id, saved } = req.body ?? {};
  if (!lead_id) return res.status(400).json({ error: 'lead_id is missing' });
  if (typeof saved !== 'boolean') return res.status(400).json({ error: 'saved must be true or false' });

  const supabase = supabaseForUser(req.accessToken);

  // Upsert only touches the saved column on an existing row.
  const { data, error } = await supabase
    .from('user_leads')
    .upsert(
      { user_id: req.user.id, business_id: lead_id, saved },
      { onConflict: 'user_id,business_id' }
    )
    .select('id, saved')
    .single();

  if (error) {
    console.error('save-lead upsert failed:', error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ message: data.saved ? 'Lead saved' : 'Lead unsaved', data });
});

export default router;
