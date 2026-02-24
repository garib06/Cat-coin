"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { TransferForm } from "@/components/transfer-form";
import { Card } from "@/components/ui/card";
import { catToDogByUid } from "@/lib/coinBridge";

export default function SendPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-2">Send Cat Coins</h1>
        <p className="text-gray-600 mb-8">
          Transfer your Cat Coins to Dog Coin users
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <TransferForm />

          <div className="space-y-6">
            <Card className="p-6 bg-blue-50 border-blue-200">
              <h3 className="font-semibold mb-4 text-lg">How it works</h3>
              <ol className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">1.</span>
                  <span>
                    Enter the Dog Coin user ID you want to send coins to
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">2.</span>
                  <span>
                    Specify the amount in Cat Coins (must be a multiple of 5)
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">3.</span>
                  <span>Review the conversion rate (5 Cat = 1 Dog Coin)</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">4.</span>
                  <span>
                    Submit and wait for confirmation from the middleware
                  </span>
                </li>
              </ol>
            </Card>

            <Card className="p-6 bg-orange-50 border-orange-200">
              <h3 className="font-semibold mb-4 text-lg">Conversion Rate</h3>
              <div className="text-center py-4">
                <p className="text-3xl font-bold text-orange-600">5 : 1</p>
                <p className="text-sm text-gray-600 mt-2">
                  Cat Coins : Dog Coins
                </p>
              </div>
            </Card>

            <Card className="p-6 bg-purple-50 border-purple-200">
              <h3 className="font-semibold mb-4 text-lg">Transfer Status</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 bg-yellow-500 rounded-full"></span>
                  <span>Pending - Waiting for middleware confirmation</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                  <span>Completed - Transfer successful</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 bg-red-500 rounded-full"></span>
                  <span>Failed - Transfer could not be completed</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
