'use client';

import React from "react"

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, AlertCircle, Coins, CheckCircle2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { catToDogByUid } from '@/lib/coinBridge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const CONVERSION_RATE = 5; // 5 Cat Coins = 1 Dog Coin

interface TransferFormProps {
  onTransferComplete?: () => void;
}

export function TransferForm({ onTransferComplete }: TransferFormProps) {
  const { user } = useAuth();
  const [dogCoinUserId, setDogCoinUserId] = useState('');
  const [catAmount, setCatAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transferStatus, setTransferStatus] = useState<'pending' | 'successful' | 'failed' | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [lastTxInfo, setLastTxInfo] = useState<any>(null);

  const dogAmount = catAmount ? Math.floor(Number(catAmount) / CONVERSION_RATE) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    setTransferStatus(null);

    try {
      const amount = Number(catAmount);

      // Validation
      if (!dogCoinUserId.trim()) {
        setError('Please enter Dog Coin User ID');
        setLoading(false);
        return;
      }

      if (!amount || amount <= 0) {
        setError('Please enter a valid amount');
        setLoading(false);
        return;
      }

      if (amount > (user?.catBalance || 0)) {
        setError('Insufficient balance');
        setLoading(false);
        return;
      }

      if (amount % CONVERSION_RATE !== 0) {
        setError(`Amount must be a multiple of ${CONVERSION_RATE} Cat Coins`);
        setLoading(false);
        return;
      }

      // Create transaction record first
      const transactionRef = await addDoc(collection(db, 'cat_transactions'), {
        fromCatUid: user?.uid,
        toDogUid: dogCoinUserId,
        catAmount: amount,
        dogAmount,
        status: 'pending',
        timestamp: Timestamp.now(),
      });

      // Call catToDogByUid bridge function
      const result = await catToDogByUid(user?.uid || '', dogCoinUserId, amount);

      if (result.status === 'success' || result.success === true) {
        // Deduct from user's balance
        const userRef = doc(db, 'users', user?.uid || '');
        await updateDoc(userRef, {
          catBalance: (user?.catBalance || 0) - amount,
        });

        // Update transaction status
        const finalTx = result.txnId || result.txId || null;

        const rawUpdateData = {
          status: 'completed',
          dogTxId: finalTx,
          senderName: result.senderName || user?.name || "Unknown User",
          receiverName: result.receiverName || "Unknown User",
          direction: "Cat -> Dog"
        };

        const updateData = Object.fromEntries(
          Object.entries(rawUpdateData).filter(([_, v]) => v != null)
        );

        await updateDoc(transactionRef, updateData);

        setTransferStatus('successful');
        setSuccess(`Transfer completed! ${amount} Cat Coins sent to ${dogCoinUserId}`);
        setLastTxInfo({
          catAmount: amount,
          dogAmount,
          recipient: result.receiverName || dogCoinUserId,
          txId: finalTx || transactionRef.id
        });
        setShowSuccessDialog(true);
        setCatAmount('');
        setDogCoinUserId('');
        onTransferComplete?.();
      } else {
        // Mark as failed
        await updateDoc(transactionRef, {
          status: 'failed',
          error: result.error || 'Unknown error',
        });

        setTransferStatus('failed');
        setError(result.error || 'Transfer failed. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Transfer failed');
      setTransferStatus('failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-8 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-100 rounded-4xl overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/5 blur-3xl rounded-full -mr-16 -mt-16" />

      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-orange-600 rounded-xl shadow-lg shadow-orange-600/20">
            <Coins className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Transfer Asset</h2>
        </div>
        <p className="text-gray-500 font-medium text-sm">Convert Cat Coins to Dog Coins securely.</p>
      </header>

      {error && (
        <Alert variant="destructive" className="mb-6 bg-red-50 border-red-100 text-red-600 rounded-2xl animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="font-semibold">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="mb-6 bg-green-50 border-green-100 text-green-600 rounded-2xl animate-in fade-in slide-in-from-top-2">
          <AlertDescription className="font-semibold">{success}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Recipient ID (Dog Coin)</label>
          <Input
            type="text"
            value={dogCoinUserId}
            onChange={(e) => setDogCoinUserId(e.target.value)}
            placeholder="e.g. DOG-USER-123"
            className="h-14 bg-gray-50 border-gray-100 rounded-2xl focus:bg-white focus:ring-orange-600/20 transition-all font-medium"
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center ml-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Amount to Send</label>
            <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full uppercase tracking-tighter">
              Multiple of {CONVERSION_RATE}
            </span>
          </div>
          <div className="relative">
            <Input
              type="number"
              value={catAmount}
              onChange={(e) => setCatAmount(e.target.value)}
              placeholder="0.00"
              className="h-14 bg-gray-50 border-gray-100 rounded-2xl focus:bg-white focus:ring-orange-600/20 transition-all font-bold text-lg pl-12"
              disabled={loading}
              step={CONVERSION_RATE}
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">CC</div>
          </div>
          <div className="flex justify-between items-center px-1 text-[11px] font-bold">
            <span className="text-gray-400">AVAILABLE BALANCE</span>
            <span className="text-gray-900">{(user?.catBalance || 0).toLocaleString()} <span className="text-gray-400">CC</span></span>
          </div>
        </div>

        {catAmount && Number(catAmount) > 0 && (
          <div className="bg-gray-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Global Conversion</span>
                <div className="px-2 py-0.5 bg-orange-600 rounded-full text-[10px] font-black tracking-widest">ESTIMATED</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-2xl font-black">{Number(catAmount).toLocaleString()}</span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Cat Coins</span>
                </div>
                <div className="bg-white/10 p-2 rounded-full">
                  <ArrowRight className="w-5 h-5 text-orange-500" />
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-2xl font-black text-orange-500">{dogAmount}</span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Dog Coins</span>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-orange-600/10 blur-2xl rounded-full" />
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-16 bg-gray-900 hover:bg-black text-white font-black text-lg rounded-2xl shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          disabled={loading || !dogCoinUserId || !catAmount || Number(catAmount) <= 0}
        >
          {loading ? (
            <span className="flex items-center gap-3">
              <div className="w-5 h-5 border-3 border-white/20 border-t-white rounded-full animate-spin" />
              AUTHENTICATING...
            </span>
          ) : 'EXECUTE TRANSFER'}
        </Button>
      </form>

      {transferStatus === 'pending' && (
        <div className="mt-8 p-5 bg-orange-50 border border-orange-100 rounded-2xl relative overflow-hidden group">
          <div className="flex gap-4 relative z-10">
            <div className="w-1 h-12 bg-orange-600 rounded-full" />
            <div className="flex-1">
              <p className="text-xs font-black text-orange-900 uppercase tracking-widest mb-1">Queueing Transaction</p>
              <p className="text-xs font-medium text-orange-800 leading-relaxed">
                Your assets are being locked in the smart bridge. The conversion will complete once the network validates the payload.
              </p>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-10 animate-pulse">
            <div className="w-12 h-12 border-4 border-orange-600 rounded-full border-t-transparent animate-spin" />
          </div>
        </div>
      )}

      <footer className="mt-8 text-center">
        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Secure Peer-to-Peer Protocol v2.4.0</p>
      </footer>

      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md bg-white rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-green-500 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-3xl rounded-full -mr-16 -mt-16" />
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <DialogTitle className="text-2xl font-black text-white tracking-tight mb-2">Transfer Successful!</DialogTitle>
            <DialogDescription className="text-green-50 font-medium">
              Your assets have been securely bridged to the Dog Coin network.
            </DialogDescription>
          </div>

          {lastTxInfo && (
            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black tracking-widest text-gray-400 mb-1 uppercase">Bridged Asset</span>
                  <span className="text-xl font-black text-gray-900">{lastTxInfo.catAmount.toLocaleString()} <span className="text-sm font-bold text-gray-400">CC</span></span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-300" />
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black tracking-widest text-gray-400 mb-1 uppercase">Received Asset</span>
                  <span className="text-xl font-black text-orange-600">{lastTxInfo.dogAmount.toLocaleString()} <span className="text-sm font-bold text-orange-400">DC</span></span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recipient</span>
                  <span className="text-sm font-black text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">{lastTxInfo.recipient}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Transaction ID</span>
                  <span className="text-xs font-mono font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded-md">{lastTxInfo.txId.slice(0, 16)}...</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</span>
                  <span className="text-[10px] font-black text-green-700 bg-green-100 px-3 py-1 rounded-full uppercase tracking-widest">COMPLETED</span>
                </div>
              </div>

              <DialogFooter className="sm:justify-center pt-2">
                <Button
                  type="button"
                  onClick={() => setShowSuccessDialog(false)}
                  className="w-full h-14 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-sm tracking-wide transition-all"
                >
                  DONE
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
