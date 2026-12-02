# Approvals

A tool that sends, spends credits, connects an outside service or deletes data is gated. Its description says
send, spend, access or delete.

- When your client supports elicitation, the server asks the user with a form before a spend, access or delete tool
  runs. The form names the action and, for a spend, the price. Nothing runs when the user declines or cancels.
- Send tools, and every gated tool on a client without elicitation: ask the user first. Name the action and, for a
  spend, the price from dryRun. Then call the tool with confirm: true.
- dryRun: true (or post_quote) never needs approval. It returns the price and spends nothing.
- Never set confirm: true on your own. Set it only after the user approved this exact action.
