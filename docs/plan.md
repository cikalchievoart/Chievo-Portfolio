# Plan Migrasi Clean Architecture & Hierarchy Project (`Chievo-Portfolio`)

Dokumen ini menjadi panduan teknis untuk merapikan struktur direktori, menyamakan konvensi penamaan di seluruh folder, dan menerapkan **Clean Architecture** pada proyek `Chievo-Portfolio` (Next.js 15 App Router, TypeScript, Tailwind CSS v4, Drizzle ORM, Cloudflare D1 / local LibSQL, Cloudflare R2, Nodemailer, Jose JWT, dan Swagger/OpenAPI) secara bertahap tanpa merusak fitur produksi.

---

## 1. Ringkasan Eksekutif & Tujuan

### Latar Belakang
Saat ini seluruh aplikasi berjalan baik, namun seiring bertambahnya fitur (public portfolio, admin CMS CRUD, analytics telemetry, contact + SVG CAPTCHA, media uploader R2, dan Swagger API docs), kode mulai mengalami coupling yang tinggi antara lapisan HTTP, logika bisnis, database Drizzle, dan komponen React. Selain itu, penamaan file antar folder masih bervariasi dan belum terstandarisasi.

### Tujuan Utama
1. **Separation of Concerns (Pemisahan Tanggung Jawab):** Memisahkan aturan bisnis inti (`domain`), orkestrasi use case (`application`), adapter database/email/storage/auth (`infrastructure`), wiring dependency (`composition`), serta interface delivery & tampilan UI (`presentation`).
2. **Dependency Rule:** Ketergantungan kode hanya mengalir ke dalam (`presentation` / `infrastructure` / `app` -> `application` -> `domain`). Lapisan `domain` murni TypeScript tanpa framework eksternal.
3. **Uniform Naming Convention (Penamaan Seragam):** Menetapkan pola penamaan file dan export yang konsisten dan terprediksi di setiap layer: entity tanpa akhiran `Entity` (`Project.ts`, `Profile.ts`), use case berakhiran `*UseCase` (`AccountUseCase.ts`, `ProjectUseCase.ts`), controller berakhiran `*Controller` (`ProjectController.ts`, `AuthController.ts`), dan shared UI berawalan `App*` (`AppBadge.tsx`, `AppTable.tsx`).
4. **Feature-Sliced Project Hierarchy:** Mengelompokkan file UI, HTTP controllers, dokumentasi, migrasi, dan pengujian secara terstruktur sehingga mudah dinavigasi dan dipelihara.
5. **Incremental Strangler-Fig Migration:** Migrasi dilakukan per fase inkremental. Pada setiap akhir fase, `npm run build` tetap lulus tanpa memutus endpoint API maupun tampilan UI.
6. **Zero Breaking Changes:** Seluruh URL publik (`/`, `/admin/login`, `/admin/dashboard/*`, `/api-doc`), kontrak respons JSON API, serta deployment Cloudflare Pages/Workers dan fallback Node/LibSQL lokal tetap kompatibel.

---

## 2. Audit Arsitektur Saat Ini (Temuan Nyata di Codebase)

Hasil pemeriksaan terhadap struktur repositori dan source code saat ini menemukan beberapa isu arsitektur konkret:

1. **Route Handler Gemuk & Duplikasi Logika Bisnis:**
   - Fungsi `parseImages()` dan `isGameProject()` diduplikasi di beberapa tempat: `lib/data-fetcher.ts`, `app/api/projects/route.ts`, dan `app/api/gallery/route.ts`.
   - `app/api/contact/route.ts` (291 baris) mencampur rate limiter in-memory, validasi input, verifikasi CAPTCHA, template HTML email, serta konfigurasi transport `nodemailer` di dalam satu file HTTP handler tanpa lapisan controller dan use case terpisah.
   - `app/api/analytics/stats/route.ts` (155 baris) dan `app/api/analytics/track/route.ts` (78 baris) menaruh agregasi deret waktu 7 hari, parsing `User-Agent`, dan query Drizzle langsung di layer API route.

2. **Inkonsistensi Domain Model & Celah Persistensi:**
   - Definisi tipe entitas tersebar di `types/portfolio.ts`, `db/schema.ts`, `data/portfolioData.ts` (`ProfileData`), serta interface lokal di setiap halaman admin (`app/admin/dashboard/projects/page.tsx`, `experience/page.tsx`, `gallery/page.tsx`, dan `skills/page.tsx`).
   - `app/api/profile/route.ts` (`PUT`) belum menyimpan field profil (`name`, `bio`, `avatarUrl`, `headlineRoles`, `location`, `status`) ke database (baru sebatas memeriksa/insert baris dummy ke tabel `users`), sementara `GET` dan `lib/data-fetcher.ts` (`getDynamicProfile`) selalu mengembalikan data statis.
   - Tabel `experiences` di `db/schema.ts` belum memiliki kolom terpisah untuk `type`, `duration`, `location`, dan `skills`, sehingga `app/api/experience/route.ts` menggabungkan string pada `description` saat write dan melakukan hardcode nilai fallback ketika `GET`. Demikian pula tabel `projects` belum menyimpan `modalType` dan `customText`.
   - Halaman ringkasan admin (`app/admin/dashboard/page.tsx`) menghitung kartu jumlah Projects, Experience, Gallery, dan Skills dari array statis `data/portfolioData.ts`, bukan dari query database aktual.

3. **Celah Keamanan & Duplikasi Autentikasi:**
   - `middleware.ts` melindungi halaman `/admin/dashboard/:path*` dan mutasi pada `/api/projects`, `/api/gallery`, `/api/skills`, `/api/experience`, `/api/upload`, serta `/api/db/seed`, tetapi **belum** melindungi mutasi `PUT /api/profile` maupun `POST /api/revalidate`.
   - Ekstraksi JWT dari header `Authorization: Bearer` / cookie `jwt_token` dan pemanggilan `verifyJWTToken` ditulis berulang di `middleware.ts`, `app/api/upload/route.ts`, `app/api/db/seed/route.ts`, dan `app/api/auth/me/route.ts`.

4. **Celah Type-Checking & ISR Cache Invalidation:**
   - `tsconfig.json` pada properti `include` hanya mencakup `app/**`, `components/**`, `data/**`, dan `types/**`, sehingga folder `db/**`, `lib/**`, dan `middleware.ts` tidak ikut diperiksa oleh `tsc --noEmit`. Akibatnya, mismatch properti di `db/seed.ts` (yang membaca `p.description`, `p.techStack`, `g.category`, `s.category`, `s.proficiency` yang tidak ada pada bentuk objek `data/portfolioData.ts`) luput dari pemeriksaan statis.
   - Mutasi CRUD dari panel admin (`POST`/`PUT`/`DELETE`) belum otomatis memanggil `revalidatePath('/')` atau `revalidateTag()`, padahal `app/page.tsx` memakai ISR (`export const revalidate = 60`).

5. **Struktur Direktori Datar, Komponen Monolitik & Penamaan Tidak Seragam:**
   - Root direktori mencampur dokumen permanen dan file audit/operasional (`PRD.md`, `design.md`, `anti-slop/`, `session-handoff.md`, `feature_list.json`, `harness-assessment.html`, `init.sh`) tanpa folder `docs/`.
   - Folder `components/` menampung komponen UI publik, shared UI (`ThemeToggle.tsx`, `ThemeProvider.tsx`), serta admin secara datar (`components/Projects.tsx` 615 baris, `components/Contact.tsx` 386 baris) dengan penamaan campur antara generic dan fitur.
   - `lib/api-client.ts` tersedia, namun halaman admin masih menulis `fetch()` manual berulang beserta state loading/saving/error/modal yang identik.
   - Belum tersedia script `typecheck`, `test` (`vitest`), maupun guardrail penamaan & boundary otomatis (`arch:check`).

---

## 3. Arsitektur Target: Clean Architecture untuk Next.js 15 App Router

Ketergantungan antar-lapisan mengikuti aturan ketat berikut:

```mermaid
flowchart TD
  App["app/ (Next.js Route & Page Wrappers)"] --> Composition["src/composition/ (Composition Root & DI)"]
  App --> Presentation["src/presentation/ (HTTP Controllers, Feature UI & Shared UI)"]
  Presentation --> Application["src/application/ (Use Cases, DTOs & Validators)"]
  Composition --> Presentation
  Composition --> Application
  Composition --> Infrastructure["src/infrastructure/ (Drizzle D1/LibSQL, R2, Mail, Jose, Env)"]
  Infrastructure --> Domain["src/domain/ (Entities, Value Objects, Services, Ports, Errors)"]
  Application --> Domain
```

### Rincian Lapisan & Aturan Ketergantungan

#### A. `src/domain/` (Enterprise Business Rules - Pure TypeScript)
Berisi aturan bisnis murni yang tidak bergantung pada framework, database, atau transport HTTP.
- **`entities/`** (tanpa akhiran `Entity`): `Project.ts`, `GalleryItem.ts`, `Skill.ts`, `Experience.ts`, `Profile.ts`, `ContactMessage.ts`, `AnalyticsEvent.ts`, `AnalyticsSummary.ts`, `AdminSession.ts`, `MediaAsset.ts`.
- **`value-objects/`**: `EmailAddressValueObject.ts`, `MediaListValueObject.ts` (kanonik `parseImages`), `SlugValueObject.ts`.
- **`services/`**:
  - `ProjectOrderingDomainService.ts`: fungsi kanonik `isGameProject()` dan komparator pengurutan proyek.
  - `AnalyticsAggregatorDomainService.ts`: agregasi statistik 30 hari, seri harian 7 hari, device breakdown, top referrers, dan top countries.
  - `VisitorClassifierDomainService.ts`: generator `visitorHash` anonim dan deteksi kategori device/browser.
- **`errors/`**: `DomainError.ts`, `ValidationError.ts`, `UnauthorizedError.ts`, `NotFoundError.ts`, `RateLimitError.ts`, `ConflictError.ts`.
- **`ports/`**: Kontrak interface (Dependency Inversion) untuk `ProjectRepository.ts`, `GalleryRepository.ts`, `SkillRepository.ts`, `ExperienceRepository.ts`, `ProfileRepository.ts`, `AnalyticsRepository.ts`, `MediaStoragePort.ts`, `EmailGatewayPort.ts`, `CaptchaPort.ts`, `TokenServicePort.ts`, `PasswordHasherPort.ts`, `RateLimiterPort.ts`, dan `CacheRevalidatorPort.ts`.
- **Aturan Impor:**
  - *Boleh:* Hanya standar TypeScript / Web Standard API murni dan sesama file di `src/domain/**`.
  - *Dilarang:* `next/*`, `react`, `drizzle-orm`, `@libsql/client`, `nodemailer`, `jose`, `bcryptjs`, `process.env`.

#### B. `src/application/` (Application Business Rules - Use Cases & DTOs)
Mengorkestrasi alur kerja aplikasi memakai `ports` dan `entities` dari `domain`.
- **`dto/`**: Request/Response DTOs serta validator input ringan (kompatibel penuh dengan Cloudflare Workers): `ProjectDto.ts`, `GalleryDto.ts`, `SkillDto.ts`, `ExperienceDto.ts`, `ProfileDto.ts`, `ContactDto.ts`, `AuthDto.ts`, `AnalyticsDto.ts`, `MediaDto.ts`.
- **`use-cases/`**: Seluruh kelas use case memakai akhiran `*UseCase.ts` (sejajar dengan gaya `AccountUseCase`):
  - `portfolio/`: `PortfolioOverviewUseCase.ts`, `ProjectUseCase.ts`, `GalleryUseCase.ts`, `SkillUseCase.ts`, `ExperienceUseCase.ts`, `ProfileUseCase.ts`.
  - `auth/`: `AuthUseCase.ts` (jika di masa depan ada pengelolaan akun admin/multi-user, gunakan `AccountUseCase.ts`).
  - `contact/`: `ContactUseCase.ts`, `CaptchaUseCase.ts`.
  - `analytics/`: `AnalyticsUseCase.ts`.
  - `media/`: `MediaUseCase.ts`.
  - `system/`: `SystemSeedUseCase.ts`, `CacheRevalidateUseCase.ts`.
- **Aturan Impor:**
  - *Boleh:* `src/domain/**` dan sesama modul `src/application/**`.
  - *Dilarang:* `src/infrastructure/**`, `src/presentation/**`, `src/composition/**`, `next/*`, `react`, `drizzle-orm`, `nodemailer`.

#### C. `src/infrastructure/` (Frameworks, Drivers & Concrete Adapters)
Mengimplementasikan kontrak `ports` dari `domain` menggunakan teknologi konkret.
- **`config/`**: `AppEnvConfig.ts` (typed environment accessor + production secret guard).
- **`database/drizzle/`**:
  - `DrizzleClient.ts`: Factory koneksi Cloudflare D1 binding atau fallback lokal `@libsql/client`.
  - `DrizzleSchema.ts`: Definisi tabel Drizzle (`users`, `profiles`, `projects`, `gallery`, `skills`, `experiences`, `contactMessages`, `mediaAssets`, `visitorAnalytics`).
  - `DrizzleInit.ts`: Auto-DDL inisialisasi tabel lokal jika belum ada.
  - `mappers/`: `ProjectMapper.ts`, `GalleryMapper.ts`, `SkillMapper.ts`, `ExperienceMapper.ts`, `ProfileMapper.ts`, `AnalyticsMapper.ts`.
  - `repositories/`: `DrizzleProjectRepository.ts`, `DrizzleGalleryRepository.ts`, `DrizzleSkillRepository.ts`, `DrizzleExperienceRepository.ts`, `DrizzleProfileRepository.ts`, `DrizzleAnalyticsRepository.ts`.
- **`seed/`**: `DefaultPortfolioSeed.ts` (satu-satunya sumber data bawaan, menggantikan `data/portfolioData.ts`).
- **`storage/`**: `R2MediaStorageAdapter.ts`.
- **`mail/`**: `NodemailerEmailGateway.ts` + `templates/ContactInquiryEmailTemplate.ts`.
- **`security/`**: `JoseTokenService.ts` (Edge-safe berbasis `jose`), `BcryptPasswordHasher.ts`, `SvgCaptchaService.ts`, `InMemoryRateLimiter.ts`.
- **`cache/`**: `NextCacheRevalidator.ts`.
- **`openapi/`**: `SwaggerSpecBuilder.ts`.
- **Aturan Impor:**
  - *Boleh:* `src/domain/**`, library eksternal (`drizzle-orm`, `jose`, `nodemailer`, `bcryptjs`, `next/cache`), dan `src/infrastructure/**`.
  - *Dilarang:* `src/presentation/**`, `src/application/**`, `app/**`.

#### D. `src/composition/` (Composition Root / Dependency Injection)
Merakit repository, adapter, use case, dan HTTP controller menjadi factory per modul agar mudah disuntikkan ke Server Components maupun Next.js API Route Handlers, termasuk meneruskan runtime bindings Cloudflare (`d1Binding`, `r2Binding`).
- `PortfolioContainer.ts` (merakit `Project/Gallery/Skill/Experience/Profile` Repository -> UseCase -> Controller)
- `AuthContainer.ts`
- `ContactContainer.ts`
- `AnalyticsContainer.ts`
- `MediaContainer.ts`
- `SystemContainer.ts`
- **Aturan Impor:** Mengimpor `src/application/**`, `src/infrastructure/**`, `src/presentation/http/**`, dan tipe dari `src/domain/**`. Tidak boleh diimpor oleh Client Components (`'use client'`).

#### E. `src/presentation/` (HTTP Controllers, Feature UI & Shared UI)
Menampung dua jenis delivery interface yang menghadapi dunia luar: **HTTP API Controllers** (server-side) dan **React UI Components** (client/server).

1. **`http/` (Interface HTTP Server-Side):**
   - `controllers/` (wajib akhiran `*Controller.ts`): `ProjectController.ts`, `GalleryController.ts`, `SkillController.ts`, `ExperienceController.ts`, `ProfileController.ts`, `AuthController.ts`, `ContactController.ts`, `CaptchaController.ts`, `AnalyticsController.ts`, `MediaController.ts`, `SystemController.ts`, `ApiDocController.ts`.
   - Helper HTTP: `HttpResponse.ts` (pemetaan `DomainError` -> status HTTP `400/401/403/404/409/429/500`), `HttpAuthContext.ts` (ekstraksi Bearer token / cookie terpusat).
2. **`shared/ui/`** (wajib prefix `App*`):
   - `AppBadge.tsx`, `AppButton.tsx`, `AppCard.tsx`, `AppTable.tsx`, `AppModal.tsx`, `AppConfirmDialog.tsx`, `AppStatusBanner.tsx`, `AppThemeProvider.tsx`, `AppThemeToggle.tsx`, `AppIcons.tsx`.
3. **`shared/lib/`** (utility non-UI memakai camelCase):
   - `httpApiClient.ts`, `mediaUrlUtil.ts`, `imageConverterUtil.ts`.
4. **`features/portfolio/components/`** (wajib prefix `Portfolio*`):
   - `PortfolioHeader.tsx`, `PortfolioHero.tsx`, `PortfolioInteractiveTitle.tsx`, `PortfolioProjectsSection.tsx`, `PortfolioProjectCard.tsx`, `PortfolioProjectModal.tsx`, `PortfolioSkillsSection.tsx`, `PortfolioExperienceSection.tsx`, `PortfolioGallerySection.tsx`, `PortfolioImageModal.tsx`, `PortfolioContactSection.tsx`, `PortfolioCaptchaField.tsx`, `PortfolioFooter.tsx`, `PortfolioAnalyticsTracker.tsx`.
5. **`features/admin/`** (wajib prefix `Admin*` untuk layout/component/view):
   - `layout/`: `AdminShell.tsx`, `AdminSidebar.tsx`, `AdminHeader.tsx`.
   - `components/`: `AdminAnalyticsChart.tsx`, `AdminR2Uploader.tsx`, `AdminMultiImageUploader.tsx`.
   - `views/`: `AdminLoginView.tsx`, `AdminOverviewView.tsx`, `AdminProfileView.tsx`, `AdminProjectsView.tsx`, `AdminExperienceView.tsx`, `AdminGalleryView.tsx`, `AdminSkillsView.tsx`.
   - `hooks/`: `useCrudResource.ts`.
   - `services/`: `adminApiService.ts`.
6. **`features/api-docs/components/`** (wajib prefix `ApiDocs*`):
   - `ApiDocsSwaggerViewer.tsx`.

- **Aturan Impor:**
  - *Boleh (`http/controllers`):* `@application/*`, `@domain/*`, `src/presentation/http/*`, `next/server`.
  - *Dilarang (`http/controllers`):* Mengimpor langsung `src/infrastructure/database/**`, `nodemailer`, atau `@libsql/client`.
  - *Boleh (UI `features/*` & `shared/*`):* `react`, `next/*`, `src/presentation/shared/**`, `src/presentation/features/**`, dan `import type` dari `@domain/*` atau `@application/*`.
  - *Dilarang (UI `'use client'`):* Mengimpor `src/presentation/http/**`, `src/infrastructure/**`, atau `src/composition/**`.

#### F. `app/` (Thin Framework Entrypoint di Root Next.js)
Folder `app/` dan `middleware.ts` tetap dipertahankan di root agar routing Next.js App Router, pemindaian `@swagger` (`apiFolder: 'app/api'`), dan adapter Cloudflare tetap utuh:
- `app/api/**/route.ts`: Berisi anotasi `@swagger` dan delegasi tipis ke `*Controller` lewat `*Container.ts` (misalnya `return createProjectController().getAll()`). Tidak ada lagi query DB, validasi manual, atau logika bisnis langsung di `route.ts`.
- `app/page.tsx`, `app/api-doc/page.tsx`, `app/admin/**/page.tsx`: Halaman tipis yang memanggil `*Container` (di Server Components) lalu merender komponen view dari `@presentation/features/*`.

---

## 4. Standar Penamaan Seragam (Uniform Naming Convention)

Bagian ini mengunci konvensi penamaan file dan simbol di seluruh repositori agar setiap developer (maupun agent) langsung memahami peran dan lokasi file hanya dari namanya.

### Prinsip Umum Penamaan
1. **Nama File = Nama Export Utama:** Jika file mengekspor class atau komponen `ProjectController`, maka nama filenya persis `ProjectController.ts`. Ini mencegah bug case-sensitivity antara Windows/macOS dan build Linux/Cloudflare.
2. **Entity Tanpa Akhiran `Entity`:** File di `src/domain/entities/` memakai kata benda singular yang bersih tanpa akhiran `Entity` (contoh: `Project.ts`, `Profile.ts`, `Skill.ts`, `User.ts`), bukan `ProjectEntity.ts`.
3. **Controller Wajib Berakhiran `Controller`:** Seluruh handler class HTTP di `src/presentation/http/controllers/` wajib berakhiran `Controller` (`ProjectController.ts`, `AuthController.ts`, `ContactController.ts`, `SystemController.ts`).
4. **Use Case Wajib Berakhiran `UseCase`:** Setiap modul fitur di `src/application/use-cases/` memakai format `<Domain>UseCase.ts` (`AccountUseCase.ts`, `ProjectUseCase.ts`, `GalleryUseCase.ts`, `AuthUseCase.ts`, `ContactUseCase.ts`). Satu class `*UseCase` membungkus operasi kohesif pada domain yang sama. Pecah menjadi `<Action><Domain>UseCase.ts` hanya apabila panjang file melebihi ~250 baris atau dependency antar operasi jauh berbeda.
5. **Prefix `App*` untuk `shared/ui/`:** Seluruh komponen UI generik yang dapat dipakai ulang di publik maupun admin **wajib** memakai prefix `App*` dalam PascalCase (`AppBadge.tsx`, `AppTable.tsx`, `AppModal.tsx`, `AppButton.tsx`, `AppCard.tsx`, `AppConfirmDialog.tsx`, `AppStatusBanner.tsx`, `AppThemeToggle.tsx`, `AppThemeProvider.tsx`, `AppIcons.tsx`) agar terpisah jelas dari komponen bisnis berprefix fitur (`Portfolio*`, `Admin*`, `ApiDocs*`).
6. **camelCase untuk Hooks, Utilities & Client API:** Custom React hooks wajib diawali `use*` (`useCrudResource.ts`), utilitas memakai `*Util.ts` (`mediaUrlUtil.ts`), dan client fetcher memakai `*ApiService.ts` (`adminApiService.ts`).
7. **Kepatuhan Konvensi Next.js pada `app/`:** File di dalam `app/` tetap memakai nama khusus Next.js (`page.tsx`, `layout.tsx`, `route.ts`, `globals.css`, `middleware.ts`).

### Tabel Standar Penamaan per Layer & Folder

| Layer / Folder | Pola Nama File | Pola Nama Export Utama | Contoh Nyata |
| :--- | :--- | :--- | :--- |
| `src/domain/entities/` | `<Name>.ts` (tanpa `Entity`) | `interface <Name>` / `type <Name>` | `Project.ts`, `Profile.ts`, `GalleryItem.ts` |
| `src/domain/value-objects/` | `<Name>ValueObject.ts` | `class` / `type <Name>ValueObject` | `EmailAddressValueObject.ts`, `MediaListValueObject.ts` |
| `src/domain/services/` | `<Name>DomainService.ts` | `<Name>DomainService` | `ProjectOrderingDomainService.ts` |
| `src/domain/errors/` | `<Name>Error.ts` | `class <Name>Error` | `DomainError.ts`, `ValidationError.ts` |
| `src/domain/ports/` (DB) | `<Name>Repository.ts` | `interface <Name>Repository` | `ProjectRepository.ts`, `AnalyticsRepository.ts` |
| `src/domain/ports/` (Gateway) | `<Name>Port.ts` | `interface <Name>Port` | `EmailGatewayPort.ts`, `TokenServicePort.ts` |
| `src/application/dto/` | `<Domain>Dto.ts` | `<Action><Domain>Dto` + validator | `ProjectDto.ts`, `ContactDto.ts` |
| `src/application/use-cases/**/` | `<Domain>UseCase.ts` | `class <Domain>UseCase` | `ProjectUseCase.ts`, `AuthUseCase.ts`, `AccountUseCase.ts` |
| `src/infrastructure/config/` | `AppEnvConfig.ts` | `getAppEnv()` | `AppEnvConfig.ts` |
| `src/infrastructure/database/drizzle/` | `Drizzle<Part>.ts` | `DrizzleSchema` / `getDrizzleClient` | `DrizzleClient.ts`, `DrizzleSchema.ts`, `DrizzleInit.ts` |
| `src/infrastructure/database/drizzle/mappers/` | `<Domain>Mapper.ts` | `<Domain>Mapper` | `ProjectMapper.ts`, `ExperienceMapper.ts` |
| `src/infrastructure/database/drizzle/repositories/` | `Drizzle<Domain>Repository.ts` | `class Drizzle<Domain>Repository` | `DrizzleProjectRepository.ts`, `DrizzleProfileRepository.ts` |
| `src/infrastructure/seed/` | `Default<Scope>Seed.ts` | `defaultProjects`, `defaultProfile`, dst. | `DefaultPortfolioSeed.ts` |
| `src/infrastructure/storage/` | `<Provider><Role>Adapter.ts` | `class R2MediaStorageAdapter` | `R2MediaStorageAdapter.ts` |
| `src/infrastructure/mail/` | `<Provider><Role>Gateway.ts` | `class NodemailerEmailGateway` | `NodemailerEmailGateway.ts` |
| `src/infrastructure/mail/templates/` | `<Name>EmailTemplate.ts` | `render<Name>EmailHtml()` | `ContactInquiryEmailTemplate.ts` |
| `src/infrastructure/security/` | `<Tech><Role>Service.ts` / `Hasher.ts` / `Limiter.ts` | `class JoseTokenService`, `BcryptPasswordHasher` | `JoseTokenService.ts`, `SvgCaptchaService.ts` |
| `src/infrastructure/cache/` | `<Tech><Role>.ts` | `class NextCacheRevalidator` | `NextCacheRevalidator.ts` |
| `src/infrastructure/openapi/` | `SwaggerSpecBuilder.ts` | `getApiDocs()` | `SwaggerSpecBuilder.ts` |
| `src/composition/` | `<Module>Container.ts` | `create<Module>Container()` / `create*Controller()` | `PortfolioContainer.ts`, `AuthContainer.ts` |
| `src/presentation/http/controllers/` | `<Domain>Controller.ts` | `class <Domain>Controller` | `ProjectController.ts`, `AuthController.ts`, `ContactController.ts` |
| `src/presentation/http/` | `Http<Role>.ts` | helper HTTP / pemetaan `DomainError` | `HttpResponse.ts`, `HttpAuthContext.ts` |
| `src/presentation/shared/ui/` | `App<Component>.tsx` | `App<Component>` | `AppBadge.tsx`, `AppTable.tsx`, `AppModal.tsx` |
| `src/presentation/shared/lib/` | `<name>Util.ts` / `<name>Client.ts` | camelCase helper functions | `httpApiClient.ts`, `mediaUrlUtil.ts`, `imageConverterUtil.ts` |
| `src/presentation/features/portfolio/components/` | `Portfolio<Component>.tsx` | `Portfolio<Component>` | `PortfolioHero.tsx`, `PortfolioProjectCard.tsx` |
| `src/presentation/features/admin/layout/` | `Admin<Component>.tsx` | `Admin<Component>` | `AdminShell.tsx`, `AdminSidebar.tsx`, `AdminHeader.tsx` |
| `src/presentation/features/admin/components/` | `Admin<Component>.tsx` | `Admin<Component>` | `AdminAnalyticsChart.tsx`, `AdminR2Uploader.tsx` |
| `src/presentation/features/admin/views/` | `Admin<Page>View.tsx` | `Admin<Page>View` | `AdminOverviewView.tsx`, `AdminProjectsView.tsx` |
| `src/presentation/features/admin/hooks/` | `use<Name>.ts` | `use<Name>()` | `useCrudResource.ts` |
| `src/presentation/features/admin/services/` | `<scope>ApiService.ts` | `<scope>ApiService` | `adminApiService.ts` |
| `src/presentation/features/api-docs/components/` | `ApiDocs<Component>.tsx` | `ApiDocs<Component>` | `ApiDocsSwaggerViewer.tsx` |
| `tests/unit/**` & `tests/integration/**` | `<TargetFileName>.test.ts` | `describe('<TargetFileName>', ...)` | `ProjectUseCase.test.ts`, `ProjectController.test.ts` |

### Validasi Otomatis Penamaan di `npm run arch:check`
Selain mengecek arah ketergantungan impor antar-layer, script `scripts/check-architecture-boundaries.mjs` akan memvalidasi aturan penamaan berikut secara otomatis:
- `src/domain/entities/*.ts` harus PascalCase dan **tidak boleh** berakhiran `Entity.ts` (contoh sah: `Project.ts`, `Profile.ts`).
- `src/domain/value-objects/*.ts` harus berakhiran `ValueObject.ts`.
- `src/domain/services/*.ts` harus berakhiran `DomainService.ts`.
- `src/domain/errors/*.ts` harus berakhiran `Error.ts`.
- `src/domain/ports/*.ts` harus berakhiran `Repository.ts` atau `Port.ts`.
- `src/application/dto/*.ts` harus berakhiran `Dto.ts`.
- `src/application/use-cases/**/*.ts` harus berakhiran `UseCase.ts`.
- `src/infrastructure/database/drizzle/mappers/*.ts` harus berakhiran `Mapper.ts`.
- `src/infrastructure/database/drizzle/repositories/*.ts` harus diawali `Drizzle` dan berakhiran `Repository.ts`.
- `src/composition/*.ts` harus berakhiran `Container.ts`.
- `src/presentation/http/controllers/*.ts` harus berakhiran `Controller.ts`.
- `src/presentation/shared/ui/*.tsx` harus diawali `App` (PascalCase).
- `src/presentation/features/portfolio/components/*.tsx` harus diawali `Portfolio`.
- `src/presentation/features/admin/views/*.tsx` harus diawali `Admin` dan berakhiran `View.tsx`.
- `src/presentation/features/admin/hooks/*.ts` harus diawali `use`.

---

## 5. Target Project Hierarchy (Directory Tree Lengkap)

```text
Chievo-Portfolio/
├── app/
│   ├── admin/
│   │   ├── login/page.tsx               # Wrapper tipis -> AdminLoginView
│   │   └── dashboard/
│   │       ├── layout.tsx               # Wrapper -> AdminShell
│   │       ├── page.tsx                 # Wrapper -> AdminOverviewView
│   │       ├── profile/page.tsx         # Wrapper -> AdminProfileView
│   │       ├── projects/page.tsx        # Wrapper -> AdminProjectsView
│   │       ├── experience/page.tsx      # Wrapper -> AdminExperienceView
│   │       ├── gallery/page.tsx         # Wrapper -> AdminGalleryView
│   │       └── skills/page.tsx          # Wrapper -> AdminSkillsView
│   ├── api-doc/page.tsx                 # Server Page -> getApiDocs() + ApiDocsSwaggerViewer
│   ├── api/                             # Thin Next.js Route Handlers (@swagger + panggil *Controller)
│   │   ├── analytics/
│   │   │   ├── stats/route.ts           # -> AnalyticsController.getStats()
│   │   │   └── track/route.ts           # -> AnalyticsController.track()
│   │   ├── auth/
│   │   │   ├── login/route.ts           # -> AuthController.login()
│   │   │   └── me/route.ts              # -> AuthController.me()
│   │   ├── captcha/route.ts             # -> CaptchaController.generate()
│   │   ├── contact/route.ts             # -> ContactController.submit()
│   │   ├── db/seed/route.ts             # -> SystemController.seed()
│   │   ├── doc/route.ts                 # -> ApiDocController.getSpec()
│   │   ├── experience/route.ts          # -> ExperienceController.*
│   │   ├── gallery/route.ts             # -> GalleryController.*
│   │   ├── profile/route.ts             # -> ProfileController.*
│   │   ├── projects/route.ts            # -> ProjectController.*
│   │   ├── revalidate/route.ts          # -> SystemController.revalidate()
│   │   ├── skills/route.ts              # -> SkillController.*
│   │   └── upload/route.ts              # -> MediaController.upload()
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── Project.ts
│   │   │   ├── GalleryItem.ts
│   │   │   ├── Skill.ts
│   │   │   ├── Experience.ts
│   │   │   ├── Profile.ts
│   │   │   ├── ContactMessage.ts
│   │   │   ├── AnalyticsEvent.ts
│   │   │   ├── AnalyticsSummary.ts
│   │   │   ├── AdminSession.ts
│   │   │   └── MediaAsset.ts
│   │   ├── value-objects/
│   │   │   ├── EmailAddressValueObject.ts
│   │   │   ├── MediaListValueObject.ts
│   │   │   └── SlugValueObject.ts
│   │   ├── services/
│   │   │   ├── ProjectOrderingDomainService.ts
│   │   │   ├── AnalyticsAggregatorDomainService.ts
│   │   │   └── VisitorClassifierDomainService.ts
│   │   ├── errors/
│   │   │   ├── DomainError.ts
│   │   │   ├── ValidationError.ts
│   │   │   ├── UnauthorizedError.ts
│   │   │   ├── NotFoundError.ts
│   │   │   ├── RateLimitError.ts
│   │   │   └── ConflictError.ts
│   │   └── ports/
│   │       ├── ProjectRepository.ts
│   │       ├── GalleryRepository.ts
│   │       ├── SkillRepository.ts
│   │       ├── ExperienceRepository.ts
│   │       ├── ProfileRepository.ts
│   │       ├── AnalyticsRepository.ts
│   │       ├── MediaStoragePort.ts
│   │       ├── EmailGatewayPort.ts
│   │       ├── CaptchaPort.ts
│   │       ├── TokenServicePort.ts
│   │       ├── PasswordHasherPort.ts
│   │       ├── RateLimiterPort.ts
│   │       └── CacheRevalidatorPort.ts
│   ├── application/
│   │   ├── dto/
│   │   │   ├── ProjectDto.ts
│   │   │   ├── GalleryDto.ts
│   │   │   ├── SkillDto.ts
│   │   │   ├── ExperienceDto.ts
│   │   │   ├── ProfileDto.ts
│   │   │   ├── ContactDto.ts
│   │   │   ├── AuthDto.ts
│   │   │   ├── AnalyticsDto.ts
│   │   │   └── MediaDto.ts
│   │   └── use-cases/
│   │       ├── portfolio/
│   │       │   ├── PortfolioOverviewUseCase.ts
│   │       │   ├── ProjectUseCase.ts
│   │       │   ├── GalleryUseCase.ts
│   │       │   ├── SkillUseCase.ts
│   │       │   ├── ExperienceUseCase.ts
│   │       │   └── ProfileUseCase.ts
│   │       ├── auth/
│   │       │   └── AuthUseCase.ts
│   │       ├── contact/
│   │       │   ├── ContactUseCase.ts
│   │       │   └── CaptchaUseCase.ts
│   │       ├── analytics/
│   │       │   └── AnalyticsUseCase.ts
│   │       ├── media/
│   │       │   └── MediaUseCase.ts
│   │       └── system/
│   │           ├── SystemSeedUseCase.ts
│   │           └── CacheRevalidateUseCase.ts
│   ├── infrastructure/
│   │   ├── config/
│   │   │   └── AppEnvConfig.ts
│   │   ├── database/drizzle/
│   │   │   ├── DrizzleClient.ts
│   │   │   ├── DrizzleSchema.ts
│   │   │   ├── DrizzleInit.ts
│   │   │   ├── mappers/
│   │   │   │   ├── ProjectMapper.ts
│   │   │   │   ├── GalleryMapper.ts
│   │   │   │   ├── SkillMapper.ts
│   │   │   │   ├── ExperienceMapper.ts
│   │   │   │   ├── ProfileMapper.ts
│   │   │   │   └── AnalyticsMapper.ts
│   │   │   └── repositories/
│   │   │       ├── DrizzleProjectRepository.ts
│   │   │       ├── DrizzleGalleryRepository.ts
│   │   │       ├── DrizzleSkillRepository.ts
│   │   │       ├── DrizzleExperienceRepository.ts
│   │   │       ├── DrizzleProfileRepository.ts
│   │   │       └── DrizzleAnalyticsRepository.ts
│   │   ├── seed/
│   │   │   └── DefaultPortfolioSeed.ts
│   │   ├── storage/
│   │   │   └── R2MediaStorageAdapter.ts
│   │   ├── mail/
│   │   │   ├── NodemailerEmailGateway.ts
│   │   │   └── templates/
│   │   │       └── ContactInquiryEmailTemplate.ts
│   │   ├── security/
│   │   │   ├── JoseTokenService.ts
│   │   │   ├── BcryptPasswordHasher.ts
│   │   │   ├── SvgCaptchaService.ts
│   │   │   └── InMemoryRateLimiter.ts
│   │   ├── cache/
│   │   │   └── NextCacheRevalidator.ts
│   │   └── openapi/
│   │       └── SwaggerSpecBuilder.ts
│   ├── composition/
│   │   ├── PortfolioContainer.ts
│   │   ├── AuthContainer.ts
│   │   ├── ContactContainer.ts
│   │   ├── AnalyticsContainer.ts
│   │   ├── MediaContainer.ts
│   │   └── SystemContainer.ts
│   └── presentation/
│       ├── http/
│       │   ├── HttpResponse.ts
│       │   ├── HttpAuthContext.ts
│       │   └── controllers/
│       │       ├── ProjectController.ts
│       │       ├── GalleryController.ts
│       │       ├── SkillController.ts
│       │       ├── ExperienceController.ts
│       │       ├── ProfileController.ts
│       │       ├── AuthController.ts
│       │       ├── ContactController.ts
│       │       ├── CaptchaController.ts
│       │       ├── AnalyticsController.ts
│       │       ├── MediaController.ts
│       │       ├── SystemController.ts
│       │       └── ApiDocController.ts
│       ├── shared/
│       │   ├── ui/
│       │   │   ├── AppBadge.tsx
│       │   │   ├── AppButton.tsx
│       │   │   ├── AppCard.tsx
│       │   │   ├── AppTable.tsx
│       │   │   ├── AppModal.tsx
│       │   │   ├── AppConfirmDialog.tsx
│       │   │   ├── AppStatusBanner.tsx
│       │   │   ├── AppThemeProvider.tsx
│       │   │   ├── AppThemeToggle.tsx
│       │   │   └── AppIcons.tsx
│       │   └── lib/
│       │       ├── httpApiClient.ts
│       │       ├── mediaUrlUtil.ts
│       │       └── imageConverterUtil.ts
│       └── features/
│           ├── portfolio/
│           │   └── components/
│           │       ├── PortfolioHeader.tsx
│           │       ├── PortfolioHero.tsx
│           │       ├── PortfolioInteractiveTitle.tsx
│           │       ├── PortfolioProjectsSection.tsx
│           │       ├── PortfolioProjectCard.tsx
│           │       ├── PortfolioProjectModal.tsx
│           │       ├── PortfolioSkillsSection.tsx
│           │       ├── PortfolioExperienceSection.tsx
│           │       ├── PortfolioGallerySection.tsx
│           │       ├── PortfolioImageModal.tsx
│           │       ├── PortfolioContactSection.tsx
│           │       ├── PortfolioCaptchaField.tsx
│           │       ├── PortfolioFooter.tsx
│           │       └── PortfolioAnalyticsTracker.tsx
│           ├── admin/
│           │   ├── layout/
│           │   │   ├── AdminShell.tsx
│           │   │   ├── AdminSidebar.tsx
│           │   │   └── AdminHeader.tsx
│           │   ├── components/
│           │   │   ├── AdminAnalyticsChart.tsx
│           │   │   ├── AdminR2Uploader.tsx
│           │   │   └── AdminMultiImageUploader.tsx
│           │   ├── views/
│           │   │   ├── AdminLoginView.tsx
│           │   │   ├── AdminOverviewView.tsx
│           │   │   ├── AdminProfileView.tsx
│           │   │   ├── AdminProjectsView.tsx
│           │   │   ├── AdminExperienceView.tsx
│           │   │   ├── AdminGalleryView.tsx
│           │   │   └── AdminSkillsView.tsx
│           │   ├── hooks/
│           │   │   └── useCrudResource.ts
│           │   └── services/
│           │       └── adminApiService.ts
│           └── api-docs/
│               └── components/
│                   └── ApiDocsSwaggerViewer.tsx
├── drizzle/
│   ├── 0000_keen_prima.sql
│   ├── 0001_clean_architecture_alignment.sql
│   └── meta/
├── docs/
│   ├── plan.md
│   ├── PRD.md
│   ├── design.md
│   ├── audits/
│   └── adr/
├── scripts/
│   └── check-architecture-boundaries.mjs
├── tests/
│   ├── unit/
│   │   ├── domain/
│   │   │   ├── ProjectOrderingDomainService.test.ts
│   │   │   ├── MediaListValueObject.test.ts
│   │   │   └── AnalyticsAggregatorDomainService.test.ts
│   │   └── application/
│   │       ├── ProjectUseCase.test.ts
│   │       ├── ProfileUseCase.test.ts
│   │       ├── ContactUseCase.test.ts
│   │       └── AuthUseCase.test.ts
│   └── integration/
│       └── controllers/
│           ├── ProjectController.test.ts
│           └── AuthController.test.ts
├── public/
│   └── images/
├── middleware.ts
├── drizzle.config.ts
├── next.config.mjs
├── postcss.config.mjs
├── tsconfig.json
├── vitest.config.ts
├── wrangler.json
├── package.json
└── README.md
```

### Kebijakan Penataan File Root Lama (Legacy Cleanup)
- **Dipindahkan ke `docs/` pada Fase 0:** `PRD.md` -> `docs/PRD.md`, `design.md` -> `docs/design.md`, dan `anti-slop/*` -> `docs/audits/`.
- **Database lokal (`local.db`):** Pastikan `local.db*` tercatat di `.gitignore` agar artefak SQLite lokal tidak ikut ter-commit.
- **File harness/transisi di root (`session-handoff.md`, `feature_list.json`, `harness-assessment.html`, `init.sh`):** Evaluasi di Fase 6 sebelum dihapus atau diarsipkan ke `docs/archive/`, dengan persetujuan eksplisit terlebih dahulu agar tidak menghilangkan utilitas yang masih dipakai.

---

## 6. Konfigurasi Path Aliases & Layer Boundary Enforcement

### 1. Pembaruan `tsconfig.json`
Memastikan seluruh file di `src/`, `app/`, `tests/`, dan `middleware.ts` masuk dalam cakupan pemeriksaan TypeScript dan memiliki path alias eksplisit per layer:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"],
      "@domain/*": ["./src/domain/*"],
      "@application/*": ["./src/application/*"],
      "@infrastructure/*": ["./src/infrastructure/*"],
      "@composition/*": ["./src/composition/*"],
      "@presentation/*": ["./src/presentation/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    ".next/types/**/*.ts",
    "app/**/*.ts",
    "app/**/*.tsx",
    "src/**/*.ts",
    "src/**/*.tsx",
    "tests/**/*.ts",
    "middleware.ts"
  ]
}
```

### 2. Pembaruan `drizzle.config.ts`
Mengarahkan lokasi skema ke lokasi infrastruktur yang baru:

```ts
export default defineConfig({
  schema: './src/infrastructure/database/drizzle/DrizzleSchema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID || 'local',
    databaseId: process.env.CLOUDFLARE_DATABASE_ID || 'local-d1-chievo-portfolio',
    token: process.env.CLOUDFLARE_D1_TOKEN || 'local-token',
  },
});
```

### 3. Scripts & Guardrails di `package.json`
Menambahkan script verifikasi statis dan test:
- `"typecheck": "tsc --noEmit"`
- `"test": "vitest run"`
- `"test:watch": "vitest"`
- `"arch:check": "node scripts/check-architecture-boundaries.mjs"` (memeriksa dua hal sekaligus: **dependency boundaries** antar layer dan **uniform naming convention** di setiap folder `src/`).

---

## 7. Rencana Migrasi Bertahap (7 Fase Inkremental)

### Fase 0: Fondasi Konfigurasi, Dokumentasi & Test Harness
- **Target File:** `docs/*`, `tsconfig.json`, `vitest.config.ts`, `package.json`, `.gitignore`, `scripts/check-architecture-boundaries.mjs`.
- **Deliverables:**
  1. Rapikan dokumen root (`PRD.md`, `design.md`, `anti-slop/`) ke dalam `docs/` (`docs/audits/`) dan perbarui referensi link bila ada.
  2. Tambahkan alias `@domain/*`, `@application/*`, `@infrastructure/*`, `@composition/*`, `@presentation/*` serta sertakan `src/**`, `tests/**`, dan `middleware.ts` di `tsconfig.json`.
  3. Tambahkan `vitest`, script `typecheck`, `test`, dan `arch:check` (beserta validator naming convention & boundary rule) di `package.json`.
- **Verification Gate:** `npm run typecheck` (mengidentifikasi sisa error lama di `db/seed.ts` untuk diperbaiki di Fase 1-3), `npm run build` lulus.

### Fase 1: Domain Layer (`src/domain/`)
- **Target File:** `src/domain/entities/*.ts`, `src/domain/value-objects/*ValueObject.ts`, `src/domain/services/*DomainService.ts`, `src/domain/errors/*Error.ts`, `src/domain/ports/*`, `tests/unit/domain/*.test.ts`.
- **Deliverables:**
  1. Definisikan entitas kanonik tanpa akhiran `Entity` (`Project.ts`, `GalleryItem.ts`, `Skill.ts`, `Experience.ts`, `Profile.ts`, `ContactMessage.ts`, `AnalyticsEvent.ts`, `AnalyticsSummary.ts`, `AdminSession.ts`, `MediaAsset.ts`).
  2. Ekstrak logika duplikat ke domain murni: `MediaListValueObject.ts` (`parseImages`), `EmailAddressValueObject.ts`, `SlugValueObject.ts`, `ProjectOrderingDomainService.ts` (`isGameProject` + sorter), `AnalyticsAggregatorDomainService.ts`, dan `VisitorClassifierDomainService.ts`.
  3. Definisikan seluruh `*Error.ts` dan `*Repository.ts` / `*Port.ts`.
  4. Tulis unit test domain untuk sorting proyek game/VR, parsing array gambar, agregasi analitik 7 hari, dan klasifikasi visitor.
- **Verification Gate:** `npm run test`, `npm run arch:check` (zero forbidden imports & zero naming violation di `src/domain/`), `npm run typecheck`.

### Fase 2: Infrastructure Adapters & Schema Alignment (`src/infrastructure/` & `drizzle/`)
- **Target File:** `src/infrastructure/**`, `drizzle/0001_clean_architecture_alignment.sql`, `drizzle.config.ts`.
- **Deliverables:**
  1. Pindahkan skema Drizzle ke `src/infrastructure/database/drizzle/DrizzleSchema.ts`, client ke `DrizzleClient.ts`, inisialisasi ke `DrizzleInit.ts`, dan data default ke `src/infrastructure/seed/DefaultPortfolioSeed.ts`.
  2. Tambahkan tabel `profiles` serta kolom additive opsional/ber-default di `projects` (`modal_type`, `custom_text`) dan `experiences` (`employment_type`, `duration`, `location`, `skills`) via migrasi SQL additive.
  3. Implementasikan `*Mapper.ts` dan 6 `Drizzle*Repository.ts` dengan fallback aman ke `DefaultPortfolioSeed`.
  4. Implementasikan `R2MediaStorageAdapter.ts`, `NodemailerEmailGateway.ts`, `ContactInquiryEmailTemplate.ts`, `JoseTokenService.ts`, `BcryptPasswordHasher.ts`, `SvgCaptchaService.ts`, `InMemoryRateLimiter.ts`, `NextCacheRevalidator.ts`, `AppEnvConfig.ts`, dan `SwaggerSpecBuilder.ts`.
- **Verification Gate:** `npm run db:generate` bersih, `npm run typecheck`, `npm run arch:check`, `npm run build`.

### Fase 3: Application Use Cases & Composition Root (`src/application/` & `src/composition/`)
- **Target File:** `src/application/dto/*Dto.ts`, `src/application/use-cases/**/*UseCase.ts`, `src/composition/*Container.ts`, `tests/unit/application/*.test.ts`.
- **Deliverables:**
  1. Implementasikan `*Dto.ts` & runtime validators serta seluruh `*UseCase.ts` (`ProjectUseCase`, `GalleryUseCase`, `SkillUseCase`, `ExperienceUseCase`, `ProfileUseCase`, `PortfolioOverviewUseCase`, `AuthUseCase`, `ContactUseCase`, `CaptchaUseCase`, `AnalyticsUseCase`, `MediaUseCase`, `SystemSeedUseCase`, `CacheRevalidateUseCase`).
  2. Pastikan `ProfileUseCase.get()` dan `ProfileUseCase.update()` benar-benar membaca serta menyimpan ke tabel `profiles` di D1.
  3. Pastikan setiap operasi mutasi di `*UseCase` memanggil `CacheRevalidatorPort` (`revalidatePath('/')`).
  4. Satukan logic seeding `db/seed.ts` dan `/api/db/seed` melalui `SystemSeedUseCase` (menghilangkan bug mismatch properti pada `db/seed.ts`).
  5. Bangun `*Container.ts` di `src/composition/` dengan dukungan injection runtime bindings (`d1Binding`, `r2Binding`).
  6. Tulis unit test untuk seluruh `*UseCase` menggunakan in-memory mock repositories/gateways.
- **Verification Gate:** `npm run test` (seluruh domain & application tests lulus), `npm run typecheck`, `npm run arch:check`.

### Fase 4: HTTP Controllers & Thin Delivery Layer (`src/presentation/http/**`, `app/api/**`, `middleware.ts`, `app/page.tsx`)
- **Target File:** `src/presentation/http/controllers/*Controller.ts`, `src/presentation/http/Http*.ts`, `app/api/**/route.ts`, `middleware.ts`, `app/page.tsx`, `app/api-doc/page.tsx`, `tests/integration/controllers/*.test.ts`.
- **Deliverables:**
  1. Buat seluruh 12 controller class berakhiran `*Controller.ts` (`ProjectController`, `GalleryController`, `SkillController`, `ExperienceController`, `ProfileController`, `AuthController`, `ContactController`, `CaptchaController`, `AnalyticsController`, `MediaController`, `SystemController`, `ApiDocController`) beserta `HttpResponse.ts` dan `HttpAuthContext.ts`.
  2. Refactor seluruh 14 API route handlers di `app/api/**/route.ts` menjadi wrapper tipis yang memanggil `*Controller` melalui `*Container.ts` sambil tetap mempertahankan seluruh anotasi JSDoc `@swagger`.
  3. Perkuat `middleware.ts`: tambahkan proteksi mutasi pada `/api/profile/:path*` dan `/api/revalidate/:path*`, dan gunakan `JoseTokenService` + `HttpAuthContext` (Edge-safe, tanpa impor `bcryptjs`/`drizzle`).
  4. Perbarui `app/page.tsx` dan `app/api-doc/page.tsx` agar memanggil `PortfolioContainer` dan `SwaggerSpecBuilder.ts`.
  5. Tambahkan integration test untuk `*Controller.ts` & kontrak respons JSON.
- **Verification Gate:** `npm run test`, `npm run arch:check`, `npm run build` lulus, `/api-doc` tetap menampilkan 11 tag dan seluruh operasi OpenAPI tanpa endpoint hilang.

### Fase 5: UI Presentation Layer Refactor (`src/presentation/` & `app/admin/**`)
- **Target File:** `src/presentation/shared/**`, `src/presentation/features/**`, `app/admin/**`, `app/layout.tsx`, `app/globals.css`.
- **Deliverables:**
  1. Pindahkan shared UI ke `src/presentation/shared/ui/App*.tsx` (`AppBadge.tsx`, `AppButton.tsx`, `AppCard.tsx`, `AppTable.tsx`, `AppModal.tsx`, `AppConfirmDialog.tsx`, `AppStatusBanner.tsx`, `AppThemeProvider.tsx`, `AppThemeToggle.tsx`, `AppIcons.tsx`) dan shared helpers ke `src/presentation/shared/lib/`.
  2. Pindahkan komponen publik ke `src/presentation/features/portfolio/components/Portfolio*.tsx` dan pecah komponen besar:
     - `Projects.tsx` (615 baris) -> `PortfolioProjectsSection.tsx`, `PortfolioProjectCard.tsx`, `PortfolioProjectModal.tsx`.
     - `Contact.tsx` (386 baris) -> `PortfolioContactSection.tsx`, `PortfolioCaptchaField.tsx`.
  3. Pindahkan modul admin ke `src/presentation/features/admin/{layout,components,views,hooks,services}` dan pecah logic form/tabel yang berulang ke `useCrudResource.ts` + `adminApiService.ts` memakai `httpApiClient.ts`.
  4. Hubungkan statistik kartu `AdminOverviewView.tsx` ke data aktual database, bukan lagi length array statis.
  5. Pindahkan `SwaggerViewer.tsx` menjadi `ApiDocsSwaggerViewer.tsx` di `src/presentation/features/api-docs/components/`.
  6. Pertahankan 100% kepatuhan desain `docs/design.md` (Warm Studio Paper & Matte Graphite + Signal Vermilion) serta aturan `antislop` (kontras WCAG AA, target klik `>= 44px`, drawer mobile responsif, aksesibilitas form/modal).
- **Verification Gate:** `npm run typecheck`, `npm run arch:check`, `npm run build`, uji visual Light/Dark & Desktop/Mobile pada `/`, `/admin/login`, `/admin/dashboard/*`, dan `/api-doc`.

### Fase 6: Pembersihan Legacy, Audit Boundary & Verifikasi Final
- **Target File:** Direktori lama (`lib/`, `types/`, `data/`, `db/`, `components/`).
- **Deliverables:**
  1. Pastikan dengan `rg` bahwa nol file di `app/`, `src/`, `middleware.ts`, dan `tests/` masih mengimpor path lama (`@/lib/`, `@/db/`, `@/data/`, `@/types/`, `@/components/`).
  2. Hapus direktori lama yang sudah kosong/tergantikan beserta file transisi yang telah disetujui.
  3. Tambahkan ADR singkat di `docs/adr/` mendokumentasikan arsitektur Clean Architecture, Hybrid D1/LibSQL, dan standar penamaan seragam.
- **Verification Gate:** Seluruh checklist Bagian 10 lulus 100%.

---

## 8. Matriks Kontrak API, Controller & Backward Compatibility

| Endpoint | Method | Controller | Use Case Baru | Auth Saat Ini -> Target | Kontrak Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/projects` | `GET` | `ProjectController.list()` | `ProjectUseCase.getAll()` | Publik -> Publik | Tetap `{ success, data }` |
| `/api/projects` | `POST / PUT / DELETE` | `ProjectController.create/update/remove()` | `ProjectUseCase.create/update/delete()` | JWT Protected -> JWT Protected | Tetap + trigger `revalidatePath('/')` |
| `/api/experience` | `GET` | `ExperienceController.list()` | `ExperienceUseCase.getAll()` | Publik -> Publik | Tetap `{ success, data }` |
| `/api/experience` | `POST / PUT / DELETE` | `ExperienceController.create/update/remove()` | `ExperienceUseCase.create/update/delete()` | JWT Protected -> JWT Protected | Tetap + kolom D1 lengkap |
| `/api/gallery` | `GET` | `GalleryController.list()` | `GalleryUseCase.getAll()` | Publik -> Publik | Tetap `{ success, data }` |
| `/api/gallery` | `POST / PUT / DELETE` | `GalleryController.create/update/remove()` | `GalleryUseCase.create/update/delete()` | JWT Protected -> JWT Protected | Tetap + trigger `revalidatePath('/')` |
| `/api/skills` | `GET` | `SkillController.list()` | `SkillUseCase.getAll()` | Publik -> Publik | Tetap `{ success, data }` |
| `/api/skills` | `POST / PUT / DELETE` | `SkillController.create/update/remove()` | `SkillUseCase.create/update/delete()` | JWT Protected -> JWT Protected | Tetap + trigger `revalidatePath('/')` |
| `/api/profile` | `GET` | `ProfileController.show()` | `ProfileUseCase.get()` | Publik -> Publik | Tetap `{ success, data }` (baca D1 + fallback) |
| `/api/profile` | `PUT` | `ProfileController.update()` | `ProfileUseCase.update()` | **Terbuka -> JWT Protected (Security Fix)** | Tetap `{ success, message }` + persist D1 |
| `/api/upload` | `POST` | `MediaController.upload()` | `MediaUseCase.upload()` | JWT Protected -> JWT Protected | Tetap `{ success, message, data }` |
| `/api/analytics/track` | `POST` | `AnalyticsController.track()` | `AnalyticsUseCase.track()` | Publik -> Publik | Tetap `{ success }` (fail-silent `200`) |
| `/api/analytics/stats` | `GET` | `AnalyticsController.stats()` | `AnalyticsUseCase.getStats()` | Publik -> Evaluasi JWT Admin opsional | Tetap `{ success, isRealData, stats }` |
| `/api/captcha` | `GET` | `CaptchaController.generate()` | `CaptchaUseCase.generate()` | Publik -> Publik | Tetap `{ success, image, token, expiresAt }` |
| `/api/contact` | `POST` | `ContactController.submit()` | `ContactUseCase.submit()` | Publik (CAPTCHA + Rate Limit) -> Sama | Tetap `{ success, message / error }` |
| `/api/auth/login` | `POST` | `AuthController.login()` | `AuthUseCase.login()` | Publik -> Publik | Tetap `{ success, user, token }` + cookie |
| `/api/auth/me` | `GET` | `AuthController.me()` | `AuthUseCase.verifySession()` | Bearer/Cookie -> Bearer/Cookie | Tetap `{ authenticated, user }` |
| `/api/db/seed` | `POST` | `SystemController.seed()` | `SystemSeedUseCase.execute()` | JWT Protected -> JWT Protected | Tetap `{ success, message, summary }` |
| `/api/revalidate` | `POST` | `SystemController.revalidate()` | `CacheRevalidateUseCase.execute()` | **Terbuka -> JWT Protected (Security Fix)** | Tetap `{ revalidated, tag, now }` |
| `/api/doc` | `GET` | `ApiDocController.getSpec()` | `SwaggerSpecBuilder.getApiDocs()` | Publik -> Publik | Tetap JSON OpenAPI 3.0 spec |

---

## 9. Risiko, Pitfalls & Strategi Mitigasi

1. **Kompatibilitas Edge Runtime (`middleware.ts`):**
   - *Risiko:* Mengimpor modul Node-only (`bcryptjs`, `nodemailer`, `@libsql/client`) dari `middleware.ts` menyebabkan `next build` gagal.
   - *Mitigasi:* `middleware.ts` hanya boleh memanggil `JoseTokenService` (`jose` Web Crypto) dan `HttpAuthContext` murni tanpa impor database, controller Node-only, atau modul `fs/net`.

2. **Pemindaian Swagger JSDoc (`next-swagger-doc`):**
   - *Risiko:* Mengubah `apiFolder: 'app/api'` atau memindahkan komentar `@swagger` ke dalam `*Controller.ts` di luar folder yang dipindai menyebabkan `/api-doc` kehilangan daftar endpoint.
   - *Mitigasi:* Pertahankan `app/api/**/route.ts` di root beserta blok `@swagger` JSDoc di tiap route handler (route handler mendelegasikan eksekusi ke `*Controller`), dan uji `/api/doc` di setiap akhir fase untuk memastikan jumlah endpoint tetap utuh.

3. **Migrasi Skema Additive pada Cloudflare D1 (`chievo-portfolio-db`):**
   - *Risiko:* Menambahkan kolom `NOT NULL` tanpa nilai default pada tabel `projects` atau `experiences` yang sudah berisi data production akan membuat migrasi gagal.
   - *Mitigasi:* Gunakan tabel baru (`profiles`) dan kolom baru pada `DrizzleSchema.ts` yang nullable atau memiliki nilai `.default(...)` aman, serta jalankan dry-run SQLite lokal sebelum push ke remote D1.

4. **Batas Client vs Server Next.js (`'use client'`):**
   - *Risiko:* Barrel export (`index.ts`) yang menggabungkan kode server (controller/repository/env/mail) dengan client UI akan memicu error bundling di browser.
   - *Mitigasi:* Hindari barrel file campuran antara server dan client; pisahkan modul server (`src/composition/`, `src/infrastructure/`, `src/presentation/http/`) dari komponen UI (`src/presentation/features/`, `src/presentation/shared/`).

5. **Kepatuhan Desain Visual & Anti-Slop:**
   - *Risiko:* Pemecahan komponen (`PortfolioProjectsSection`, `PortfolioContactSection`, `AppTable`, dan `Admin*View`) secara tidak sengaja mengubah spacing, kontras warna, atau responsivitas mobile yang sudah terverifikasi.
   - *Mitigasi:* Gunakan token warna yang persis sama sesuai `docs/design.md` dan verifikasi ulang dengan screenshot desktop (`1280x800`) dan mobile (`390x844`) di Light dan Dark mode pada Fase 5.

---

## 10. Checklist Verifikasi & Kriteria Selesai (Definition of Done)

Migrasi dinyatakan selesai apabila seluruh kriteria berikut terpenuhi:

- [ ] **`npm run typecheck` (`tsc --noEmit`):** Lulus dengan `0` error pada seluruh `app/**`, `src/**`, `tests/**`, dan `middleware.ts`.
- [ ] **`npm run test` (`vitest run`):** Seluruh unit test pada `tests/unit/domain/` dan `tests/unit/application/` serta integration test `tests/integration/controllers/` lulus.
- [ ] **`npm run arch:check`:** Nol pelanggaran dependency boundary maupun pelanggaran konvensi penamaan:
  - `src/domain/**` tidak mengimpor `next/*`, `react`, `drizzle-orm`, `@libsql/client`, `nodemailer`, `jose`, atau `bcryptjs`.
  - `src/application/**` tidak mengimpor `src/infrastructure/**`, `src/presentation/**`, `src/composition/**`, atau `next/*`.
  - `src/presentation/http/controllers/**` hanya mengimpor `@application/*`, `@domain/*`, `src/presentation/http/*`, dan `next/server` (tanpa impor database/mailer langsung).
  - Komponen `'use client'` di `src/presentation/features/**` dan `src/presentation/shared/**` tidak mengimpor `src/presentation/http/**`, `src/infrastructure/**`, atau `src/composition/**`.
  - Seluruh folder mematuhi tabel Standar Penamaan Seragam (entity tanpa `Entity`, controller `*Controller.ts`, use case `*UseCase.ts`, shared UI `App*.tsx`, feature UI `Portfolio*.tsx`/`Admin*.tsx`, `*Container.ts`, `Drizzle*Repository.ts`).
- [ ] **`npm run build`:** Build produksi Next.js sukses pada seluruh route statis dan dinamis.
- [ ] **Verifikasi Runtime & Keamanan:**
  - `/api/profile` (`PUT`) dan `/api/revalidate` (`POST`) menolak request tanpa JWT valid dengan status `401`.
  - Perubahan profil lewat `/admin/dashboard/profile` tersimpan di database dan tampil pada halaman `/`.
  - `/api-doc` menampilkan seluruh 11 tag dan endpoint OpenAPI dalam Light dan Dark mode.
  - Verifikasi visual browser memastikan `/`, `/admin/login`, `/admin/dashboard`, dan `/api-doc` bebas error console dan nol horizontal overflow pada `1280x800` maupun `390x844`.
