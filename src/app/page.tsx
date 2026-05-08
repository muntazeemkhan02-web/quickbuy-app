'use client';

import { useState, useEffect } from 'react';
import { ConditionAnswers, BuybackModel } from '@/types';
import { calculateBuybackPrice } from '@/lib/valuation';
import Link from 'next/link';

export default function QuickBuyHome() {
  const [step, setStep] = useState(1);
  const [models, setModels] = useState<BuybackModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<BuybackModel | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [answers, setAnswers] = useState<ConditionAnswers>({
    screen: 'perfect',
    body: 'like_new',
    battery: 'above_80',
    accessories: true,
    functional_issues: false,
  });
  const [baseCalculatedPrice, setBaseCalculatedPrice] = useState(0);
  const [finalPrice, setFinalPrice] = useState(0);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        setModels(data);
        setLoading(false);
      });
  }, []);

  const filteredModels = models.filter(m => 
    `${m.brand} ${m.model}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleModelSelect = (model: BuybackModel) => {
    setSelectedModel(model);
  };

  const handleCalculate = () => {
    if (selectedModel) {
      const price = calculateBuybackPrice(selectedModel.base_price, answers);
      setBaseCalculatedPrice(price);
      setFinalPrice(price);
      setStep(3);
    }
  };

  const handlePriceAdjustment = (value: string) => {
    setFinalPrice(parseInt(value));
  };

  const saveDeal = async () => {
    if (!customerPhone) {
      alert('Please enter a phone number / कृपया फोन नंबर डालें');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName || 'Walk-in Customer',
          customer_phone: customerPhone,
          model: `${selectedModel?.brand} ${selectedModel?.model} (${selectedModel?.storage})`,
          details: { ...answers, base_quote: baseCalculatedPrice },
          offer_price: finalPrice,
        }),
      });
      if (res.ok) {
        alert('Deal saved successfully! / डील सेव हो गई!');
        resetFlow();
      }
    } catch (error) {
      console.error('Error saving deal:', error);
    } finally {
      setSaving(false);
    }
  };

  const resetFlow = () => {
    setStep(1);
    setSelectedModel(null);
    setCustomerName('');
    setCustomerPhone('');
    setAnswers({
      screen: 'perfect',
      body: 'like_new',
      battery: 'above_80',
      accessories: true,
      functional_issues: false,
    });
    setSearchTerm('');
    setBaseCalculatedPrice(0);
    setFinalPrice(0);
  };

  const progress = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Top Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-gray-100 z-50">
        <div 
          className={`h-full bg-green-500 transition-all duration-500 ${step === 3 ? 'bg-green-600' : ''}`} 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Header */}
      <header className="bg-white border-b pt-3 pb-2 sticky top-1.5 z-40">
        <div className="px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-green-500 rounded flex items-center justify-center text-white font-bold text-sm">QB</div>
            <h1 className="text-lg font-bold text-green-600">QuickBuy</h1>
          </div>
          <button 
            onClick={resetFlow}
            className="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            {step === 3 ? 'Done' : 'Reset / रीसेट'}
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-24">
        {step === 1 && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div>
              <h2 className="text-2xl font-bold">Select Model</h2>
              <p className="text-gray-500 text-sm">मॉडल चुनें - Quick search or pick below</p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search Brand or Model..." 
                  className="w-full border-gray-300 rounded-xl p-4 pl-11 bg-white border shadow-sm outline-none focus:border-green-500 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <span className="absolute left-4 top-4 text-gray-400">🔍</span>
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {searchTerm ? 'Search Results' : 'Popular Models / लोकप्रिय मॉडल'}
                </p>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y overflow-hidden max-h-[40vh] overflow-y-auto no-scrollbar">
                  {loading ? (
                    <div className="p-8 text-center text-gray-400 text-xs italic">Loading...</div>
                  ) : filteredModels.slice(0, 15).map(model => (
                    <button 
                      key={model.id}
                      onClick={() => handleModelSelect(model)}
                      className={`w-full text-left p-4 flex justify-between items-center active:bg-gray-50 transition-colors ${selectedModel?.id === model.id ? 'bg-green-50 border-l-4 border-green-500' : ''}`}
                    >
                      <div>
                        <span className="font-semibold text-sm block">{model.brand} {model.model}</span>
                        <span className="text-[10px] text-gray-400">{model.storage} • {model.color}</span>
                      </div>
                      <span className={selectedModel?.id === model.id ? 'text-green-500' : 'text-gray-300'}>
                        {selectedModel?.id === model.id ? '✓' : '→'}
                      </span>
                    </button>
                  ))}
                  {!loading && filteredModels.length === 0 && (
                    <div className="p-8 text-center text-gray-400 text-sm italic">No models found</div>
                  )}
                </div>
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3 max-w-md mx-auto z-40">
              <button 
                onClick={() => setStep(2)}
                disabled={!selectedModel}
                className="flex-1 bg-green-500 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 disabled:bg-gray-200 disabled:shadow-none transition-all"
              >
                NEXT / अगला कदम →
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3">
              <button onClick={() => setStep(1)} className="text-gray-400 p-2">←</button>
              <div>
                <h2 className="text-xl font-bold">Condition Check</h2>
                <p className="text-gray-500 text-sm">{selectedModel?.brand} {selectedModel?.model}</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Screen */}
              <div className="space-y-3">
                <label className="font-bold text-sm">Screen Condition / स्क्रीन</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'perfect', label: 'Perfect', hi: 'सही' },
                    { val: 'scratches', label: 'Scratches', hi: 'खरोंच' },
                    { val: 'cracked', label: 'Cracked', hi: 'टूटा' }
                  ].map(s => (
                    <button 
                      key={s.val}
                      onClick={() => setAnswers({...answers, screen: s.val as any})}
                      className={`border-2 rounded-xl py-3 flex flex-col items-center transition-all ${answers.screen === s.val ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-100 bg-white text-gray-500'}`}
                    >
                      <span className="text-xs font-bold">{s.label}</span>
                      <span className="text-[10px] opacity-70">{s.hi}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Body */}
              <div className="space-y-3">
                <label className="font-bold text-sm">Body Condition / बॉडी</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'like_new', label: 'Like New', hi: 'नया' },
                    { val: 'dents', label: 'Dents', hi: 'डेंट्स' },
                    { val: 'damaged', label: 'Damaged', hi: 'खराब' }
                  ].map(b => (
                    <button 
                      key={b.val}
                      onClick={() => setAnswers({...answers, body: b.val as any})}
                      className={`border-2 rounded-xl py-3 flex flex-col items-center transition-all ${answers.body === b.val ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-100 bg-white text-gray-500'}`}
                    >
                      <span className="text-xs font-bold">{b.label}</span>
                      <span className="text-[10px] opacity-70">{b.hi}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Battery */}
              <div className="space-y-3">
                <label className="font-bold text-sm">Battery Health / बैटरी</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'above_80', label: '> 80%', hi: 'बढ़िया' },
                    { val: '60_80', label: '60-80%', hi: 'ठीक' },
                    { val: 'below_60', label: '< 60%', hi: 'कम' }
                  ].map(bt => (
                    <button 
                      key={bt.val}
                      onClick={() => setAnswers({...answers, battery: bt.val as any})}
                      className={`border-2 rounded-xl py-3 flex flex-col items-center transition-all ${answers.battery === bt.val ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-100 bg-white text-gray-500'}`}
                    >
                      <span className="text-xs font-bold">{bt.label}</span>
                      <span className="text-[10px] opacity-70">{bt.hi}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                  <div>
                    <p className="font-bold text-sm">Original Accessories?</p>
                    <p className="text-[10px] text-gray-400">Box & Charger / बॉक्स, चार्जर</p>
                  </div>
                  <input 
                    type="checkbox" 
                    className="w-6 h-6 accent-green-500" 
                    checked={answers.accessories}
                    onChange={(e) => setAnswers({...answers, accessories: e.target.checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                  <div>
                    <p className="font-bold text-sm">Functional Issues?</p>
                    <p className="text-[10px] text-gray-400">Camera, Speaker, FaceID / कोई समस्या?</p>
                  </div>
                  <input 
                    type="checkbox" 
                    className="w-6 h-6 accent-red-500" 
                    checked={answers.functional_issues}
                    onChange={(e) => setAnswers({...answers, functional_issues: e.target.checked})}
                  />
                </div>
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3 max-w-md mx-auto z-40">
              <button 
                onClick={handleCalculate}
                className="flex-1 bg-green-500 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-all"
              >
                CALCULATE PRICE / कीमत →
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-6 animate-in zoom-in-95 duration-300">
            <div className="text-center mt-2 mb-4">
              <h2 className="text-xl font-bold">Valuation Result</h2>
              <p className="text-gray-500 text-xs">{selectedModel?.brand} {selectedModel?.model} • {selectedModel?.storage}</p>
            </div>

            <div className="bg-white rounded-3xl border-2 border-green-500 p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-4 py-1 rounded-bl-xl uppercase tracking-tighter">
                FINAL QUOTE
              </div>

              <div className="bg-gray-50 rounded-2xl p-6 text-center mb-6">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Buyback Price / बायबैक कीमत</p>
                <p className="text-5xl font-extrabold text-green-600">₹ {finalPrice.toLocaleString('en-IN')}</p>
                <p className="text-[10px] text-green-700 mt-2 font-medium bg-green-100 inline-block px-2 py-0.5 rounded-full">
                  Base Quote: ₹{baseCalculatedPrice.toLocaleString('en-IN')}
                </p>
              </div>

              {/* Price Adjustment Slider */}
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  <span>-10%</span>
                  <span>ADJUST PRICE / कीमत बदलें</span>
                  <span>+10%</span>
                </div>
                <input 
                  type="range" 
                  min={Math.floor(baseCalculatedPrice * 0.9)} 
                  max={Math.floor(baseCalculatedPrice * 1.1)} 
                  value={finalPrice} 
                  step="100" 
                  onChange={(e) => handlePriceAdjustment(e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                />
                <p className="text-center text-[9px] text-gray-400 italic">Adjust manually based on dealer negotiation</p>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 mb-2">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase">Customer Name</label>
                    <input 
                      type="text" 
                      placeholder="Optional" 
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-transparent text-sm font-semibold outline-none"
                    />
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-green-200">
                    <label className="block text-[10px] font-bold text-green-600 uppercase">Phone Number</label>
                    <input 
                      type="tel" 
                      placeholder="Required" 
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-transparent text-sm font-semibold outline-none"
                    />
                  </div>
                </div>

                <button 
                  onClick={() => {
                    if (!customerPhone) { alert('Enter phone number first!'); return; }
                    const text = `QuickBuy Quote for ${selectedModel?.brand} ${selectedModel?.model}:\nPrice: ₹${finalPrice}\nVisit us to sell!`;
                    window.open(`https://wa.me/91${customerPhone}?text=${encodeURIComponent(text)}`);
                  }}
                  className="w-full bg-green-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.012 2c-5.508 0-9.987 4.479-9.987 9.988 0 1.758.459 3.414 1.258 4.859l-1.334 4.87 4.985-1.309c1.401.764 2.99 1.2 4.678 1.2 5.508 0 9.988-4.479 9.988-9.988 0-5.508-4.479-9.988-9.988-9.988zm5.918 14.155c-.247.697-1.238 1.267-1.705 1.348-.468.081-1.077.147-3.15-.697-2.651-1.079-4.363-3.771-4.496-3.948-.132-.177-1.077-1.433-1.077-2.732 0-1.3.676-1.939.918-2.21.243-.27.533-.338.71-.338.178 0 .356.002.511.008.163.007.382-.062.597.458.22.531.75 1.826.815 1.959.066.133.11.288.021.464-.088.177-.133.288-.266.442-.132.155-.278.345-.398.464-.132.133-.271.278-.117.542.155.264.688 1.135 1.472 1.831.918.815 1.694 1.069 1.939 1.179.244.11.388.089.531-.066.144-.155.621-.73.785-.979.165-.248.331-.21.554-.133.223.078 1.411.664 1.654.786.244.12.405.18.465.285.06.105.06.608-.187 1.305z"/>
                  </svg>
                  SHARE VIA WHATSAPP
                </button>
                <button 
                  onClick={saveDeal}
                  disabled={saving}
                  className="w-full border-2 border-gray-100 bg-white text-gray-800 font-bold py-4 rounded-xl active:scale-95 transition"
                >
                  {saving ? 'Saving...' : 'SAVE DEAL / डील सेव करें'}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3 max-w-md mx-auto z-40">
        <button onClick={() => setStep(1)} className={`flex flex-col items-center ${step < 3 ? 'text-green-600' : 'text-gray-400'}`}>
          <span className="text-xl">💰</span>
          <span className="text-[10px] font-medium">Valuation</span>
        </button>
        <Link href="/history" className="flex flex-col items-center text-gray-400">
          <span className="text-xl">📋</span>
          <span className="text-[10px] font-medium">History</span>
        </Link>
        <Link href="/admin" className="flex flex-col items-center text-gray-400">
          <span className="text-xl">⚙️</span>
          <span className="text-[10px] font-medium">Admin</span>
        </Link>
      </nav>
    </div>
  );
}
