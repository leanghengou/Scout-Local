import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------------------contact list from the contact_threads view--------------
// One row per lead that has been contacted. Sorted in SQL: most recent last_update first.
// Saved-only leads (no call, email or visit, so last_update is null) are left out: they live in the Saved list.

router.get('/api/contact-box', requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('contact_threads')
    .select('*')
    .eq('user_id', req.user.id)
    .not('last_update', 'is', null)
    .order('last_update', { ascending: false });

  if (error) {
    console.error('contact-box list failed:', error.code, error.message);
    return res.status(400).json({ error: 'Failed to fetch data' });
  }

  res.status(200).json({ threads: data });
});

export default router;
