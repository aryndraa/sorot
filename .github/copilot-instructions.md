# SOROT — GitHub Copilot Workspace Instructions

Before proposing or writing any code in this repository:
1. Read `AGENTS.md`, `CONTRIBUTING.md`, `docs/design.md`, `docs/coding-standards.md`, and `docs/architecture.md`.
2. Strictly respect panel folder ownership (**Arya** = `government/*`, `admin/*`, `supabase/*`; **Sanjaya** = `(public)/*`, `(auth)/*`, `user/*`) and place every component inside `src/components/<panel>/`. Do not modify `src/app/globals.css`, `src/app/layout.tsx`, or `src/components/shared/*` without explicit permission.
3. Follow **Single Light Theme** (`#FFFFFF`, `#F4F4F6`, `#0D0D0F`, `#E62E2D`, no `.dark` or `dark:*`), **`Manrope`** (`font-medium` high-contrast body `#0D0D0F`/`#3F3F46`, `font-bold` headings), no eyebrow badges above headings, no unnecessary `uppercase`, and GPU-only (`transform`/`opacity`) animations.
4. Use Next.js App Router (`next@latest`), Tailwind CSS v4, `shadcn/ui`, Server Components by default, `kebab-case` filenames, Zod validation, and standardized `{ success, message, data/error }` API responses.
5. Verify with `npx tsc --noEmit` and `npm run lint` before completing work.
