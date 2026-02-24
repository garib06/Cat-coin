'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  catBalance: number;
  isAdmin: boolean;
  frozen?: boolean;
}

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [coinsToAdd, setCoinsToAdd] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
      const q = query(collection(db, 'users'));
      const snapshot = await getDocs(q);
      const usersData: User[] = [];
      snapshot.forEach((doc) => {
        usersData.push({
          id: doc.id,
          ...doc.data(),
        } as User);
      });
      setUsers(usersData);
      setLoading(false);
    };

    loadUsers();
  }, []);

  const handleAddCoins = async () => {
    if (!selectedUser || !coinsToAdd) return;

    const amount = Number(coinsToAdd);
    const user = users.find((u) => u.id === selectedUser);
    if (!user) return;

    try {
      await updateDoc(doc(db, 'users', selectedUser), {
        catBalance: user.catBalance + amount,
      });

      // Record the transaction
      await addDoc(collection(db, 'cat_transactions'), {
        fromCatUid: 'SYSTEM',
        toCatUid: selectedUser,
        toDogUid: 'N/A', // Internal credit
        catAmount: amount,
        dogAmount: 0,
        status: 'completed',
        timestamp: Timestamp.now(),
        type: 'credit'
      });

      setUsers(
        users.map((u) =>
          u.id === selectedUser ? { ...u, catBalance: u.catBalance + amount } : u
        )
      );
      setCoinsToAdd('');
      setSelectedUser(null);
    } catch (error) {
      console.error('Error adding coins:', error);
    }
  };

  const handleToggleFreeze = async (userId: string, frozen: boolean) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        frozen: !frozen,
      });

      setUsers(
        users.map((u) =>
          u.id === userId ? { ...u, frozen: !frozen } : u
        )
      );
    } catch (error) {
      console.error('Error toggling freeze:', error);
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading users...</div>;
  }

  return (
    <div className="space-y-12">
      <Card className="p-8 bg-gray-50 border-none rounded-4xl shadow-inner relative overflow-hidden">
        <header className="mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Liquidity Injection</h3>
          <p className="text-sm text-gray-500 font-medium">Provision manual assets to specific user wallets.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-6 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Target Account</label>
            <select
              value={selectedUser || ''}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full h-14 px-4 bg-white border border-gray-100 rounded-2xl font-bold text-gray-800 focus:ring-2 focus:ring-orange-600/10 focus:border-orange-600 transition-all appearance-none cursor-pointer"
            >
              <option value="">Select identity...</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Injection Volume</label>
            <div className="flex gap-3">
              <Input
                type="number"
                value={coinsToAdd}
                onChange={(e) => setCoinsToAdd(e.target.value)}
                placeholder="0.00 CC"
                className="h-14 bg-white border-gray-100 rounded-2xl font-black text-lg focus:ring-2 focus:ring-orange-600/10 transition-all"
                disabled={!selectedUser}
              />
              <Button
                onClick={handleAddCoins}
                className="h-14 px-8 bg-gray-900 hover:bg-black text-white font-black rounded-2xl shadow-xl transition-all disabled:opacity-50"
                disabled={!selectedUser || !coinsToAdd}
              >
                EXECUTE
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-orange-600/5 blur-3xl rounded-full" />
      </Card>

      <div className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-xl overflow-x-auto">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow className="border-b border-gray-100 hover:bg-transparent">
              <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Identity</TableHead>
              <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Gateway</TableHead>
              <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Total Holdings</TableHead>
              <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Privileges</TableHead>
              <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group">
                <TableCell className="py-6 px-8">
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-900">{user.name}</span>
                    <span className="text-[10px] font-mono text-gray-400 uppercase">{user.id.slice(0, 12)}</span>
                  </div>
                </TableCell>
                <TableCell className="py-6 px-8">
                  <span className="text-sm font-medium text-gray-600">{user.email}</span>
                </TableCell>
                <TableCell className="py-6 px-8">
                  <div className="flex flex-col">
                    <span className="font-black text-orange-600 text-lg">{user.catBalance.toLocaleString()}</span>
                    <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">LIQUID CC</span>
                  </div>
                </TableCell>
                <TableCell className="py-6 px-8">
                  <div className="flex gap-2">
                    {user.isAdmin ? (
                      <Badge className="bg-gray-900 text-white border-none text-[8px] font-black tracking-[0.2em] px-3 py-1 uppercase shadow-md">ROOT ADMIN</Badge>
                    ) : (
                      <Badge variant="outline" className="border-gray-200 text-gray-400 text-[8px] font-black tracking-[0.2em] px-3 py-1 uppercase">STANDARD</Badge>
                    )}
                    {user.frozen && (
                      <Badge className="bg-red-600 text-white border-none text-[8px] font-black tracking-widest px-3 py-1 uppercase animate-pulse">LOCKED</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="py-6 px-8 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    className={`font-black text-[10px] tracking-widest uppercase rounded-xl px-4 h-10 transition-all ${user.frozen
                      ? 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700'
                      : 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white'
                      }`}
                    onClick={() => handleToggleFreeze(user.id, user.frozen || false)}
                  >
                    {user.frozen ? 'RESTORE ACCESS' : 'REVOKE ACCESS'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
