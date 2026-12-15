-- One row per business for the contact log list: this user's lead status and call totals.
-- Runs as the caller (security_invoker), so row-level security on user_leads and contact_logs
-- limits the leads and calls to the signed-in user.
-- Sorting is done by the query that reads this view (most recent call first).

create or replace view contact_business_list with (security_invoker = true) as
select
  b.*,
  ul.id                                  as lead_id,
  coalesce(ul.status, 'not_contacted')   as status,
  count(cl.id)                           as call_count,
  count(cl.id) > 0                       as called,
  max(cl.contacted_at)                   as last_called_at
from businesses b
left join user_leads ul
  on ul.business_id = b.id
left join contact_logs cl
  on cl.user_lead_id = ul.id
group by b.id, ul.id, ul.status;
