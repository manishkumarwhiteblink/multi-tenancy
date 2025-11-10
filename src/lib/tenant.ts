import { headers } from 'next/headers';
import { prisma } from '@/lib/db';

export async function getTenantFromRequest() {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
  
  // Extract subdomain or custom domain
  if (host === rootDomain) {
    return null; // Root domain - show landing page
  }
  
  // Check if it's a subdomain
  if (host.endsWith(`.${rootDomain}`)) {
    const subdomain = host.replace(`.${rootDomain}`, '');
    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
      include: { settings: true },
    });
    return tenant;
  }
  
  // Check if it's a custom domain
  const tenant = await prisma.tenant.findUnique({
    where: { customDomain: host },
    include: { settings: true },
  });
  
  return tenant;
}

export function getSubdomain(host: string, rootDomain: string): string | null {
  if (host === rootDomain) return null;
  if (host.endsWith(`.${rootDomain}`)) {
    return host.replace(`.${rootDomain}`, '');
  }
  return null;
}