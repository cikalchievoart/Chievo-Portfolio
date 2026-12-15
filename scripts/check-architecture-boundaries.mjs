import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

const errors = [];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function rel(filePath) {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

function extractImports(content) {
  const imports = [];
  const staticRe = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  const dynamicRe = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
  let m;
  while ((m = staticRe.exec(content)) !== null) {
    imports.push(m[1]);
  }
  while ((m = dynamicRe.exec(content)) !== null) {
    imports.push(m[1]);
  }
  return imports;
}

function checkNamingRules(filePath) {
  const r = rel(filePath);
  const base = path.basename(filePath);

  if (r.startsWith('src/domain/entities/')) {
    if (!/^[A-Z][A-Za-z0-9]*\.ts$/.test(base) || base.endsWith('Entity.ts')) {
      errors.push(`[NAMING] ${r}: Entity file must be PascalCase without "Entity" suffix (e.g. Project.ts).`);
    }
  } else if (r.startsWith('src/domain/value-objects/')) {
    if (!/^[A-Z][A-Za-z0-9]*ValueObject\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Value object must end with "ValueObject.ts".`);
    }
  } else if (r.startsWith('src/domain/services/')) {
    if (!/^[A-Z][A-Za-z0-9]*DomainService\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Domain service must end with "DomainService.ts".`);
    }
  } else if (r.startsWith('src/domain/errors/')) {
    if (!/^[A-Z][A-Za-z0-9]*Error\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Domain error must end with "Error.ts".`);
    }
  } else if (r.startsWith('src/domain/ports/')) {
    if (!/^[A-Z][A-Za-z0-9]*(Repository|Port)\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Domain port must end with "Repository.ts" or "Port.ts".`);
    }
  } else if (r.startsWith('src/application/dto/')) {
    if (!/^[A-Z][A-Za-z0-9]*Dto\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: DTO file must end with "Dto.ts".`);
    }
  } else if (r.startsWith('src/application/use-cases/')) {
    if (!/^[A-Z][A-Za-z0-9]*UseCase\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Use case file must end with "UseCase.ts".`);
    }
  } else if (r.startsWith('src/infrastructure/database/drizzle/mappers/')) {
    if (!/^[A-Z][A-Za-z0-9]*Mapper\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Mapper must end with "Mapper.ts".`);
    }
  } else if (r.startsWith('src/infrastructure/database/drizzle/repositories/')) {
    if (!/^Drizzle[A-Z][A-Za-z0-9]*Repository\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Drizzle repository must match "Drizzle<Domain>Repository.ts".`);
    }
  } else if (r.startsWith('src/composition/')) {
    if (!/^[A-Z][A-Za-z0-9]*Container\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Composition container must end with "Container.ts".`);
    }
  } else if (r.startsWith('src/presentation/http/controllers/')) {
    if (!/^[A-Z][A-Za-z0-9]*Controller\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: HTTP controller must end with "Controller.ts".`);
    }
  } else if (r.startsWith('src/presentation/shared/ui/')) {
    if (!/^App[A-Z][A-Za-z0-9]*\.tsx$/.test(base)) {
      errors.push(`[NAMING] ${r}: Shared UI component must start with "App" (e.g. AppTable.tsx).`);
    }
  } else if (r.startsWith('src/presentation/features/portfolio/components/')) {
    if (!/^Portfolio[A-Z][A-Za-z0-9]*\.tsx$/.test(base)) {
      errors.push(`[NAMING] ${r}: Portfolio UI component must start with "Portfolio".`);
    }
  } else if (r.startsWith('src/presentation/features/admin/views/')) {
    if (!/^Admin[A-Z][A-Za-z0-9]*View\.tsx$/.test(base)) {
      errors.push(`[NAMING] ${r}: Admin view must match "Admin<Page>View.tsx".`);
    }
  } else if (r.startsWith('src/presentation/features/admin/hooks/')) {
    if (!/^use[A-Z][A-Za-z0-9]*\.ts$/.test(base)) {
      errors.push(`[NAMING] ${r}: Hook file must start with "use" (camelCase).`);
    }
  } else if (r.startsWith('src/presentation/features/api-docs/components/')) {
    if (!/^ApiDocs[A-Z][A-Za-z0-9]*\.tsx$/.test(base)) {
      errors.push(`[NAMING] ${r}: API Docs component must start with "ApiDocs".`);
    }
  }
}

function checkBoundaryRules(filePath) {
  const r = rel(filePath);
  const content = fs.readFileSync(filePath, 'utf8');
  const imports = extractImports(content);
  const isClientComponent = /^\s*['"]use client['"]/.test(content);

  for (const imp of imports) {
    if (r.startsWith('src/domain/')) {
      if (
        imp.startsWith('next') ||
        imp.startsWith('react') ||
        imp.startsWith('drizzle-orm') ||
        imp.startsWith('@libsql') ||
        imp === 'nodemailer' ||
        imp === 'jose' ||
        imp === 'bcryptjs' ||
        imp.startsWith('@application/') ||
        imp.startsWith('@infrastructure/') ||
        imp.startsWith('@composition/') ||
        imp.startsWith('@presentation/') ||
        imp.includes('/application/') ||
        imp.includes('/infrastructure/') ||
        imp.includes('/composition/') ||
        imp.includes('/presentation/')
      ) {
        errors.push(`[BOUNDARY] ${r} cannot import "${imp}" (Domain must remain pure).`);
      }
    } else if (r.startsWith('src/application/')) {
      if (
        imp.startsWith('next') ||
        imp.startsWith('react') ||
        imp.startsWith('drizzle-orm') ||
        imp === 'nodemailer' ||
        imp.startsWith('@infrastructure/') ||
        imp.startsWith('@composition/') ||
        imp.startsWith('@presentation/') ||
        imp.includes('/infrastructure/') ||
        imp.includes('/composition/') ||
        imp.includes('/presentation/')
      ) {
        errors.push(`[BOUNDARY] ${r} cannot import "${imp}" (Application depends only on Domain).`);
      }
    } else if (r.startsWith('src/infrastructure/')) {
      if (
        imp.startsWith('@application/') ||
        imp.startsWith('@composition/') ||
        imp.startsWith('@presentation/') ||
        imp.includes('/application/') ||
        imp.includes('/composition/') ||
        imp.includes('/presentation/')
      ) {
        errors.push(`[BOUNDARY] ${r} cannot import "${imp}" (Infrastructure cannot depend on outer layers).`);
      }
    } else if (r.startsWith('src/presentation/http/controllers/')) {
      if (
        imp.startsWith('drizzle-orm') ||
        imp.startsWith('@libsql') ||
        imp === 'nodemailer' ||
        imp.includes('/infrastructure/database/')
      ) {
        errors.push(`[BOUNDARY] ${r} cannot import "${imp}" (Controllers delegate to UseCases).`);
      }
    } else if (isClientComponent && r.startsWith('src/presentation/')) {
      if (
        imp.startsWith('@infrastructure/') ||
        imp.startsWith('@composition/') ||
        imp.includes('/infrastructure/') ||
        imp.includes('/composition/') ||
        imp.includes('/presentation/http/')
      ) {
        errors.push(`[BOUNDARY] Client component ${r} cannot import server module "${imp}".`);
      }
    }
  }
}

const files = walkFiles(SRC_DIR);
for (const file of files) {
  checkNamingRules(file);
  checkBoundaryRules(file);
}

if (errors.length > 0) {
  console.error(`Architecture & naming check failed (${errors.length} violation(s)):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`arch:check passed (${files.length} files scanned in src/).`);
