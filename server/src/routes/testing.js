import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

router.post('/api/testing', requireAuth, async (req, res) => {
  const { texttest, numbertest } = req.body;

  const { data, error } = await supabaseForUser(req.accessToken)
    .from('testing')
    .insert([{ texttest, numbertest }])
 // Returns the newly created row (including its generated id)

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  res.status(201).json({ message: 'Saved successfully', data });
});

export default router;
