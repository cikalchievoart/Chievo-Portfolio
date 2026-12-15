<div align="center">

# Cikal Chievo Arment — Personal Portfolio & Studio CMS

**Interactive Web Portfolio, Admin CMS & Engineering Showcase**  
*Built with Next.js 15 App Router, Clean Architecture, Drizzle ORM, Cloudflare D1/R2, and Vitest*

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Vitest](https://img.shields.io/badge/Vitest-5.1-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Cloudflare D1](https://img.shields.io/badge/Cloudflare_D1-SQLite_Edge-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-Object_Storage-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/r2/)

</div>

---

## Overview

This repository contains the personal portfolio, content management dashboard, and REST API of **Cikal Chievo Arment** — an IT & Multimedia Engineer, VR Game Programmer, and Systems Technician based in Batam, Indonesia.

The codebase follows a **Clean Architecture** layout under `src/` with strict dependency boundaries enforced automatically by `npm run arch:check`, thin Next.js App Router entrypoints under `app/`, hybrid **Cloudflare D1 / LibSQL** persistence via Drizzle ORM, **Cloudflare R2** media storage, an **HMAC-signed SVG CAPTCHA** contact flow, and **OpenAPI 3.0** documentation.

---

## Key Features

### 1. Public Portfolio (`/`)
- **Responsive Navigation (`PortfolioHeader.tsx`)**: Desktop section navigation and accessible mobile drawer with quick Light / Dark / System theme switching (`AppThemeToggle.tsx`).
- **Hero & Identity (`PortfolioHero.tsx`, `PortfolioInteractiveTitle.tsx`)**: Rotating role headline, portrait showcase, summary metrics, and direct navigation to projects and contact.
- **Projects Catalog (`PortfolioProjectsSection.tsx`, `PortfolioProjectCard.tsx`, `PortfolioProjectModal.tsx`)**: Filterable showcase with multi-image slide carousels, fullscreen lightbox (`PortfolioImageModal.tsx`), and YouTube/Drive/text detail modals.
- **Skills Matrix (`PortfolioSkillsSection.tsx`)**: Domain-filtered skill cards covering Game Dev & XR, IT & Systems, Multimedia & Design, and Professional & Team.
- **Experience & Exhibition Gallery (`PortfolioExperienceSection.tsx`, `PortfolioGallerySection.tsx`)**: Career timeline entries and multi-photo event showcases with keyboard-accessible lightbox controls.
- **CAPTCHA Contact Form (`PortfolioContactSection.tsx`, `PortfolioCaptchaField.tsx`)**: IP rate limiting, honeypot field, single-use HMAC-SHA256 SVG CAPTCHA (`/api/captcha`), and styled HTML SMTP email delivery (`/api/contact`).

### 2. Admin CMS Dashboard (`/admin/dashboard`)
- **JWT Session Protection (`middleware.ts`, `AdminLoginView.tsx`)**: Edge-safe JWT verification (`JoseTokenService`) protecting `/admin/dashboard/**` and mutating `/api/**` routes.
- **Live Overview & Telemetry (`AdminOverviewView.tsx`, `AdminAnalyticsChart.tsx`)**: Live database entity counts fetched from REST endpoints, 7-day visitor analytics chart, referrer/device/country breakdown, and one-click database seed sync (`/api/db/seed`).
- **Full Content Managers**:
  - Profile & Bio editor with live preview (`AdminProfileView.tsx`)
  - Projects CRUD with multi-image uploader (`AdminProjectsView.tsx`)
  - Work Experience timeline CRUD (`AdminExperienceView.tsx`)
  - Gallery albums CRUD (`AdminGalleryView.tsx`)
  - Skills Matrix CRUD (`AdminSkillsView.tsx`)
- **Direct Media Upload (`AdminR2Uploader.tsx`, `AdminMultiImageUploader.tsx`)**: Client-side WebP conversion (`imageConverterUtil.ts`) and upload to Cloudflare R2 (`/api/upload`).

### 3. OpenAPI 3.0 Documentation (`/api-doc`)
- Interactive Swagger UI (`ApiDocsSwaggerViewer.tsx`) generated dynamically from JSDoc `@swagger` annotations across `app/api/**/route.ts` via `SwaggerSpecBuilder.ts` (11 API tag groups, 27 documented operations).

---

## Architecture & Uniform Naming

All application code under `src/` is structured into explicit Clean Architecture layers:

```text
app/ (Next.js Thin Entrypoints) ──► src/presentation/ ──► src/composition/ ──► src/application/ ──► src/domain/
                                                                   │                                    ▲
                                                                   └───────► src/infrastructure/ ───────┘
```

### Enforced Naming Standard (`npm run arch:check`)

| Layer | Folder | Convention | Example |
| :--- | :--- | :--- | :--- |
| **Domain Entities** | `src/domain/entities/` | PascalCase without `Entity` suffix | `Project.ts`, `Profile.ts` |
| **Value Objects** | `src/domain/value-objects/` | `*ValueObject.ts` | `EmailAddressValueObject.ts` |
| **Domain Services** | `src/domain/services/` | `*DomainService.ts` | `AnalyticsAggregatorDomainService.ts` |
| **Domain Errors** | `src/domain/errors/` | `*Error.ts` | `ValidationError.ts` |
| **Domain Ports** | `src/domain/ports/` | `*Repository.ts` / `*Port.ts` | `ProjectRepository.ts`, `CaptchaPort.ts` |
| **Application DTOs** | `src/application/dto/` | `*Dto.ts` | `ProjectDto.ts` |
| **Use Cases** | `src/application/use-cases/**/` | `*UseCase.ts` | `ProjectUseCase.ts`, `AuthUseCase.ts` |
| **Drizzle Mappers & Repos** | `src/infrastructure/database/drizzle/` | `*Mapper.ts` / `Drizzle*Repository.ts` | `ProjectMapper.ts`, `DrizzleProjectRepository.ts` |
| **Composition Containers** | `src/composition/` | `*Container.ts` | `PortfolioContainer.ts` |
| **HTTP Controllers** | `src/presentation/http/controllers/` | `*Controller.ts` | `ProjectController.ts`, `AuthController.ts` |
| **Shared UI** | `src/presentation/shared/ui/` | `App*.tsx` | `AppTable.tsx`, `AppModal.tsx`, `AppBadge.tsx` |
| **Portfolio UI** | `src/presentation/features/portfolio/components/` | `Portfolio*.tsx` | `PortfolioHero.tsx`, `PortfolioHeader.tsx` |
| **Admin Views** | `src/presentation/features/admin/views/` | `Admin*View.tsx` | `AdminOverviewView.tsx`, `AdminProjectsView.tsx` |

Additional architectural records and plans live in:
- [docs/plan.md](docs/plan.md) — Clean Architecture migration blueprint & uniform naming specification
- [docs/adr/0001-clean-architecture-and-uniform-naming.md](docs/adr/0001-clean-architecture-and-uniform-naming.md) — Architecture Decision Record
- [docs/PRD.md](docs/PRD.md) & [docs/design.md](docs/design.md) — Product specification & visual design tokens

---

## Technology Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework & Language** | Next.js 15 (App Router), React 19, TypeScript 5.8 | SSR/ISR rendering, route handlers, strict static typing |
| **Styling & UI** | Tailwind CSS v4, `next-themes`, JetBrains Mono & Poppins | Light/Dark editorial studio palette and custom SVG icon set (`AppIcons.tsx`) |
| **Database & Storage** | Drizzle ORM, Cloudflare D1 / LibSQL (`@libsql/client`), Cloudflare R2 | Hybrid edge/local SQLite persistence and S3-compatible media storage |
| **Security & Email** | `jose`, `bcryptjs`, Nodemailer, HMAC-SHA256 SVG CAPTCHA | Edge JWT verification, password hashing, SMTP inquiry dispatch |
| **API Docs & Testing** | `next-swagger-doc`, `swagger-ui-react`, Vitest | OpenAPI 3.0 spec generation, domain/use-case unit tests, controller integration tests |

---

## Folder Hierarchy

```text
Chievo-Portfolio/
├── app/
│   ├── admin/
│   │   ├── dashboard/                  # Thin page & layout wrappers -> AdminShell & Admin*View
│   │   └── login/page.tsx              # Thin wrapper -> AdminLoginView
│   ├── api/                            # Thin Next.js Route Handlers (@swagger + *Controller)
│   │   ├── analytics/{stats,track}/route.ts
│   │   ├── auth/{login,me}/route.ts
│   │   ├── db/seed/route.ts
│   │   └── {captcha,contact,doc,experience,gallery,profile,projects,revalidate,skills,upload}/route.ts
│   ├── api-doc/page.tsx                # Thin Swagger documentation page
│   ├── globals.css                     # Tailwind CSS v4 (@source ../src & ../app) and theme tokens
│   ├── layout.tsx                      # Root layout (AppThemeProvider & PortfolioAnalyticsTracker)
│   └── page.tsx                        # Main SSR/ISR portfolio entrypoint
├── src/
│   ├── domain/                         # Entities, value objects, domain services, errors, ports
│   ├── application/                    # DTOs and framework-agnostic use cases
│   ├── infrastructure/                 # Drizzle schema/mappers/repos, R2, Nodemailer, Jose, Bcrypt, CAPTCHA, OpenAPI
│   ├── composition/                    # Dependency wiring containers (*Container.ts)
│   └── presentation/
│       ├── http/                       # *Controller.ts, HttpResponse.ts, HttpAuthContext.ts
│       ├── shared/                     # App* shared UI components & presentation utilities
│       └── features/                   # portfolio/, admin/ (layout, components, hooks, services, views), api-docs/
├── drizzle/                            # SQL migrations generated from DrizzleSchema.ts
├── docs/                               # PRD, design spec, migration plan, audits, ADR
├── scripts/
│   └── check-architecture-boundaries.mjs
├── tests/
│   ├── unit/{domain,application}/      # Pure domain & use-case unit tests (Vitest)
│   └── integration/controllers/        # Controller HTTP status & contract tests
├── drizzle.config.ts
├── middleware.ts                       # Edge JWT guard for dashboard & mutating API routes
├── next.config.mjs
├── tsconfig.json                       # Path aliases (@domain/*, @application/*, @infrastructure/*, @composition/*, @presentation/*)
└── vitest.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js**: `v18.18.0` or higher (recommended `v20+` / `v22`)
- **npm** (or `pnpm` / `yarn`)

### 1. Clone & Install
```bash
git clone https://github.com/cikalchievoart/Chievo-Portfolio.git
cd Chievo-Portfolio
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the repository root:

```env
# Email Contact Terminal (Gmail SMTP)
EMAIL_USER="your-gmail-address@gmail.com"
EMAIL_PASS="your-16-character-app-password"

# JWT Authentication & Admin Secrets
JWT_SECRET="your-super-secret-jwt-token-key-minimum-32-chars"
ADMIN_EMAIL="admin@chievo.com"
ADMIN_PASSWORD="YourSecureAdminPassword123!"

# Local LibSQL / SQLite fallback (optional; defaults to file:local.db)
TURSO_DATABASE_URL="file:local.db"

# Cloudflare D1 & R2 Credentials (for Cloudflare production / remote mode)
CLOUDFLARE_ACCOUNT_ID="your-cloudflare-account-id"
CLOUDFLARE_DATABASE_ID="your-cloudflare-d1-database-id"
CLOUDFLARE_D1_TOKEN="your-cloudflare-d1-api-token"
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_BUCKET_NAME="chievo-portfolio-media"
R2_PUBLIC_DOMAIN="https://media.chievo.com"
```

### 3. Run Development Server
```bash
npm run dev
```

- Public Portfolio: `http://localhost:3000`
- Admin CMS Dashboard: `http://localhost:3000/admin/dashboard`
- OpenAPI 3.0 Documentation: `http://localhost:3000/api-doc`

---

## Scripts & Verification

```bash
# Check Clean Architecture dependency boundaries and uniform file naming in src/
npm run arch:check

# Run strict TypeScript typechecking
npm run typecheck

# Run unit & controller integration tests (Vitest)
npm run test

# Build optimized production bundle
npm run build

# Start production server
npm run start

# Drizzle schema migration commands
npm run db:generate
npm run db:push
```

---

## Author

**Cikal Chievo Arment**
- **Role**: Unity VR Game Programmer · IT Support Technician · Multimedia Systems Engineer
- **Location**: Batam, Riau Islands, Indonesia
- **LinkedIn**: [linkedin.com/in/cikal-chievo-arment](https://linkedin.com/in/cikal-chievo-arment)
- **GitHub**: [@cikalchievoart](https://github.com/cikalchievoart)
- **Email**: [cikalchievoarment@gmail.com](mailto:cikalchievoarment@gmail.com)

---

## License

This project is created and maintained by **Cikal Chievo Arment**. All rights reserved.
