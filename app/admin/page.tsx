'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Navigation } from '@/components/navigation';
import { AdminUsers } from '@/components/admin-users';
import { AdminTransfers } from '@/components/admin-transfers';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle } from 'lucide-react';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (!user.isAdmin) {
        router.push('/dashboard');
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return null;
  }

  if (!user || !user.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-16">
        <header className="mb-12">
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-3">Central Command</h1>
          <p className="text-lg text-gray-500 font-medium tracking-tight">System administration and asset oversight terminal.</p>
        </header>

        <Alert className="mb-12 bg-gray-900 border-none text-white p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-2xl">
              <AlertCircle className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500 mb-1">Administrative Access Enabled</p>
              <AlertDescription className="text-gray-400 font-medium">
                You are currently in the secure management zone. Exercise caution when modifying global liquidity and user account balances.
              </AlertDescription>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/5 blur-[100px] rounded-full -mr-32 -mt-32" />
        </Alert>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 mb-12 inline-flex">
            <TabsTrigger
              value="users"
              className="px-10 py-4 rounded-xl data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-sm"
            >
              Directory
            </TabsTrigger>
            <TabsTrigger
              value="transfers"
              className="px-10 py-4 rounded-xl data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-sm"
            >
              Ledger
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-0 outline-none">
            <div className="space-y-10">
              <header className="max-w-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">User Management</h3>
                <p className="text-gray-500 font-medium leading-relaxed">
                  Oversee the entire user base. Adjust balances, manage access levels, and audit account parameters globally.
                </p>
              </header>
              <div className="bg-white p-2 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
                <AdminUsers />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="transfers" className="mt-0 outline-none">
            <div className="space-y-10">
              <header className="max-w-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Global Ledger</h3>
                <p className="text-gray-500 font-medium leading-relaxed">
                  Monitor all cross-chain activity. Analyze conversion rates and manually intervene in pendencies or rejected requests.
                </p>
              </header>
              <div className="bg-white p-2 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
                <AdminTransfers />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
