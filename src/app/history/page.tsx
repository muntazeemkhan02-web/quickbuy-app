'use client';

import { useState, useEffect } from 'react';
import { BuybackDeal } from '@/types';
import Link from 'next/link';

export default function HistoryPage() {
  const [deals, setDeals] = useState<BuybackDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/deals')
      .then(res => res.json())
      .then(data => {
        setDeals(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching deals:', err);
        setLoading(false);
      });
  }, []);

  const filteredDeals = deals.filter(deal => 
    deal.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    deal.customer_phone.includes(searchTerm) ||
    deal.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b pt-3 pb-2 sticky top-0 z-40">
        <div className="px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-green-500 rounded flex items-center justify-center text-white font-bold text-sm">QB</div>
            <h1 className="text-lg font-bold text-green-600">QuickBuy</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-400 uppercase">Deals: {deals.length}</span>
          </div>
        </div>
        {/* Search Bar */}
        <div className="px-4 py-2">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search by name, phone or model..." 
              className="w-full bg-gray-100 border-none rounded-xl p-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-green-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-24">
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-lg font-bold text-gray-700">Saved Deals / इतिहास</h2>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400 animate-pulse">Loading history...</div>
        ) : (
          <div className="space-y-3">
            {filteredDeals.length === 0 ? (
              <div className="text-center py-12 text-gray-400 italic bg-white rounded-2xl border border-dashed border-gray-200">
                No deals found / कोई डील नहीं मिली
              </div>
            ) : (
              filteredDeals.map((deal) => (
                <div key={deal.created_at} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex justify-between items-center active:scale-[0.98] transition">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-xl">
                      {deal.model.includes('iPhone') ? '🍎' : '📱'}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm leading-tight">{deal.model}</h3>
                      <p className="text-[10px] text-gray-500 mt-0.5">{deal.customer_name} • {deal.customer_phone}</p>
                      <p className="text-[9px] text-gray-400 mt-0.5">
                        {new Date(deal.created_at).toLocaleString('en-IN', { 
                          day: 'numeric', 
                          month: 'short', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">₹ {deal.offer_price.toLocaleString('en-IN')}</p>
                    <span className="text-[9px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded uppercase">
                      {deal.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3 max-w-md mx-auto z-40">
        <Link href="/" className="flex flex-col items-center text-gray-400">
          <span className="text-xl">💰</span>
          <span className="text-[10px] font-medium">Valuation</span>
        </Link>
        <button className="flex flex-col items-center text-green-600">
          <span className="text-xl">📋</span>
          <span className="text-[10px] font-medium">History</span>
        </button>
        <Link href="/admin" className="flex flex-col items-center text-gray-400">
          <span className="text-xl">⚙️</span>
          <span className="text-[10px] font-medium">Admin</span>
        </Link>
      </nav>
    </div>
  );
}
