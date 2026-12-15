import { getApiDocs } from '@infrastructure/openapi/SwaggerSpecBuilder';
import ApiDocsSwaggerViewer from '@presentation/features/api-docs/components/ApiDocsSwaggerViewer';
import AppThemeToggle from '@presentation/shared/ui/AppThemeToggle';
import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRightIcon } from '@presentation/shared/ui/AppIcons';

export const metadata: Metadata = {
  title: 'API Documentation | Chievo Portfolio',
  description: 'Interactive OpenAPI 3.0 API documentation for Chievo Portfolio endpoints.',
};

export default async function ApiDocPage() {
  const spec = await getApiDocs();

  return (
    <main className="min-h-screen bg-[#F6F4EF] dark:bg-[#111315] text-[#141619] dark:text-[#F3F2EE] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#141619]/15 dark:border-[#F3F2EE]/15">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#A3320F] dark:text-[#F4784E]">
              OpenAPI 3.0 Specification
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE] mt-1">
              Interactive API Documentation
            </h1>
            <p className="text-sm text-[#525A65] dark:text-[#9AA2AC] mt-1">
              Explore and test portfolio endpoints for projects, gallery, skills, and authentication.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AppThemeToggle variant="segmented" />
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-xs font-semibold text-[#141619] dark:text-[#F3F2EE] transition-colors"
            >
              <span>Admin Dashboard</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-xs font-semibold transition-colors"
            >
              <ArrowRightIcon className="w-3.5 h-3.5 rotate-180" />
              <span>Back to Portfolio</span>
            </Link>
          </div>
        </header>

        <section>
          <ApiDocsSwaggerViewer spec={spec} />
        </section>
      </div>
    </main>
  );
}
