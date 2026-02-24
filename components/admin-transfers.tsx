'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { ArrowRight } from 'lucide-react';

interface Transfer {
  id: string;
  fromCatUid: string;
  toDogUid: string;
  catAmount: number;
  dogAmount: number;
  status: 'successful' | 'pending' | 'failed';
  timestamp: any;
}

export function AdminTransfers() {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTransfers = async () => {
      const q = query(collection(db, 'cat_transactions'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const transfersData: Transfer[] = [];
      snapshot.forEach((doc) => {
        transfersData.push({
          id: doc.id,
          ...doc.data(),
        } as Transfer);
      });
      setTransfers(transfersData);
      setLoading(false);
    };

    loadTransfers();
  }, []);

  const handleResolveTransfer = async (transferId: string, newStatus: 'successful' | 'failed') => {
    try {
      await updateDoc(doc(db, 'cat_transactions', transferId), {
        status: newStatus,
      });

      setTransfers(
        transfers.map((t) =>
          t.id === transferId ? { ...t, status: newStatus } : t
        )
      );
    } catch (error) {
      console.error('Error resolving transfer:', error);
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading transfers...</div>;
  }

  if (transfers.length === 0) {
    return <div className="text-gray-500">No transfers yet</div>;
  }

  return (
    <div className="bg-white rounded-4xl overflow-hidden border border-gray-100 shadow-xl overflow-x-auto">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow className="border-b border-gray-100 hover:bg-transparent">
            <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Source Protocol</TableHead>
            <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Target Bridge</TableHead>
            <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Asset Conversion</TableHead>
            <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Verification</TableHead>
            <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Timestamp</TableHead>
            <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Intervention</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transfers.map((transfer) => (
            <TableRow key={transfer.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group">
              <TableCell className="py-6 px-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none">ORIGIN CAT UID</span>
                  <span className="font-mono text-sm font-bold text-gray-900 leading-none">{transfer.fromCatUid.slice(0, 12).toUpperCase()}</span>
                </div>
              </TableCell>
              <TableCell className="py-6 px-8">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none">DESTINATION DOG UID</span>
                  <span className="font-mono text-sm font-bold text-gray-600 leading-none">{transfer.toDogUid || 'UNSPECIFIED'}</span>
                </div>
              </TableCell>
              <TableCell className="py-6 px-8">
                <div className="flex items-center gap-4 bg-gray-50/80 px-4 py-2 rounded-2xl border border-gray-100 w-fit group-hover:bg-white transition-colors duration-300">
                  <div className="flex flex-col items-end min-w-[40px]">
                    <span className="text-sm font-black text-gray-900 leading-none">{transfer.catAmount.toLocaleString()}</span>
                    <span className="text-[8px] font-bold text-gray-400 leading-none">CAT</span>
                  </div>
                  <ArrowRight className="w-3 h-3 text-orange-400 group-hover:translate-x-1 transition-transform" />
                  <div className="flex flex-col min-w-[40px]">
                    <span className="text-sm font-black text-orange-600 leading-none">{transfer.dogAmount.toLocaleString()}</span>
                    <span className="text-[8px] font-bold text-orange-400 leading-none">DOG</span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="py-6 px-8">
                <Badge
                  className={`text-[9px] font-black tracking-widest border-none shadow-none px-3 py-1 flex items-center w-fit h-6 uppercase ${transfer.status === 'successful' ? 'bg-green-600 text-white' :
                    transfer.status === 'pending' ? 'bg-orange-500 text-white animate-pulse' :
                      'bg-red-600 text-white'
                    }`}
                >
                  {transfer.status}
                </Badge>
              </TableCell>
              <TableCell className="py-6 px-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-800 leading-none mb-1">
                    {transfer.timestamp ? format(transfer.timestamp.toDate(), 'MMM d, yyyy') : 'PENDING'}
                  </span>
                  <span className="text-[9px] font-medium text-gray-400 leading-none uppercase tracking-tighter">
                    {transfer.timestamp ? format(transfer.timestamp.toDate(), 'HH:mm:ss') : 'N/A'}
                  </span>
                </div>
              </TableCell>
              <TableCell className="py-6 px-8 text-right">
                {transfer.status === 'pending' ? (
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      className="bg-gray-900 hover:bg-black text-white font-black text-[9px] tracking-widest uppercase rounded-xl h-10 px-4 transition-all hover:scale-105 active:scale-95"
                      onClick={() => handleResolveTransfer(transfer.id, 'successful')}
                    >
                      VALIDATE
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="bg-red-50 text-red-500 hover:bg-red-600 hover:text-white font-black text-[9px] tracking-widest uppercase rounded-xl h-10 px-4 transition-all"
                      onClick={() => handleResolveTransfer(transfer.id, 'failed')}
                    >
                      REJECT
                    </Button>
                  </div>
                ) : (
                  <div className="flex justify-end items-center gap-2 text-gray-300">
                    <span className="text-[10px] font-black tracking-widest uppercase">AUDITED</span>
                    <div className="w-4 h-px bg-gray-200" />
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
