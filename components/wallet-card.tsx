'use client';

import { Card } from '@/components/ui/card';
import { Coins, Lock } from 'lucide-react';

interface WalletCardProps {
  balance: number;
  lockedBalance: number;
}

export function WalletCard({ balance, lockedBalance }: WalletCardProps) {
  const totalBalance = balance + lockedBalance;

  return (
    <div className="grid md:grid-cols-3 gap-6 mb-12">
      <Card className="relative overflow-hidden group bg-white border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 rounded-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
          <Coins className="w-24 h-24" />
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Coins className="w-4 h-4 text-orange-600" />
            </div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Available</h3>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-bold tracking-tight text-gray-900">{balance.toLocaleString()}</p>
            <p className="text-sm font-medium text-gray-400">Cat Coins</p>
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-orange-400 to-orange-600" />
      </Card>

      <Card className="relative overflow-hidden group bg-white border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 rounded-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
          <Lock className="w-24 h-24" />
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Lock className="w-4 h-4 text-gray-600" />
            </div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Locked</h3>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-bold tracking-tight text-gray-900">{lockedBalance.toLocaleString()}</p>
            <p className="text-sm font-medium text-gray-400">Pending Transfer</p>
          </div>
        </div>
        <div className="h-1 w-full bg-gray-200" />
      </Card>

      <Card className="relative overflow-hidden group bg-gray-900 text-white border-none shadow-2xl transition-all duration-300 rounded-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
          <Coins className="w-24 h-24 text-white" />
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-white/10 rounded-lg">
              <Coins className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Value</h3>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-bold tracking-tight text-white">{totalBalance.toLocaleString()}</p>
            <p className="text-sm font-medium text-gray-500">Combined Assets</p>
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-orange-500 via-orange-400 to-orange-300" />
      </Card>
    </div>
  );
}
