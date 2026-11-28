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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Drive watcher eligibility from the same scroll progress as music slowdown; schedule its first appearance by elapsed eligible time or reading progress so fast readers do not miss it.
- Keep watcher timing and audio glitch rules in browser-safe pure helpers with focused tests; suspend scroll-driven audio updates during a glitch so scrolling cannot overwrite it.
- Compose the story foundation with independently oriented transparent assets, intersected edge masks and an inherited surface color; keep masks aligned with the rendered edges so the scenery stays continuous across viewport sizes.
- Keep the secret Wordle rules in a pure module, use compare-words for letter scoring, and retain failed solutions in tab-scoped session storage; this is an ephemeral game gate, not account authentication or a security boundary.
- Keep the story sponsor reveal in StorySponsor with a one-shot viewport observer and reduced-motion-aware CSS, so its animation stays separate from story progression and audio.
- Keep the hidden good-side passage rules (unlock chance, stages, IBAN achievement in localStorage) in src/lib/good-side.ts with tests; GoodSide unmounts story effects via onUnlock so they stop abruptly.
