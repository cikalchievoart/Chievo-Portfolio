'use client';

import dynamic from 'next/dynamic';
import 'swagger-ui-react/swagger-ui.css';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => (
    <div className="p-12 text-center font-mono text-xs text-slate-400 space-y-3">
      <div className="w-6 h-6 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto"></div>
      <p>Initializing OpenAPI 3.0 Console...</p>
    </div>
  ),
});

interface SwaggerViewerProps {
  spec: Record<string, any>;
}

export default function SwaggerViewer({ spec }: SwaggerViewerProps) {
  return (
    <div className="p-1.5 rounded-3xl bg-white/[0.04] border border-white/[0.1] shadow-2xl dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.06)]">
      <div className="swagger-dark-theme rounded-2xl overflow-hidden bg-[#0c1017] p-4 sm:p-8">
        <SwaggerUI spec={spec} />
      </div>
    </div>
  );
}
