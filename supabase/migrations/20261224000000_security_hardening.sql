-- Extra hardening on top of 20261216000000_dye_monkey_admin.sql.
-- Safe to run more than once. Nothing here changes what the Express server
-- (service role) can do; it only closes leftovers for the public API roles.

-- The order-number sequence: the public roles have no reason to touch it.
revoke all on sequence dm_order_number_seq from anon, authenticated;

-- Already set in the first migration; repeated so the view keeps running with the caller's rights, never a way
-- around Row Level Security if someone grants it to a public role later.
alter view dm_customer_stats set (security_invoker = true);

-- Trigger helper: callable only by the database itself.
revoke execute on function dm_touch_updated_at() from public, anon, authenticated;
