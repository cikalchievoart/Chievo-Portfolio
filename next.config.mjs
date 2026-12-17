/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['nodemailer'],
  outputFileTracingIncludes: {
    '/api/doc': ['./app/api/**/*'],
    '/api-doc': ['./app/api/**/*'],
  },
};

export default nextConfig;
