'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Navigation } from '@/components/navigation';
import { WalletCard } from '@/components/wallet-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Coins, Copy, Check } from 'lucide-react';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [lockedBalance, setLockedBalance] = useState(0);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <header className="mb-12">
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-3">Portfolio Overview</h1>
          <p className="text-lg text-gray-500 font-medium tracking-tight">Welcome back. Manage your digital assets and transfers with confidence.</p>
        </header>

        <WalletCard balance={user.catBalance || 0} lockedBalance={lockedBalance} />

        <div className="mb-10">
          <Tabs defaultValue="wallet" className="w-full">
            <TabsList className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 mb-8 inline-flex">
              <TabsTrigger
                value="wallet"
                className="px-8 py-3 rounded-xl data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all"
              >
                Snapshot
              </TabsTrigger>
              <TabsTrigger
                value="send"
                className="px-8 py-3 rounded-xl data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all"
              >
                Transfer
              </TabsTrigger>
              <TabsTrigger
                value="transactions"
                className="px-8 py-3 rounded-xl data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all"
              >
                Activity
              </TabsTrigger>
              {user.isAdmin && (
                <TabsTrigger
                  value="admin"
                  className="px-8 py-3 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all"
                >
                  Admin
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="wallet" className="mt-0 focus-visible:outline-none">
              <div className="grid lg:grid-cols-2 gap-8">
                <Card className="p-8 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-none rounded-3xl">
                  <header className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Account Details</h2>
                    <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                      <AlertCircle className="w-5 h-5 text-gray-400" />
                    </div>
                  </header>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100 flex-wrap gap-2">
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Account Type</span>
                      <span className="font-bold px-4 py-1.5 bg-gray-900 text-white rounded-full text-xs shadow-md">
                        {user.isAdmin ? 'SYSTEM ADMIN' : 'STANDARD USER'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100 flex-wrap gap-2">
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Identity Tag</span>
                      <CopyableId id={user.uid} />
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100 flex-wrap gap-2">
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Email Gateway</span>
                      <span className="font-bold text-gray-800">{user.email}</span>
                    </div>
                    <div className="flex justify-between items-center p-5 bg-orange-600 text-white rounded-2xl shadow-xl shadow-orange-600/20 mt-8">
                      <span className="text-sm font-semibold uppercase tracking-widest text-orange-200">Current Balance</span>
                      <div className="flex flex-col items-end">
                        <span className="text-3xl font-black">{(user.catBalance || 0).toLocaleString()}</span>
                        <span className="text-xs font-semibold text-orange-200 uppercase tracking-tighter">Cat Coins</span>
                      </div>
                    </div>
                  </div>
                </Card>

                <div className="space-y-8">
                  <Card className="p-8 bg-gray-900 text-white border-none rounded-3xl overflow-hidden relative group">
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div>
                        <h3 className="text-xl font-bold mb-3">Quick Transfer</h3>
                        <p className="text-gray-400 text-sm font-medium mb-8 leading-relaxed">Instantly convert and send your Cat Coins to any Dog Coin wallet across our secure network.</p>
                      </div>
                      <Button
                        size="lg"
                        className="bg-white text-gray-900 hover:bg-gray-100 font-bold rounded-2xl h-14 w-fit px-8 transition-transform hover:scale-105 active:scale-95"
                        onClick={() => router.push('/send')}
                      >
                        Launch Payment Terminal
                      </Button>
                    </div>
                    <Coins className="absolute -bottom-10 -right-10 w-48 h-48 opacity-[0.05] group-hover:scale-110 transition-transform duration-500" />
                  </Card>

                  <Card className="p-8 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-none rounded-3xl overflow-hidden relative group">
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3 text-shadow-sm">Activity Logs</h3>
                        <p className="text-gray-500 text-sm font-medium mb-8 leading-relaxed">Review your complete transaction history and audit trail in real-time.</p>
                      </div>
                      <Button
                        variant="outline"
                        size="lg"
                        className="border-gray-200 text-gray-900 hover:bg-gray-50 font-bold rounded-2xl h-14 w-fit px-8 transition-all hover:border-gray-900"
                        onClick={() => router.push('/transactions')}
                      >
                        Open Ledger
                      </Button>
                    </div>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="send" className="mt-0">
              <Card className="p-8 bg-white shadow-2xl border-none rounded-3xl max-w-2xl mx-auto">
                <header className="mb-10 text-center">
                  <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Coins className="w-8 h-8 text-orange-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Initialize Payment</h2>
                  <p className="text-gray-500 font-medium">Securely transfer Cat Coins to Dog Coin users.</p>
                </header>
                <div className="flex justify-center">
                  <Button
                    size="lg"
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl h-16 px-12 text-lg shadow-xl shadow-orange-600/20"
                    onClick={() => router.push('/send')}
                  >
                    Open Secure Terminal
                  </Button>
                </div>
              </Card>
            </TabsContent>

            {/* Other tabs follow the same professional pattern */}
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function CopyableId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!id) return;
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs font-bold text-gray-600 bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm">
        {id}
      </span>
      <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8 hover:bg-gray-200">
        {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} className="text-gray-500" />}
      </Button>
    </div>
  );
}
