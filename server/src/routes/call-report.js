import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

router.post('/api/report-submit', requireAuth, async (req, res) => {
  const { business_id, note, outcome, pickedDate, followUp } = req.body ?? {};
  if (!business_id || !outcome) return res.status(400).json({ error: 'Form data is missing' });

  // Lead status per outcome. The status check only allows the values below,
  // so "call back later" is saved as "called".
  const statusByOutcome = {
    interested: 'interested',
    closed_deal: 'closed',
  };
  const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? '');

  const status = statusByOutcome[outcome] ?? 'called';
  const followUpDate = [pickedDate, followUp].find(isDate);
  const supabase = supabaseForUser(req.accessToken);

  // Add the lead, or update it if the business is already in the table.
  const { data: userLead, error: leadError } = await supabase
    .from('user_leads')
    .upsert(
      {
        user_id: req.user.id,
        business_id,
        status,
        ...(followUpDate && { follow_up_date: followUpDate }),
        ...(note && { notes: note }),
      },
      { onConflict: 'user_id,business_id' }
    )
    .select('id')
    .single();

  if (leadError) return res.status(400).json({ error: leadError.message });

  // Log the call against the lead.
  const { error: logError } = await supabase.from('contact_logs').insert({
    user_id: req.user.id,
    user_lead_id: userLead.id,
    method: 'call',
    outcome,
    notes: note ?? null,
  });

  if (logError) return res.status(400).json({ error: logError.message });

  return res.status(201).json({ message: 'Call logged' });
});

export default router;
