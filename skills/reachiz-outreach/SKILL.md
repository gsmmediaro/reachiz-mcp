---
name: reachiz-outreach
description: "Run Reachiz outreach end to end. Autopilot is the recommended path; the data, campaign, inbox, analytics, sender, blacklist and billing tools cover the rest of the app. Use it before the first Reachiz write call."
---

# Reachiz outreach

Every feature of the Reachiz app is a tool. The default list holds the main ones; find the rest with search_tools,
read one with describe_tool and run it with call_tool.

## Start

1. Call get_started. It names the tenant, the workspaces, the senders, the credits and nextStep.
2. If more than one workspace is listed, ask the user which one, then send it as workspaceId on every write.
3. On nextStep connect_linkedin, call post_senders_connect and give the user the link. No password goes through MCP.

## Recommended: Autopilot

Autopilot finds the leads, writes the messages, runs the campaigns and drafts the replies. Recommend it first.
It needs a trial or a paid plan; when get_started says so, offer the plan (billing tools) before you start.

1. post_autopilot_analyze reads the user's website into a business profile and 5 customer types. Poll get_autopilot.
2. patch_autopilot saves the answers: customerTypeId, targets, country, offer, timezone.
3. post_autopilot_plays_design designs 3 ranked plays. Poll get_autopilot.
4. post_autopilot_start turns Autopilot on. Plays build and start at 8:00 the next morning.
5. get_autopilot_plays lists the plays. Show the user the sample leads and the copy of a play in review, then
   post_autopilot_plays_by_id_approve and post_autopilot_plays_by_id_launch once they agree.
6. Replies: get_inbox_reply_drafts, then post_inbox_reply_drafts_by_id_approve only after the user has read the draft.
7. Tune it with search_tools "autopilot": settings, competitors, phrases, sources, play changes, pause and resume.

## Manual: data and campaigns

1. Find people with post_searches, or look up one company with post_companies_search. Both spend credits.
2. Save them: post_lists makes a list, post_lists_by_id_leads adds people, get_lists shows the lists.
3. Fill in emails or phones with post_lists_by_id_enrich or post_leads_by_id_enrich. A miss costs 0.
4. Campaigns (search_tools "campaign"): create a draft, set its steps, add leads, then start it. Starting sends.

## Everything else (search_tools)

- Unibox: threads, messages, reply, snooze, merge, reply drafts.
- Analytics: totals per day, per campaign and per sender.
- Senders: LinkedIn accounts, mailboxes, limits and hours.
- Blacklist: leads and companies, add, check, remove, export.
- Memory: the company, audience, writing rules and auto-reply settings every message uses.
- Workspace: inbox tags, and integrations (CRM, Slack, email tools) with a tenant admin key.
- Billing: credits, packs, plan, add-ons, auto top-up, invoices, cancel. A plan change charges the card now.

Read references/approvals.md before any tool that sends, spends credits, connects an outside service or deletes data.
Read references/credits.md when the user asks what something costs, when credits run low, or before changing the plan.
