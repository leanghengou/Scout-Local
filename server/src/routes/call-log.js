import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

router.post('/api/call-log', requireAuth, async (req, res) => {
  const { lead_id } = req.body ?? {};
  if (!lead_id) return res.status(400).json({ error: 'lead_id is missing' });


// ----------------------Update user_lead----------------
  const { data: userLead, error:leadError } = await supabaseForUser(req.accessToken)
    .from('user_leads')
    .upsert(
      { user_id: req.user.id, business_id: lead_id, status: 'called' },
      { onConflict: 'user_id,business_id' }
    ).select('id')
  .single();

  if (leadError) {
    console.error('user_leads upsert failed:', leadError.code, leadError.message);
    return res.status(400).json({ error: leadError.message });
  }

// ----------------------Update contact_logs----------------
  const { error: logError } = await supabaseForUser(req.accessToken)
    .from('contact_logs')
    .insert(
      { user_id: req.user.id, user_lead_id: userLead.id, method:'call' }
    )


  if (logError) {
    console.error('contact_logs insert failed:', logError.code, logError.message);
    return res.status(400).json({ error: logError.message });
  }

  return res.status(201).json({ message: 'Update lead and contact logs successfully!'});

});

export default router;
