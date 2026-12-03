# Ophanim Client Portal

This is the external client React/Vite application, separate from the sibling internal CRM. Keep its client-company and published-work boundary intact. CRM documentation lives in `../react-frontend/docs`.

- Before editing a route, consult `../react-frontend/docs/product/ROUTE_INVENTORY.md`, its `docs/design/pages/client-portal` specification, `docs/design/DESIGN_SYSTEM.md`, and `docs/qa/IMPLEMENTATION_PROGRESS.md`.
- Use existing workspace, chat and storage domain contracts. Never fetch internal tasks/notes or trust a company ID without server authorization. Comments, versioned review decisions and shared pins use canonical persisted events.
- Keep DM Sans, Ophanim branding, blue actions, neutral surfaces and neutral black dark mode. Reuse portal components; avoid overlapping UI dependencies.
- Preserve current URLs, company switching, draft recovery, private files, auth/recovery and demo isolation. Mock values belong only to `src/data/demo.ts` or explicit development fixtures.
- Validate meaningful changes with `npx tsc -b`, `npm run lint`, relevant `npm test` suites and `npm run build`; inspect real rendered desktop/mobile states, both themes and keyboard overlays. Record unavailable authenticated checks honestly in the central QA progress.
- Web research uses Agent Reach and its documented backends first, then Firecrawl only when needed. Preserve unrelated working-tree changes and never expose secrets or weaken RLS for a preview.
