import { getApiDocs } from '@/lib/swagger';
import SwaggerViewer from '@/components/SwaggerViewer';
import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRightIcon } from '@/components/ui/icons';

export const metadata: Metadata = {
  title: 'API Documentation | Chievo Portfolio',
  description: 'Interactive OpenAPI 3.0 API documentation for Chievo Portfolio endpoints.',
};

export default async function ApiDocPage() {
  const spec = await getApiDocs();

  return (
    <main className="min-h-screen bg-[#07090e] text-white p-4 sm:p-8 relative overflow-hidden">
      {/* Ambient Radial Backlights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto space-y-6 relative z-10">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              OpenAPI 3.0 Spec
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Interactive API Documentation
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Explore and test API endpoints for portfolio projects, gallery, skills, and authentication.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="px-4 py-2 text-xs font-mono font-medium rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all flex items-center gap-2"
            >
              <span>Admin Console</span>
            </Link>
            <Link
              href="/"
              className="px-4 py-2 text-xs font-mono font-medium rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 transition-all flex items-center gap-1.5"
            >
              <ArrowRightIcon className="w-3.5 h-3.5 rotate-180" />
              <span>Back to Portfolio</span>
            </Link>
          </div>
        </header>

        <section>
          <SwaggerViewer spec={spec} />
        </section>
      </div>
    </main>
  );
}
