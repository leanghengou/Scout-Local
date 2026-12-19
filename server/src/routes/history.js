import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { supabaseForUser } from "../lib/supabase.js";

const router = Router();

// -------------History tab-----------------
router.get("/api/history", requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from("contact_logs")
    .select(
      `
      id,
      method,
      outcome,
      notes,
      contacted_at,
      user_lead:user_leads (
        id,
        status,
        follow_up_date,
        business:businesses (
          id,
          google_place_id,
          name,
          address,
          phone,
          website,
          rating,
          review_count,
          lead_score
        )
      )
    `,
    )
    .eq("user_id", req.user.id)
    .order("contacted_at", { ascending: false });

  if (error) {
    console.error("history fetch failed:", error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res
    .status(200)
    .json({ message: "Contact logs retrieved successfully", data });
});

export default router;
