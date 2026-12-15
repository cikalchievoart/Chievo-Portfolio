# ADR-0001: Clean Architecture, Hybrid Persistence, and Uniform Naming

- **Date:** 2026-12-15
- **Status:** Accepted
- **Scope:** Full-stack reorganization of Chievo-Portfolio (`src/`, `app/`, `tests/`, `scripts/`)

## Context
The initial Next.js 15 codebase placed domain types, database schemas, infrastructure utilities (R2, JWT, SMTP, SVG CAPTCHA), seed data, and React components inside flat top-level folders (`types/`, `db/`, `lib/`, `data/`, `components/`, `app/api/`). Route handlers combined request parsing, business rules, Drizzle queries, and HTTP response formatting directly.

## Decisions

### 1. Four-Layer Clean Architecture Under `src/`
All business logic and adapters are organized under `src/` with strict inward dependency flow enforced automatically via `scripts/check-architecture-boundaries.mjs` (`npm run arch:check`):
- `src/domain/`: Pure framework-agnostic entities, value objects, domain services, typed errors, and repository/gateway ports.
- `src/application/`: DTOs and use-case orchestrators depending exclusively on `src/domain/`.
- `src/infrastructure/`: Concrete adapters implementing domain ports (Drizzle ORM repositories & mappers, Cloudflare R2 media adapter, Nodemailer SMTP gateway, Jose JWT Edge service, Bcrypt hasher, SVG CAPTCHA service, InMemory rate limiter, Next cache revalidator, OpenAPI spec builder).
- `src/composition/`: Dependency wiring containers (`Portfolio`, `Auth`, `Contact`, `Analytics`, `Media`, `System`) connecting use cases with infrastructure implementations.
- `src/presentation/`: HTTP controllers (`src/presentation/http/controllers/`) and modular Next.js UI layers (`shared/`, `features/portfolio/`, `features/admin/`, `features/api-docs/`).

### 2. Next.js `app/` Routes as Thin Adapters
- `app/api/**/route.ts` retains JSDoc `@swagger` annotations for `next-swagger-doc` while delegating execution to `*Controller` instances.
- `app/**/page.tsx` and `app/admin/dashboard/layout.tsx` delegate UI rendering to `@presentation/features/**` views/components and server data fetching to `@composition/**`.

### 3. Hybrid Drizzle Persistence & Edge Middleware Compatibility
- `DrizzleSchema.ts` and `DrizzleClient.ts` support both Cloudflare D1 (binding) and LibSQL/SQLite fallback with unified schema migrations in `drizzle/`.
- `middleware.ts` imports only Edge-safe modules (`JoseTokenService`, `HttpAuthContext`) without bundling Node-only modules (`nodemailer`, `bcryptjs`, `@aws-sdk/client-s3`).

### 4. Uniform Naming Standard (Enforced by `npm run arch:check`)
- Domain entities: PascalCase **without** `Entity` suffix (`Project.ts`, `Profile.ts`).
- Value objects / Domain services / Errors / Ports: `*ValueObject.ts`, `*DomainService.ts`, `*Error.ts`, `*Repository.ts` / `*Port.ts`.
- Use cases & DTOs: `*UseCase.ts`, `*Dto.ts`.
- Composition containers: `*Container.ts`.
- HTTP Controllers: `*Controller.ts`.
- Shared UI: `App*.tsx`; Portfolio UI: `Portfolio*.tsx`; Admin Views: `Admin*View.tsx`.

## Consequences
- Positive: Domain and application rules are testable in isolation via Vitest without launching Next.js or database servers; boundary and naming regressions fail CI immediately via `npm run arch:check`.
- Trade-off: Adding new endpoints or UI modules requires following the layer & naming conventions across `domain -> application -> infrastructure -> composition -> presentation`.
