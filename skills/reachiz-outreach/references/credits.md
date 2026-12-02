# Credits

- get_credits shows the balance. It needs a key with billing access; get_started says when the key lacks it.
- post_searches costs credits for each lead it finds, so maxResults caps the spend. post_companies_search costs
  credits only when it finds the company. Revealing an email or a phone costs credits; a miss costs 0.
- post_quote (or dryRun: true on the tool) returns the most it can cost before anything is spent. A search can cost less when it finds fewer leads.
- When credits run low, get_credits_packs lists the packs and post_credits_checkout returns a checkout link for the
  user to open. Never pay for the user.
- Autopilot needs a trial or a paid plan. post_billing_trial and post_billing_checkout return a
  link for the user to open; put_billing_plan charges the card on file at once, so it needs the user's approval.
