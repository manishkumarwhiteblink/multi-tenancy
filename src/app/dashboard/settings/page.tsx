'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const [customDomain, setCustomDomain] = useState('');
  const [currentDomain, setCurrentDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setCurrentDomain(data.user.tenant.customDomain || '');
        setCustomDomain(data.user.tenant.customDomain || '');
      }
    } catch (err) {
      console.error('Failed to fetch user data');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/tenant/domain', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customDomain: customDomain || null }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to update domain');
        return;
      }

      setMessage('Domain updated successfully! Please update your DNS records.');
      setCurrentDomain(customDomain);
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <a href="/dashboard" className="text-blue-600 hover:text-blue-700">
              ← Back to Dashboard
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Organization Settings</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Custom Domain</h2>
          
          {message && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Custom Domain (optional)
              </label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="app.yourdomain.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-2 text-sm text-gray-500">
                Enter your custom domain without http:// or https://
              </p>
            </div>

            {currentDomain && (
              <div className="bg-blue-50 border border-blue-200 p-4 rounded">
                <p className="text-sm font-medium text-blue-900 mb-2">
                  Current Custom Domain: {currentDomain}
                </p>
                <p className="text-sm text-blue-700">
                  Make sure your DNS has a CNAME record pointing to your subdomain or an A record pointing to your server IP.
                </p>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
              <h3 className="text-sm font-medium text-yellow-900 mb-2">DNS Configuration Required</h3>
              <p className="text-sm text-yellow-700 mb-2">
                After setting your custom domain, you need to configure your DNS:
              </p>
              <ol className="list-decimal list-inside text-sm text-yellow-700 space-y-1">
                <li>Go to your domain registrar's DNS settings</li>
                <li>Add a CNAME record pointing to your subdomain</li>
                <li>Wait for DNS propagation (can take up to 48 hours)</li>
              </ol>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : 'Save Domain'}
              </button>

              {customDomain && (
                <button
                  type="button"
                  onClick={() => setCustomDomain('')}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                >
                  Clear Domain
                </button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
