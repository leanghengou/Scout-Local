import { Router } from 'express';
import { supabaseForUser } from '../lib/supabase.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

// One lead's call and email thread, plus the business's contact details for the header.
router.get('/api/contact-box/:userLeadId', requireAuth, async (req, res) => {
  const { userLeadId } = req.params;
  const supabase = supabaseForUser(req.accessToken);

  const [logs, lead] = await Promise.all([
    supabase
      .from('contact_thread_logs')
      .select('*')
      .eq('lead_id', userLeadId)
      .order('contact_date', { ascending: true }),
    supabase
      .from('user_leads')
      .select('business:businesses(address, phone, email)')
      .eq('id', userLeadId)
      .maybeSingle(),
  ]);

  if (logs.error || lead.error) {
    const error = logs.error ?? lead.error;
    console.error('contact-box thread failed:', error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ logs: logs.data, business: lead.data?.business ?? null });
});

export default router;
