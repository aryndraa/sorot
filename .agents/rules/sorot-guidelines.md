---
trigger: always_on
---

# SOROT Workspace Rules (Techomfest 2026)

1. **Always read project context before coding:** Check `AGENTS.md`, `CONTRIBUTING.md`, and the relevant section of `docs/prd.md`, `docs/architecture.md`, `docs/design.md`, `docs/coding-standards.md`, `docs/landing-page-spec.md`, `docs/auth-pages-spec.md`, `docs/qa-test-plan.md`, and `docs/roadmap.md` before creating or editing code.
2. **Product Name:** Always use **SOROT** (never *PantauBangun*).
3. **Respect Folder Ownership:**
   - Dev 1 (Arya): `government/*`, `admin/*`, `supabase/*`.
   - Dev 2 (Sanjaya): `(public)/*`, `(auth)/*`, `user/*`.
   - Shared / Locked (`src/app/globals.css`, `src/app/layout.tsx`, `components/shared`, `components/ui`, `lib`, `types`, `docs`): do not modify unless explicitly requested with coordination/PR review.
4. **Organize Components Strictly by Panel (`src/components/<panel>/`):**
   - Always place every new component inside the folder matching the panel where it is used:
     - `src/components/public/` for Public Website (`src/app/(public)/*`)
     - `src/components/auth/` for Auth pages (`src/app/(auth)/*`)
     - `src/components/user/` for Citizen/User Panel (`src/app/user/*`)
     - `src/components/government/` for Government Panel (`src/app/government/*`)
     - `src/components/admin/` for Super Admin Panel (`src/app/admin/*`)
     - `src/components/shared/` ONLY for components reused across 2+ panels
     - `src/components/ui/` ONLY for `shadcn/ui` primitives
   - Subfolders by feature/page inside a panel folder (e.g., `src/components/public/projects/`, `src/components/admin/agencies/`) are allowed when a panel grows large. Never place components directly at the root of `src/components/` or put single-panel components into `shared/`.
5. **Enforce Standards & Latest Stack:** Always use the latest stable versions of Next.js (`next@latest`, App Router), Tailwind CSS (`tailwindcss@latest` / v4 CSS-first config), and `shadcn/ui` (`shadcn@latest`). Enforce TypeScript strict, `kebab-case` files, Server Components by default, Zod server validation, standardized `{ success, message, data/error }` API responses, exact DB enums from `docs/architecture.md`, single light-theme semantic tokens with `Manrope` typography (`font-medium` body with high-contrast dark text `#0D0D0F`/`#3F3F46`, `font-bold` headings, avoiding light/washed-out gray body text and unnecessary `uppercase` styling) and lightweight GPU-only (`transform`/`opacity`, `once: true`, `prefers-reduced-motion`, no scroll-jacking) animations from `docs/design.md` (no dark mode), and graceful AI fallback (NFR-12).
6. **Verify before finishing:** Run typecheck and lint (`npx tsc --noEmit`, `npm run lint`) when code is present.
