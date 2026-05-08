'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendOtp = () => {
    if (phone.length < 10) return;
    setLoading(true);
    // Mock OTP send
    setTimeout(() => {
      setStep(2);
      setLoading(false);
    }, 1000);
  };

  const handleVerifyOtp = () => {
    setLoading(true);
    // Mock Verify
    setTimeout(() => {
      localStorage.setItem('isLoggedIn', 'true');
      router.push('/');
      setLoading(false);
    }, 1000);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto focus next
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans flex flex-col p-6">
      <div className="mt-12 mb-12 text-center">
        <div className="w-20 h-20 bg-green-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-100">
          <span className="text-3xl font-bold text-white">QB</span>
        </div>
        <h1 className="text-3xl font-extrabold text-green-600">QuickBuy</h1>
        <p className="text-gray-400 mt-2 font-medium">Dealer Buyback Portal</p>
      </div>

      <div className="flex-1 max-w-sm mx-auto w-full">
        {step === 1 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div>
              <h2 className="text-xl font-bold">Login with Phone</h2>
              <p className="text-gray-500 text-sm mt-1">Enter your mobile number to continue</p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <span className="absolute left-4 top-4 font-bold text-gray-400">+91</span>
                <input 
                  type="tel" 
                  maxLength={10}
                  placeholder="Mobile Number" 
                  className="w-full border-2 border-gray-100 rounded-2xl p-4 pl-14 bg-gray-50 outline-none focus:border-green-500 transition-all text-lg font-bold tracking-wider"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <button 
                disabled={phone.length < 10 || loading}
                onClick={handleSendOtp}
                className="w-full bg-green-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-100 active:scale-95 disabled:bg-gray-200 disabled:shadow-none transition-all flex items-center justify-center"
              >
                {loading ? 'Sending...' : 'SEND OTP / ओटीपी भेजें'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
            <div>
              <h2 className="text-xl font-bold">Verify OTP</h2>
              <p className="text-gray-500 text-sm mt-1">Enter the 4-digit code sent to {phone}</p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between gap-4">
                {otp.map((digit, i) => (
                  <input 
                    key={i}
                    id={`otp-${i}`}
                    type="tel" 
                    maxLength={1}
                    className="w-16 h-16 border-2 border-gray-100 rounded-2xl bg-gray-50 text-center text-2xl font-bold outline-none focus:border-green-500 transition-all"
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                  />
                ))}
              </div>
              <button 
                disabled={otp.some(d => !d) || loading}
                onClick={handleVerifyOtp}
                className="w-full bg-green-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-100 active:scale-95 disabled:bg-gray-200 disabled:shadow-none transition-all"
              >
                {loading ? 'Verifying...' : 'LOGIN / लॉगिन'}
              </button>
              <button 
                onClick={() => setStep(1)}
                className="w-full text-sm font-bold text-gray-400 py-2"
              >
                Change Phone Number
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto text-center pb-8">
        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
          Trusted by 5000+ Dealers across India
        </p>
      </div>
    </div>
  );
}
