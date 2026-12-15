import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------------------get business from supabase sql--------------
// Each business gets its lead `status`, `call_count`, `called` and `last_called_at`.

router.get('/api/businesses', requireAuth, async (req, res) => {
  const supabase = supabaseForUser(req.accessToken);

  const [businesses, leads, logs] = await Promise.all([
    supabase.from('businesses').select('*').order('lead_score', { ascending: false }),
    supabase.from('user_leads').select('id, business_id, status').eq('user_id', req.user.id),
    supabase
      .from('contact_logs')
      .select('contacted_at, lead:user_leads(business_id)')
      .eq('user_id', req.user.id)
      .order('contacted_at', { ascending: false }),
  ]);

  if (businesses.error || leads.error || logs.error) {
    return res.status(400).json({ error: 'Failed to fetch businesses' });
  }

  // Logs are newest first, so the first log for a business is its last call.
  const data = businesses.data.map((business) => {
    const lead = leads.data.find((row) => row.business_id === business.id);
    const calls = logs.data.filter((log) => log.lead.business_id === business.id);
    return {
      ...business,
      lead_id: lead?.id ?? null,
      status: lead?.status ?? 'not_contacted',
      called: calls.length > 0,
      call_count: calls.length,
      last_called_at: calls[0]?.contacted_at ?? null,
    };
  });

  res.status(201).json({ message: 'Saved successfully', data });
});

export default router;
