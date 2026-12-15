import { createSwaggerSpec } from 'next-swagger-doc';

export const getApiDocs = async (): Promise<Record<string, unknown>> => {
  return createSwaggerSpec({
    apiFolder: 'app/api',
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Chievo Portfolio OpenAPI Specification',
        version: '1.4.0',
        description:
          'Interactive Edge & Cloudflare D1 REST API documentation. Test all CRUD endpoints, media uploads, visitor telemetry, and contact CAPTCHA directly in your browser.',
        contact: {
          name: 'Cikal Chievo Arment',
          email: 'cikalchievoart@gmail.com',
        },
      },
      tags: [
        { name: 'Projects', description: 'Showcase projects management (Cloudflare D1)' },
        { name: 'Experience', description: 'Career timeline & work milestones CRUD' },
        { name: 'Gallery', description: 'Exhibition photography & captures curator' },
        { name: 'Skills', description: 'Technical proficiencies & ability matrix' },
        { name: 'Profile', description: 'Hero biography, roles & identity settings' },
        { name: 'Media Uploads', description: 'Cloudflare R2 Bucket & Auto-WebP converter' },
        { name: 'Visitor Telemetry', description: 'Real-time anonymous visitor analytics tracking' },
        { name: 'Contact & CAPTCHA', description: 'Inquiry dispatch & built-in SVG CAPTCHA verification' },
        { name: 'Authentication', description: 'Admin JWT authentication & session token' },
      ],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'Enter your JWT token obtained from /api/auth/login',
          },
        },
      },
      security: [],
    },
  }) as Record<string, unknown>;
};
