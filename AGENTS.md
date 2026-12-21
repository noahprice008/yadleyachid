<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- Keep the app entirely browser-side: React memory is the only user-data store, and the sole external API client is the typed n8n webhook client with mock mode on by default; this protects sensitive financial documents and meets the no-persistence requirement.
- Define report line keys and report calculations in `src/lib/report.ts` and reuse them across editing, mocks and exports so every output shows the same values.
- Run receipt date checks, line re-categorization, the miscellaneous line and statement estimates in the browser (`src/lib/report.ts`, applied in `report-context.tsx` around the compile call); the n8n workflow only reads and sums, so these rules stay testable and cannot be double counted.
- The admin dashboard reads everything through the `AdminDataSource` interface in `src/lib/admin-data.ts` (sample data until the workflow reports usage) and shows aggregate counts only; its login in `src/config/admin.ts` is a browser-side screen gate, not security, so never put user report data behind it.

