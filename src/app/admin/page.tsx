'use client';

import { useState, useEffect } from 'react';
import { BuybackModel } from '@/types';
import Link from 'next/link';

export default function AdminDashboard() {
  const [models, setModels] = useState<BuybackModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updates, setUpdates] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        setModels(data);
        setLoading(false);
      });
  }, []);

  const handlePriceChange = (id: string, price: string) => {
    setUpdates({ ...updates, [id]: parseInt(price) || 0 });
  };

  const saveUpdate = async (id: string) => {
    const newPrice = updates[id];
    if (newPrice === undefined) return;

    try {
      const res = await fetch('/api/models', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, base_price: newPrice }),
      });
      if (res.ok) {
        setModels(models.map(m => m.id === id ? { ...m, base_price: newPrice } : m));
        const newUpdates = { ...updates };
        delete newUpdates[id];
        setUpdates(newUpdates);
        alert('Price updated!');
      }
    } catch (error) {
      console.error('Failed to update price:', error);
    }
  };

  const filteredModels = models.filter(m => 
    `${m.brand} ${m.model}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 p-4 md:p-8">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold">Weekly Price Update</h1>
          <p className="text-gray-500 text-sm">Update base buyback prices for models</p>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="bg-white border border-gray-200 px-4 py-2 rounded-xl font-semibold text-sm">Back to App</Link>
          <button className="bg-green-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-green-100">SAVE ALL</button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-6 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Search Model</label>
            <input 
              type="text" 
              placeholder="e.g. iPhone 15" 
              className="w-full bg-gray-50 rounded-lg p-2 text-sm outline-none border border-transparent focus:border-green-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Price Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading models...</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase">Model</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase">Current Base</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase">New Price (₹)</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredModels.map(model => (
                  <tr key={model.id}>
                    <td className="p-4">
                      <p className="font-bold text-sm">{model.brand} {model.model}</p>
                      <p className="text-[10px] text-gray-400">{model.storage} • {model.color}</p>
                    </td>
                    <td className="p-4 text-sm font-medium">₹ {model.base_price.toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      <input 
                        type="number" 
                        value={updates[model.id] !== undefined ? updates[model.id] : model.base_price} 
                        onChange={(e) => handlePriceChange(model.id, e.target.value)}
                        className={`w-32 bg-gray-50 border rounded-lg p-2 text-sm font-bold outline-none focus:ring-1 focus:ring-green-500 ${updates[model.id] !== undefined ? 'border-green-500 text-green-600' : 'border-gray-100'}`}
                      />
                    </td>
                    <td className="p-4 text-center">
                      {updates[model.id] !== undefined ? (
                        <button 
                          onClick={() => saveUpdate(model.id)}
                          className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full hover:bg-green-100"
                        >
                          SAVE
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-gray-300">--</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
