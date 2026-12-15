'use client';

import dynamic from 'next/dynamic';
import 'swagger-ui-react/swagger-ui.css';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => (
    <div className="p-12 text-center font-mono text-xs text-[#525A65] dark:text-[#9AA2AC] space-y-3">
      <div className="w-6 h-6 border-2 border-[#B83B14] dark:border-[#E85D2F] border-t-transparent rounded-full animate-spin mx-auto" />
      <p>Initializing OpenAPI 3.0 Console...</p>
    </div>
  ),
});

interface ApiDocsSwaggerViewerProps {
  spec: Record<string, unknown>;
}

export default function ApiDocsSwaggerViewer({ spec }: ApiDocsSwaggerViewerProps) {
  return (
    <div className="swagger-studio-theme rounded-lg overflow-hidden bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-4 sm:p-6">
      <SwaggerUI spec={spec} />
    </div>
  );
}
