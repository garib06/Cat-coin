'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Navigation } from '@/components/navigation';
import { TransactionsList } from '@/components/transactions-list';

export default function TransactionsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-5xl mx-auto px-4 py-16">
        <header className="mb-12">
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-3">Transaction History</h1>
          <p className="text-lg text-gray-500 font-medium tracking-tight">A detailed record of all your Cat Coin movements and conversion status.</p>
        </header>

        <section className="bg-white p-2 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
          <TransactionsList />
        </section>
      </div>
    </div>
  );
}
