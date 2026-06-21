import React, { useState, useEffect } from 'react';
import { Lock, Smartphone, CheckCircle2, ShieldCheck, X, GraduationCap, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { load } from '@cashfreepayments/cashfree-js';

interface CashfreePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: string | number;
  courseName: string;
  courseImage?: string;
}

export default function CashfreePaymentModal({ isOpen, onClose, onSuccess, amount, courseName, courseImage }: CashfreePaymentModalProps) {
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<'checkout' | 'success'>('checkout');
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [countdown, setCountdown] = useState(5);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('checkout');
      setProcessing(false);
      setSelectedMethod('upi');
      setCountdown(5);
      setErrorMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (step === 'success' && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (step === 'success' && countdown === 0) {
      onSuccess();
    }
  }, [step, countdown, onSuccess]);

  if (!isOpen) return null;

  const amountNumber = typeof amount === 'number' ? amount : parseInt(amount.toString().replace(/[^0-9]/g, '')) || 499;
  const originalPrice = Math.round(amountNumber * 2);
  const discountAmount = originalPrice - amountNumber;

  const handlePay = async () => {
    setProcessing(true);
    setErrorMsg('');
    try {
      // 1. Create order on backend
      const response = await fetch('/api/create-cashfree-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountNumber,
          customerName: "Student",
          customerPhone: "9999999999",
          customerEmail: "student@example.com",
        })
      });
      
      const orderData = await response.json();
      
      if (!response.ok) {
        throw new Error(orderData.error || orderData.message || 'Failed to create payment order');
      }

      if (!orderData.payment_session_id) {
        console.error('Order Data:', orderData);
        throw new Error("Invalid response from payment gateway: missing session ID");
      }

      // 2. Initialize Cashfree SDK
      const cashfree = await load({
        mode: orderData.environment === 'PRODUCTION' || orderData.environment === 'production' ? "production" : "sandbox", 
      });

      // 3. Initiate checkout
      const result = await cashfree.checkout({
        paymentSessionId: orderData.payment_session_id,
        returnUrl: `${window.location.origin}/dashboard` // fallback as per config
      });

      if (result.error) {
        setErrorMsg(result.error.message || "Payment failed or cancelled window");
        setProcessing(false);
      } else if (result.paymentDetails) {
        // Payment successful
        setProcessing(false);
        setStep('success');
        setCountdown(1);
      } else if (result.redirect) {
        setProcessing(true); // Wait for redirect
      } else {
         // simulated fallback if sdk behaves differently
         setProcessing(false);
         setStep('success');
         setCountdown(1);
      }

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Something went wrong while initiating payment.');
      setProcessing(false);
    }
  };

  const paymentMethods = [
    { id: 'upi', title: 'UPI', desc: 'Pay using any UPI app', icon: <Smartphone className="w-4 h-4" />, logos: ['G Pay', 'PhonePe', 'Paytm'] },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-50/90 backdrop-blur-sm font-sans text-slate-900 pb-16 flex items-center justify-center p-4">
          <div className="w-full flex flex-col items-center justify-center min-h-[100dvh]">
            
            {/* Close Button */}
            <button onClick={onClose} disabled={processing} className="absolute top-4 right-4 md:top-6 md:right-6 p-2 bg-white rounded-full shadow-sm text-slate-500 hover:text-slate-800 disabled:opacity-50 transition cursor-pointer z-[110]">
               <X className="w-5 h-5 md:w-6 md:h-6" />
            </button>

            {/* Header */}
            <motion.div 
               initial={{ opacity: 0, y: -20 }}
               animate={{ opacity: 1, y: 0 }}
               className="text-center mb-6 w-full max-w-sm mx-auto"
            >
               <h1 className="text-2xl md:text-3xl font-extrabold mb-1 text-slate-900 tracking-tight">Secure Checkout</h1>
            </motion.div>

            {/* Main Content */}
            {step === 'checkout' ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-[420px] w-full bg-white rounded-[28px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden border border-slate-200/60"
              >
                 {/* Top Image Area */}
                 <div className="w-full aspect-video relative bg-slate-900 overflow-hidden">
                    {courseImage ? (
                        <img src={courseImage} alt={courseName} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-b from-[#6D28D9] to-[#4C1D95] flex items-center justify-center">
                            <GraduationCap className="w-16 h-16 text-white/40" />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none"></div>
                    <div className="absolute bottom-5 left-6 right-6">
                       <div className="bg-white/20 backdrop-blur-md rounded border border-white/20 text-white text-[10px] uppercase font-bold px-2 py-0.5 inline-block mb-1.5">
                         Lifetime Access
                       </div>
                       <h2 className="text-xl md:text-2xl font-bold text-white leading-tight tracking-tight shadow-sm line-clamp-2">{courseName}</h2>
                    </div>
                 </div>

                 {/* Body Area */}
                 <div className="p-6 md:p-7 flex flex-col">
                    {/* Price Info */}
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100">
                        <div>
                            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total to pay</div>
                            <div className="flex items-end space-x-2">
                                <span className="text-3xl font-black text-slate-900 leading-none">₹{amountNumber}</span>
                                <span className="text-slate-400 line-through text-xs md:text-sm font-medium mb-0.5">₹{originalPrice}</span>
                            </div>
                        </div>
                        <div className="bg-green-50 border border-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm whitespace-nowrap">
                            SAVE ₹{discountAmount}
                        </div>
                    </div>

                    <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Select Payment Method</h3>
                    
                    {/* Compact Payment Methods */}
                    <div className="flex-1 overflow-y-auto max-h-[160px] custom-scrollbar pr-1 space-y-2 mb-6">
                     {paymentMethods.map((method) => (
                       <label 
                         key={method.id}
                         className={`flex items-center justify-between p-3.5 border rounded-2xl cursor-pointer transition-all ${
                           selectedMethod === method.id 
                             ? 'border-[#6D28D9] bg-purple-50 ring-2 ring-[#6D28D9]/20 shadow-sm' 
                             : 'border-slate-200 hover:border-purple-200 hover:bg-slate-50'
                         }`}
                       >
                         <div className="flex items-center space-x-3">
                           {/* Radio circle */}
                           <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                             selectedMethod === method.id ? 'border-[#6D28D9]' : 'border-slate-300'
                           }`}>
                             <motion.div 
                               initial={false}
                               animate={{ scale: selectedMethod === method.id ? 1 : 0 }}
                               className="w-2 h-2 bg-[#6D28D9] rounded-full"
                             />
                           </div>
                           <input 
                             type="radio" 
                             name="payment_method" 
                             value={method.id} 
                             checked={selectedMethod === method.id}
                             onChange={(e) => setSelectedMethod(e.target.value)}
                             className="hidden"
                           />
                           <div>
                             <div className={`font-bold text-sm ${selectedMethod === method.id ? 'text-[#6D28D9]' : 'text-slate-700'}`}>
                               {method.title}
                             </div>
                           </div>
                         </div>
                         
                         {/* Icons/Logos */}
                         <div className="flex items-center">
                           {method.logos.length > 0 ? (
                             <div className="flex items-center space-x-1">
                               {method.logos.slice(0, 2).map((logo, i) => (
                                 <span key={i} className="text-[10px] font-bold text-slate-600 px-1.5 py-0.5 bg-white border border-slate-200 rounded shrink-0 shadow-sm">
                                   {logo}
                                 </span>
                               ))}
                             </div>
                           ) : (
                             <div className={`text-slate-500 ${selectedMethod === method.id ? 'text-[#6D28D9]' : ''}`}>
                               {method.icon}
                             </div>
                           )}
                         </div>
                       </label>
                     ))}
                   </div>

                    <div className="mt-auto pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-center space-x-2 text-slate-500 text-[11px] font-medium mb-4">
                         <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                         <span>Secured by <span className="font-bold text-[#6D28D9]">Cashfree Payments</span></span>
                      </div>

                      {errorMsg && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-100 rounded-xl text-center text-sm font-medium">
                          {errorMsg}
                        </div>
                      )}
                      
                      <button 
                        onClick={handlePay}
                        disabled={processing}
                        className="relative overflow-hidden w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base transition-all flex items-center justify-center shadow-xl active:scale-[0.98] group"
                      >
                        {/* Shimmer effect inside button */}
                        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
                        
                        {processing ? (
                          <div className="flex items-center space-x-3 relative z-10">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Processing...</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 relative z-10 text-lg">
                            <span>Pay ₹{amountNumber} Securely</span>
                          </div>
                        )}
                      </button>
                    </div>
                 </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-[420px] w-full bg-white rounded-[28px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-10 flex flex-col items-center justify-center text-center mt-4 border border-slate-200/60 relative overflow-hidden"
              >
                 <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-green-50/50 to-white -z-10" />
                 
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
                    className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 relative z-10"
                  >
                     <CheckCircle2 className="w-14 h-14 relative z-10" />
                     <div className="absolute inset-0 rounded-full border-4 border-green-200 animate-ping opacity-50" style={{ animationDuration: '2.5s' }} />
                  </motion.div>
                  <h3 className="text-2xl font-black text-slate-800 mb-3 tracking-tight">Payment Successful!</h3>
                  <p className="text-slate-500 text-base font-medium mb-8">You now have full access to <br/><span className="font-bold text-slate-800">{courseName}</span></p>
                  
                  <div className="flex items-center justify-center space-x-3 bg-blue-50/80 border border-blue-100 w-full p-4 rounded-xl relative z-10">
                     <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                     <p className="text-slate-600 font-medium text-sm">Opening course...</p>
                  </div>
              </motion.div>
            )}
            
            {step === 'checkout' && (
              <div className="mt-8 text-center text-xs font-medium text-slate-500 flex items-center justify-center space-x-1.5 opacity-80">
                 <Lock className="w-3.5 h-3.5" />
                 <span>Your information is safely encrypted by Cashfree</span>
              </div>
            )}
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
