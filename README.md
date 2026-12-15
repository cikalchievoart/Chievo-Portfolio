<div align="center">

# Cikal Chievo Arment — Personal Portfolio & Edge Studio CMS

**Interactive Web Portfolio, Edge CMS & Engineering Showcase**  
*Fusing Physical Sensors, VR Game Logic, Cloudflare Edge Infrastructure, and Modern Web Systems*

[![Next.js](https://img.shields.io/badge/Next.js-15.3-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Cloudflare D1](https://img.shields.io/badge/Cloudflare_D1-SQLite_Edge-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-Object_Storage-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/r2/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Swagger OpenAPI](https://img.shields.io/badge/OpenAPI_3.0-Swagger_UI-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://swagger.io/)

</div>

---

## Overview

This repository houses the official personal portfolio and edge-powered content management system (CMS) of **Cikal Chievo Arment** — a Multimedia Engineering Technology graduate, VR Game Programmer, and IT Systems Engineer based in Batam, Indonesia.

Built with **Next.js 15 (App Router)**, **React 19**, and **strict TypeScript**, the application combines a **Precision Dark-Tech / Swiss Kinetic** aesthetic with high-performance interactive elements, an anti-spam **CAPTCHA-protected email contact terminal**, an **anti-AI-slop double-bezel Admin CMS**, **real-time visitor analytics graphics**, and **Cloudflare D1 / R2 edge persistence**.

---

## Key Features

### 1. Public Portfolio Experience
- **Floating Dynamic Island Header (`Header.tsx`)**: Detached glassmorphic pill navbar with backdrop blur, active section scrollspy, mobile drawer, and quick theme toggle.
- **Tactile Kinetic Hero (`Hero.tsx` & `InteractiveTitle.tsx`)**: Cursor-reactive particle network canvas with proximity spring physics, rotating headline roles, double-bezel profile avatar, and magnetic CTA.
- **Asymmetric Bento Projects Showcase (`Projects.tsx`)**: High-density interactive project catalog with spotlight cursor-hover effects, image carousels, category filtering, and high-definition video modal.
- **Dynamic Skills Matrix (`Skills.tsx`)**: Filterable catalog of 22+ technical disciplines (Game Dev, IT Systems, Multimedia, Professional Leadership).
- **Mission Timeline & Milestones (`Experience.tsx`)**: Vertical glowing circuit rail tracking education, certifications, and career experience.
- **Exhibition Gallery (`Gallery.tsx` & `ImageModal.tsx`)**: Expo showcases (INTI Gamecomm, Polibatam Expo) with keyboard-navigable fullscreen lightbox viewer (`ESC`, `←`, `→`).
- **CAPTCHA-Protected Contact Terminal (`Contact.tsx`, `/api/captcha` & `/api/contact`)**: In-memory IP rate limiting, bot-trapping honeypot, stateless HMAC-signed SVG CAPTCHA verification, and Nodemailer dispatch.
- **Dual Theme Engine (`ThemeToggle.tsx` & `ThemeProvider.tsx`)**: Seamless Dark / Light / System preferences powered by `next-themes` with zero hydration flash.

### 2. Studio Operations Center & Admin CMS (`/admin/dashboard`)
- **Anti-AI-Slop Double-Bezel Design**: Linear-inspired hardware aesthetic utilizing `shadcn/ui` and `21st.dev` design principles with razor-sharp SVG vector iconography.
- **100% Real Visitor Analytics & Telemetry Graphics (`AnalyticsChart.tsx`)**:
  - Live background telemetry tracker (`AnalyticsTracker.tsx` & `/api/analytics/track`).
  - Strict 100% real database querying with zero mockups/fallbacks (`/api/analytics/stats`).
  - Interactive SVG smooth area chart with spline curves, gradient fills, and hover tooltips.
  - Telemetry breakdown cards: Device distribution (Desktop / Mobile / Tablet), Traffic Referrers, and Geographic Origin.
  - Auto-refreshing 30-second live polling with manual refresh control.
- **Profile & About Studio (`/admin/dashboard/profile`)**: Live split-screen Markdown and bio preview editor with one-click Cloudflare D1 synchronization.
- **Projects CRUD Manager (`/admin/dashboard/projects`)**: Full create, read, update, and delete manager with category filters and multi-image uploads.
- **Work Experience Manager (`/admin/dashboard/experience`)**: Add and edit career milestones and achievements.
- **Exhibition Gallery Curator (`/admin/dashboard/gallery`)**: Manage high-resolution project captures and artwork.
- **Skills Matrix Editor (`/admin/dashboard/skills`)**: Manage proficiency levels, icons, and categories.
- **Cloudflare R2 Object Uploader (`R2Uploader.tsx`)**: Drag-and-drop media uploader with direct bucket streaming.
- **Automated Database Seeder (`/api/db/seed`)**: One-click database population button syncing all static portfolio assets into Cloudflare D1.

### 3. Developer Engine & API Architecture
- **Interactive OpenAPI 3.0 Documentation (`/api-doc`)**: Swagger UI rendered with custom Cyber-Editorial dark theme, live request execution, and JWT token authorization.
- **JWT Bearer Security & Route Guard (`middleware.ts`)**: Edge middleware intercepting protected dashboard views and mutating REST routes.

---

## Technology Stack

| Category | Technology | Version | Purpose & Key Role |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | [Next.js](https://nextjs.org/) | `15.3.2` | App Router architecture, hybrid rendering, and Server Actions |
| | [React](https://react.dev/) | `19.1.0` | Component UI engine and custom hooks |
| | [TypeScript](https://www.typescriptlang.org/) | `5.8.2` | Strict static typing and interface schemas |
| **Styling & Aesthetics** | [Tailwind CSS](https://tailwindcss.com/) | `4.3.0` | Utility engine with `@tailwindcss/postcss` integration |
| | [next-themes](https://github.com/pacocoursey/next-themes) | `0.4.6` | Dark, Light, and System dual-theming across site and CMS |
| | **Typography** | Google Fonts | `JetBrains Mono` (Terminal HUD mono) & `Plus Jakarta Sans` (Sans UI) |
| | **Vector Icons** | Custom SVG System | Dedicated icon primitives (`components/ui/icons.tsx`) adhering to `shadcn/ui` |
| **Database & Storage** | [Cloudflare D1](https://developers.cloudflare.com/d1/) | Serverless | Edge SQLite database engine |
| | [Cloudflare R2](https://developers.cloudflare.com/r2/) | S3 API | Zero-egress object storage for portfolio media assets |
| | [Drizzle ORM](https://orm.drizzle.team/) | `0.45.1` | TypeScript-first ORM and schema declarations |
| **Authentication & Docs** | [jose](https://github.com/panva/jose) | `6.2.2` | JWT generation and verification in Edge runtime |
| | [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | `3.0.3` | Password hashing for admin credentials |
| | [Swagger UI](https://swagger.io/) / [next-swagger-doc](https://github.com/jellydn/next-swagger-doc) | `5.32.13` | OpenAPI 3.0 documentation suite at `/api-doc` |
| **Security & Email** | [Nodemailer](https://nodemailer.com/) | `6.10.1` | Automated SMTP email delivery with Gmail App Password integration |
| | **CAPTCHA Engine** | Built-in Stateless SVG | HMAC-SHA256 signed 5-character SVG CAPTCHA (5-min TTL, single-use nonce) |

---

## Folder Hierarchy

```text
Chievo-Portfolio/
├── app/
│   ├── admin/
│   │   ├── dashboard/
│   │   │   ├── experience/page.tsx # Experience timeline manager
│   │   │   ├── gallery/page.tsx    # Exhibition gallery curator
│   │   │   ├── profile/page.tsx    # Hero & About Me live preview editor
│   │   │   ├── projects/page.tsx   # Projects CRUD manager
│   │   │   ├── skills/page.tsx     # Skills matrix editor
│   │   │   ├── layout.tsx          # Dual-themed CMS master shell
│   │   │   └── page.tsx            # Overview HUD with analytics graphics & D1 sync
│   │   └── login/page.tsx          # Double-bezel JWT login terminal
│   ├── api/
│   │   ├── analytics/
│   │   │   ├── stats/route.ts      # Strictly real 100% database query metrics
│   │   │   └── track/route.ts      # Non-blocking page view telemetry ingest
│   │   ├── auth/
│   │   │   ├── login/route.ts      # JWT issue endpoint
│   │   │   └── me/route.ts         # User session validator
│   │   ├── captcha/route.ts        # Stateless SVG CAPTCHA challenge generator
│   │   ├── contact/route.ts        # CAPTCHA-verified email dispatch & rate limiter
│   │   ├── db/seed/route.ts        # Automated D1 database seeder
│   │   ├── doc/route.ts            # OpenAPI 3.0 JSON spec generator
│   │   ├── gallery/route.ts        # Gallery REST CRUD endpoint
│   │   ├── projects/route.ts       # Projects REST CRUD endpoint
│   │   ├── revalidate/route.ts     # Next.js ISR tag invalidation endpoint
│   │   ├── skills/route.ts         # Skills REST CRUD endpoint
│   │   └── upload/route.ts         # Cloudflare R2 direct stream uploader
│   ├── api-doc/
│   │   └── page.tsx                # Cyber-Editorial Swagger UI viewer
│   ├── globals.css                 # Tailwind CSS v4, custom tokens, and dark theme
│   ├── layout.tsx                  # Root layout with ThemeProvider and AnalyticsTracker
│   └── page.tsx                    # Main landing page assembling sections
├── components/
│   ├── admin/
│   │   ├── AdminHeader.tsx         # CMS header with live clock & ThemeToggle
│   │   ├── AdminSidebar.tsx        # Dynamic navigation sidebar with D1 status
│   │   ├── AnalyticsChart.tsx      # SVG smooth area chart with hover tooltips
│   │   ├── DataTable.tsx           # Dual-theme double-bezel data table
│   │   ├── ModalForm.tsx           # Accessible modal dialog with ESC dismiss
│   │   └── R2Uploader.tsx          # Drag-and-drop Cloudflare R2 media uploader
│   ├── ui/
│   │   └── icons.tsx               # Dedicated precision SVG vector icon library
│   ├── AnalyticsTracker.tsx        # Client telemetry beacon for public visits
│   ├── Contact.tsx                 # Contact form with built-in SVG CAPTCHA
│   ├── Experience.tsx              # Mission timeline & experience cards
│   ├── Footer.tsx                  # Footer & social links
│   ├── Gallery.tsx                 # Exhibition gallery carousel
│   ├── Header.tsx                  # Floating navbar & mobile drawer
│   ├── Hero.tsx                    # Kinetic hero & particle canvas
│   ├── ImageModal.tsx              # Fullscreen image lightbox modal
│   ├── InteractiveTitle.tsx        # Dynamic rotating title headline animator
│   ├── Projects.tsx                # Bento project cards & video modal
│   ├── Skills.tsx                  # Dynamic filterable skills matrix
│   ├── SwaggerViewer.tsx           # OpenAPI Swagger UI component
│   ├── ThemeProvider.tsx           # next-themes wrapper
│   └── ThemeToggle.tsx             # Dual-theme toggle button
├── data/
│   └── portfolioData.ts            # Centralized typed data store
├── db/
│   ├── index.ts                    # Cloudflare D1 / SQLite database connection
│   └── schema.ts                   # Drizzle ORM database schema definitions
├── lib/
│   ├── auth.ts                     # jose JWT token helpers
│   ├── media.ts                    # Media URL normalization utility
│   ├── password.ts                 # bcryptjs password hashing utility
│   └── swagger.ts                  # OpenAPI document generator configuration
├── types/
│   └── portfolio.ts                # TypeScript interfaces & types
├── middleware.ts                   # Next.js Edge route guard middleware
├── AGENTS.md                       # AI engineering rules & startup workflow
├── CHANGELOG.md                    # Keep a Changelog historical log
├── feature_list.json               # Feature state tracking & dependency graph
├── progress.md                     # Session continuity & progress tracking
└── README.md                       # Project documentation (this file)
```

---

## Getting Started

### Prerequisites
- **Node.js**: `v18.18.0` or higher
- **npm** (v9+) or **pnpm** / **yarn**

### 1. Clone Repository
```bash
git clone https://github.com/cikalchievoart/Chievo-Portfolio.git
cd Chievo-Portfolio
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the project root:

```env
# Email Contact Terminal (Gmail SMTP)
EMAIL_USER="your-gmail-address@gmail.com"
EMAIL_PASS="your-16-character-app-password"

# JWT Authentication & Admin Secrets
JWT_SECRET="your-super-secret-jwt-token-key-minimum-32-chars"
ADMIN_EMAIL="admin@chievo.com"
ADMIN_PASSWORD="YourSecureAdminPassword123!"

# Cloudflare D1 & Cloudflare R2 Credentials (Optional in local SQLite mode)
CLOUDFLARE_ACCOUNT_ID="your-cloudflare-account-id"
CLOUDFLARE_DATABASE_ID="your-cloudflare-d1-database-id"
CLOUDFLARE_D1_TOKEN="your-cloudflare-d1-api-token"
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_BUCKET_NAME="chievo-portfolio-media"
R2_PUBLIC_DOMAIN="https://media.chievo.com"
```

### 4. Run Development Server
```bash
npm run dev
```

- Public Website: [http://localhost:3000](http://localhost:3000)
- Admin CMS Dashboard: [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)
- OpenAPI 3.0 Documentation: [http://localhost:3000/api-doc](http://localhost:3000/api-doc)

---

## Production Build & Verification

```bash
# Verify TypeScript types and build production bundle
npm run build

# Start production server
npm run start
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
