<!-- Copilot / AI agent instructions for the Veegie (kissanconnectb2b) codebase -->
# Quick Onboarding for AI Coding Agents

Purpose: give an AI agent the minimal, high-signal context needed to be productive editing, debugging, and extending this repository.

- **Big picture**: This is a Next.js 14 App Router monorepo-style PWA (frontend) backed by Prisma/Postgres, Redis, BullMQ and serverless API routes. Frontend code lives in `app/` (App Router), UI primitives in `components/ui/`, and business logic/services in `lib/` and `components/*`. Database schema is in `prisma/schema.prisma` and server runtime helpers are in `lib/*`.

- **Important files to open first**:
  - `README.md` — project overview and commands
  - `app/layout.tsx`, `app/page.tsx` — top-level app layout and entry
  - `lib/db.ts` — Prisma client usage pattern
  - `prisma/schema.prisma` — DB models and relations
  - `next.config.js` and `public/sw.js` — PWA / service-worker configuration
  - `components/`, `lib/services/` — where feature logic and helpers live

- **Runtime / dev commands** (copyable):
  - Install: `pnpm install`
  - Dev: `pnpm dev` (Next.js dev server on :3000)
  - Build: `pnpm build`
  - Start prod: `pnpm start`
  - Prisma: `pnpm prisma generate` then `pnpm prisma db push` (optional `pnpm prisma db seed`)
  - Lint: `pnpm lint`

- **Env & secrets**: copy `.env.example` → `.env.local` and fill keys. OTP/auth uses Twilio; NextAuth is configured in code—see `lib/auth.ts` and `.env.*` usage. Do not hardcode secrets.

- **Patterns & conventions specific to this repo**:
  - TypeScript strict mode is used — prefer typed interfaces and explicit return types.
  - Next.js App Router: use server components for data fetching when possible; use client components only when hooks or browser APIs are required.
  - Data fetching: server-side / route handlers use Prisma via `lib/db.ts`; client caching uses TanStack Query — look for `lib/services` and `hooks`.
  - State: small ephemeral state in React + Zustand for cross-cutting client state; carts/favorites use `cart-context.tsx` and `favorites-context.tsx`.
  - UI: `components/ui/` uses shadcn/ui primitives — follow existing classNames/Tailwind utility structure when adding components.
  - PWA: service worker + Workbox present — changes to caching must consider `public/sw.js` and `next-pwa` config.

- **Where to implement features / common edit locations** (examples):
  - Add a new page or API: `app/<route>/page.tsx` or `app/api/<route>/route.ts`
  - Backend logic / helpers: `lib/services/*`, `lib/utils.ts`
  - DB changes: edit `prisma/schema.prisma`, run `pnpm prisma generate` and `pnpm prisma db push`, and add migrations if needed.
  - Forms/validation: use `react-hook-form` + `zod` as in existing components.

- **Auth & OTP flow**: Phone OTP implemented with NextAuth + Redis for OTP storage — see `lib/auth.ts`, `lib/notification-service.ts`, and `README.md` notes. When modifying auth, ensure Redis TTL semantics remain (OTP expiry ~5 minutes).

- **Testing & verification steps to include with changes**:
  - Start dev server and manually test the route/component at `http://localhost:3000`.
  - If DB model changes are made, run `pnpm prisma generate` and `pnpm prisma db push`, then `pnpm prisma db seed` if seeds exist.
  - For UI changes, verify Tailwind classes and run a local build `pnpm build` to catch compile-time issues.

- **Commit message convention (agent guidance)**: include the task/subtask id when present (example from task workflow):
  `feat(<module>): Implement X — task 12.3` or `fix(auth): Correct OTP expiry — task 7.1`

- **Agent-specific workflow notes (project-level)**:
  - This repository is integrated into broader agent tooling in the workspace (see `ai-employee` docs). If working under a Task Master subtask, append implementation planning notes to the subtask before editing, and include the subtask id in the commit message.
  - If changes require infra/secret updates, flag them in the PR description and list required environment variables (do not provide secret values).

- **Where to look for additional AI/agent rules and examples**:
  - Agent playbooks & rules: `../ai-employee/CLAUDE.md` and `../ai-employee/.cursor/rules/` contain task/workflow guidance and cursor/MCP patterns used by agents in this workspace. Follow the Task Master workflow when available.

If anything here is unclear or you want the instructions expanded (e.g., adding example apply_patch snippets for common edits), tell me which section to elaborate. 
