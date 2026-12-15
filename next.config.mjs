/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    '/api/doc': ['./app/api/**/*'],
    '/api-doc': ['./app/api/**/*'],
  },
};

export default nextConfig;
