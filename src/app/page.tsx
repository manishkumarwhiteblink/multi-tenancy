import { getTenantFromRequest } from '@/lib/tenant';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function RootPage() {
  const tenant = await getTenantFromRequest();
  
  if (tenant) {
    redirect('/dashboard');
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
      
        <div className="text-center">
          <Link 
            href="/create-tenant"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
          >
            Create New Organization
          </Link>
        </div>

  
      </div>
    </div>
  );
}