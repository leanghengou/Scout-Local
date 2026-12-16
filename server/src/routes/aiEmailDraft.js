import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';
import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const router = Router();

router.post('/api/ai-draft-email', requireAuth, async (req, res) => {
  const { lead_id } = req.body ?? {};
  if (!lead_id) return res.status(400).json({ error: 'lead_id is missing' });


// ----------------------Update user_lead----------------
  const { data: lead, error:leadError } = await supabaseForUser(req.accessToken)
    .from('user_leads')
    .select('status, businesses(name, website, rating, review_count), contact_logs(outcome, notes, contacted_at)')
    .eq('id', lead_id)
    .single();

  if (leadError) {
    console.error('user_leads retrive info failed:', leadError.code, leadError.message);
    return res.status(400).json({ error: leadError.message });
  }
    // Turn it into a prompt
    
  const business = lead.businesses;
  const calls = (lead.contact_logs ?? [])
    .map((log) => `- ${log.contacted_at.slice(0, 10)}: ${log.outcome ?? 'called'}. ${log.notes ?? ''}`)
    .join('\n');

  const prompt = `You write short, friendly follow-up emails for a salesperson who sells websites and marketing to local businesses.

Business: ${business.name}
Website: ${business.website ?? 'none'}
Rating: ${business.rating ?? 'unknown'} (${business.review_count ?? 0} reviews)
Status: ${lead.status}

Call notes:
${calls || 'No calls yet.'}

Write a follow-up email under 120 words, based on these notes. Return only the email.`;


  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
    });
    res.json({ draft: response.text });
  } catch (err) {
    console.error('email-draft gemini failed:', err.status, err.message);
    if (err.status === 503) {
      return res.status(503).json({ error: 'The AI is busy right now, try again in a minute.' });
    }
    if (err.status === 429) {
      return res.status(429).json({ error: 'Daily AI limit reached, try again later.' });
    }
    res.status(502).json({ error: 'Could not create a draft.' });
  }
 

});

export default router;
