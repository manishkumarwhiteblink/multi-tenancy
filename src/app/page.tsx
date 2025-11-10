import { getTenantFromRequest } from '@/lib/tenant';
import { redirect } from 'next/navigation';

export default async function RootPage() {
  const tenant = await getTenantFromRequest();
  
  if (tenant) {
    redirect('/dashboard');
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Multi-Tenant SaaS Platform
        </h1>
        <p className="text-gray-600 mb-8">
          Create your organization and get started with your own subdomain or custom domain.
        </p>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="border-2 border-gray-200 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-3">For Testing</h2>
            <p className="text-gray-600 mb-4">
              Use these sample tenants to test the application:
            </p>
            <ul className="space-y-2">
              <li>
                <a href="http://blink.localhost:3000" className="text-blue-600 hover:underline">
                  blink.localhost:3000
                </a>
              </li>
              <li>
                <a href="http://lambda.localhost:3000" className="text-blue-600 hover:underline">
                  lambda.localhost:3000
                </a>
              </li>
            </ul>
          </div>
          
          <div className="border-2 border-blue-200 rounded-lg p-6 bg-blue-50">
            <h2 className="text-2xl font-semibold mb-3">Setup Instructions</h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
              <li>Run database migrations: <code>npx prisma migrate dev</code></li>
              <li>Seed sample tenants: <code>npx prisma db seed</code></li>
              <li>Add to /etc/hosts: <code>127.0.0.1 blink.localhost lambda.localhost</code></li>
              <li>Start dev server: <code>npm run dev</code></li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}