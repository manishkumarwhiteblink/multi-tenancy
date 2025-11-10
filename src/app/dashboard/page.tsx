import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SignaturePad from '@/components/SignaturePad';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {user.tenant.name}
              </h1>
              <p className="text-sm text-gray-500">
                {user.tenant.customDomain || `${user.tenant.subdomain}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN}`}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">
                {user.firstName} {user.lastName}
              </span>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Logout
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">Welcome to your Dashboard</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Your Information</h3>
              <dl className="space-y-1 text-sm">
                <div>
                  <dt className="inline font-medium">Email:</dt>
                  <dd className="inline ml-2">{user.email}</dd>
                </div>
                <div>
                  <dt className="inline font-medium">Role:</dt>
                  <dd className="inline ml-2 capitalize">{user.role}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Organization</h3>
              <dl className="space-y-1 text-sm">
                <div>
                  <dt className="inline font-medium">Name:</dt>
                  <dd className="inline ml-2">{user.tenant.name}</dd>
                </div>
                <div>
                  <dt className="inline font-medium">Subdomain:</dt>
                  <dd className="inline ml-2">{user.tenant.subdomain}</dd>
                </div>
                {user.tenant.customDomain && (
                  <div>
                    <dt className="inline font-medium">Custom Domain:</dt>
                    <dd className="inline ml-2">{user.tenant.customDomain}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>

        {(user.role === 'owner' || user.role === 'admin') && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Admin Actions</h2>
            <div className="flex gap-3">
              <a
                href="/dashboard/settings"
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Organization Settings
              </a>
              <a
                href="/dashboard/members"
                className="inline-block bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                Manage Members
              </a>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mt-3">
          <h2 className="text-xl font-bold mb-4">Projects</h2>
          <p className="text-gray-600 mb-4">
            Manage your projects and tasks with complete data isolation
          </p>
          <a
            href="/dashboard/projects"
            className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            View Projects
          </a>
        </div>
      </main>
    </div>
  );
}