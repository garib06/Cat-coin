'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ArrowRight, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';

interface Transaction {
  id: string;
  fromCatUid: string;
  toCatUid?: string;
  toDogUid: string;
  catAmount: number;
  dogAmount: number;
  status: 'successful' | 'pending' | 'failed' | 'completed';
  timestamp: any;
  type?: 'credit' | 'transfer';
  senderName?: string;
  receiverName?: string;
  direction?: string;
  originalSenderUid?: string;
}

export function TransactionsList() {
  const { user } = useAuth();
  const [sentTransactions, setSentTransactions] = useState<Transaction[]>([]);
  const [receivedTransactions, setReceivedTransactions] = useState<Transaction[]>([]);
  const [loadingSent, setLoadingSent] = useState(true);
  const [loadingReceived, setLoadingReceived] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    // Listener for SENT transactions
    const qSent = query(
      collection(db, 'cat_transactions'),
      where('fromCatUid', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribeSent = onSnapshot(qSent, (snapshot) => {
      const txs: Transaction[] = [];
      snapshot.forEach((doc) => {
        txs.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      setSentTransactions(txs);
      setLoadingSent(false);
    }, (error) => {
      console.error("Error fetching sent transactions:", error);
      setLoadingSent(false);
    });

    // Listener for RECEIVED transactions (requires Firebase Rules update)
    const qReceived = query(
      collection(db, 'cat_transactions'),
      where('toCatUid', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribeReceived = onSnapshot(qReceived, (snapshot) => {
      const txs: Transaction[] = [];
      snapshot.forEach((doc) => {
        txs.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      setReceivedTransactions(txs);
      setLoadingReceived(false);
    }, (error) => {
      // Permission errors here mean the Firestore rules don't yet allow toCatUid querying
      console.warn("Could not fetch received transactions. Please update Firestore security rules.");
      setReceivedTransactions([]);
      setLoadingReceived(false);
    });

    return () => {
      unsubscribeSent();
      unsubscribeReceived();
    };
  }, [user?.uid]);

  const transactions = [...sentTransactions, ...receivedTransactions].sort((a, b) => {
    const timeA = a.timestamp?.toMillis() || 0;
    const timeB = b.timestamp?.toMillis() || 0;
    return timeB - timeA;
  });

  const loading = loadingSent || loadingReceived;

  if (loading) {
    return <div className="text-gray-500">Loading transactions...</div>;
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-500">No transactions yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 lg:p-8">
      {transactions.map((tx) => {
        const isReceived = tx.toCatUid === user?.uid;

        return (
          <Card key={tx.id} className="group relative overflow-hidden bg-white hover:bg-gray-50/50 border border-gray-100 hover:border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl">
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl border ${tx.status === 'successful' || tx.status === 'completed' ? (isReceived ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-green-50 border-green-100 text-green-600') :
                    tx.status === 'pending' ? 'bg-orange-50 border-orange-100 text-orange-600' :
                      'bg-red-50 border-red-100 text-red-600'
                    }`}>
                    {isReceived ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-gray-400 uppercase tracking-widest leading-none">
                        {isReceived ? 'Receipt ID' : 'Transmission ID'}
                      </span>
                      <span className="text-sm font-bold text-gray-900 leading-none">{tx.id.slice(0, 12).toUpperCase()}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge className={`text-[10px] font-black tracking-widest border-none shadow-none px-2 h-5 flex items-center w-fit ${tx.status === 'successful' || tx.status === 'completed' ? 'bg-green-600 text-white' :
                        tx.status === 'pending' ? 'bg-orange-500 text-white animate-pulse' :
                          'bg-red-600 text-white'
                        }`}>
                        {(tx.status === 'completed' ? 'SUCCESSFUL' : tx.status).toUpperCase()}
                      </Badge>
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-tighter">
                        {isReceived ? 'Incoming' : 'Outgoing'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-gray-500 ml-1">
                  <span className={`w-2 h-2 rounded-full ${isReceived ? 'bg-blue-300' : 'bg-green-300'}`} />
                  <span>{isReceived ? 'SECURED FROM:' : 'TO RECIPIENT:'}</span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                    <span className="font-bold text-gray-800">
                      {isReceived ? (tx.senderName || (tx.fromCatUid === 'SYSTEM' ? 'BRIDGE SYSTEM' : 'Unknown User')) : (tx.receiverName || 'Unknown User')}
                    </span>
                    <span className="font-mono bg-gray-100 px-2 py-0.5 rounded-md text-gray-500 text-[10px]">
                      {isReceived ? (tx.originalSenderUid || tx.fromCatUid) : tx.toDogUid}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-4 py-2 px-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex flex-col items-end">
                    <span className={`text-lg font-black leading-none ${isReceived ? 'text-blue-600' : 'text-gray-900'}`}>
                      {isReceived ? '+' : '-'}{tx.catAmount.toLocaleString()}
                    </span>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">CAT COINS</span>
                  </div>
                  {!isReceived && (
                    <>
                      <ArrowRight className="w-4 h-4 text-orange-400" />
                      <div className="flex flex-col items-end">
                        <span className="text-lg font-black text-orange-600 leading-none">{tx.dogAmount.toLocaleString()}</span>
                        <span className="text-[9px] font-bold text-orange-400 uppercase tracking-tighter">DOG COINS</span>
                      </div>
                    </>
                  )}
                </div>
                {tx.direction && (
                  <p className="text-[9px] font-bold text-gray-400 tracking-widest mr-2 uppercase bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
                    {tx.direction}
                  </p>
                )}
                {tx.timestamp && (
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-1">
                    {format(tx.timestamp.toDate(), 'MMM d, yyyy • HH:mm:ss')}
                  </p>
                )}
              </div>
            </div>
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${tx.status === 'successful' || tx.status === 'completed' ? (isReceived ? 'bg-blue-500' : 'bg-green-500') :
              tx.status === 'pending' ? 'bg-orange-500' :
                'bg-red-500'
              }`} />
          </Card>
        );
      })}
    </div>
  );
}
