import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Star, PlayCircle, BookOpen, Download, Monitor, Award, ArrowLeft, Heart } from 'lucide-react';
import CashfreePaymentModal from './CashfreePaymentModal';

interface CourseDetailsProps {
  course: any;
  onBack: () => void;
  onEnroll: () => void;
  isWishlisted?: boolean;
  onToggleWishlist?: () => void;
  isPurchased?: boolean;
  isGrantedByOwner?: boolean;
}

export default function CourseDetailsScreen({ course, onBack, onEnroll, isWishlisted, onToggleWishlist, isPurchased, isGrantedByOwner }: CourseDetailsProps) {
  const [showPayment, setShowPayment] = useState(false);
  const [showGrantedPopup, setShowGrantedPopup] = useState(false);

  React.useEffect(() => {
    if (isGrantedByOwner) {
       setShowGrantedPopup(true);
    }
  }, [isGrantedByOwner]);

  // Use passed data or defaults from request
  const title = course?.title || "Complete Web Development Bootcamp";
  const rating = course?.rating || "4.8";
  const reviewsCount = course?.reviews || course?.students || "12.5k";
  const price = typeof course?.price === 'number' ? `₹${course?.price}` : (course?.price || "₹499");
  const originalPrice = typeof course?.originalPrice === 'number' ? `₹${course?.originalPrice}` : (course?.originalPrice || "₹1999");
  const discount = course?.discount || "75% OFF";
  const imageStr = course?.image || course?.imageStr || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop";

  return (
    <div className="fixed inset-0 w-full h-[100dvh] z-[90] bg-[#05050A] text-white font-sans overflow-y-auto selection:bg-purple-500/30 pb-20">
      
      {/* Navigation */}
      <div className="max-w-[1200px] mx-auto px-6 py-6 w-full">
        <div className="flex justify-between items-center mb-8">
          <button 
            onClick={onBack}
            className="flex items-center space-x-2 p-2 -ml-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-6 h-6" />
            <span className="font-bold hidden sm:inline">Back to Dashboard</span>
          </button>
          <button onClick={onToggleWishlist} className={`p-2 rounded-full hover:bg-white/5 transition-colors cursor-pointer ${isWishlisted ? 'text-red-500' : 'text-white'}`}>
            <Heart className="w-6 h-6" fill={isWishlisted ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col items-stretch">
          
          {/* Title - Moved above image */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl leading-[1.2] font-bold text-white mb-6 tracking-tight whitespace-pre-wrap uppercase">
            {title}
          </h1>

          {/* Hero Image */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full aspect-[16/9] rounded-2xl overflow-hidden mb-8 relative bg-slate-900 border border-white/10"
          >
            <img src={imageStr} alt={title} className="w-full h-full object-cover" />
          </motion.div>

          {/* Rating & Students */}
          <div className="flex flex-wrap gap-4 items-center mb-8">
            <div className="flex items-center space-x-1.5">
              <Star className="w-5 h-5 text-[#FACC15] fill-[#FACC15]" />
              <span className="font-bold text-[#FACC15] text-[18px] mb-[-2px]">{rating}</span>
            </div>
            <span className="text-white text-[16px] font-medium">({reviewsCount} Students)</span>
          </div>

          {/* Pricing (Mobile only) */}
          <div className="flex lg:hidden items-end space-x-4 mb-8">
            <span className="text-4xl font-black text-[#FACC15]">{price}</span>
            {originalPrice && (
              <span className="text-xl font-medium text-slate-400 line-through pb-1">
                {originalPrice}
              </span>
            )}
            {discount && (
              <span className="mb-1.5 bg-[#FACC15] text-black text-[13px] font-bold px-3 py-1 rounded-full whitespace-nowrap tracking-wide flex items-center h-fit">
                {discount}
              </span>
            )}
          </div>

          {/* Description Tab */}
          <div className="border-b border-white/10 mb-8 mt-6">
            <div className="inline-block border-b-2 border-[#FACC15] pb-3 px-1">
              <span className="text-[20px] font-bold text-white">Description</span>
            </div>
          </div>

          {/* Description Text */}
          {course?.overview && (
            <div className="prose prose-invert max-w-none mb-10">
              <p className="leading-relaxed whitespace-pre-wrap text-white font-medium text-[16px]">{course.overview}</p>
            </div>
          )}

          {/* Enroll Button Space (Mobile only) */}
          <div className="h-6 lg:hidden" />
        </div>

        {/* Fixed Mobile Nav/Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#0A0A12]/90 backdrop-blur-md border-t border-white/10 lg:hidden flex justify-center z-50">
          {isPurchased ? (
            <button 
              onClick={onEnroll}
              className="w-full max-w-sm h-14 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold text-[18px] transition-colors shadow-lg shadow-green-900/20 active:scale-[0.98] flex justify-center items-center space-x-2"
            >
              <Monitor className="w-5 h-5" />
              <span>Start Learning</span>
            </button>
          ) : (
            <button 
              onClick={() => setShowPayment(true)}
              className="w-full max-w-sm h-14 rounded-xl bg-[#6127C6] hover:bg-[#5221a6] text-white font-bold text-[18px] transition-colors shadow-lg shadow-purple-900/20 active:scale-[0.98]"
            >
              Enroll Today
            </button>
          )}
        </div>

        {/* Right Column (Sticky Pricing Card - Desktop only) */}
        <div className="hidden lg:block lg:col-span-4">
          <div className="sticky top-10 bg-[#0A0A12] border border-white/10 p-8 rounded-3xl shadow-2xl flex flex-col">
            
            <h3 className="text-xl font-bold text-white mb-6">Course Summary</h3>
            
            <div className="flex items-end space-x-4 mb-3">
              <span className="text-5xl font-extrabold text-[#FACC15]">{price}</span>
              {originalPrice && (
                <span className="text-xl font-medium text-slate-400 line-through pb-1">
                  {originalPrice}
                </span>
              )}
            </div>
            
            {discount && (
              <div className="mb-8">
                <span className="bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/20 text-[14px] font-bold px-3 py-1.5 rounded-full tracking-wide">
                  {discount} applied
                </span>
              </div>
            )}

            {isPurchased ? (
              <button 
                onClick={onEnroll}
                className="w-full py-4 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold text-xl transition-all shadow-lg shadow-green-900/20 active:scale-[0.98] mt-auto flex justify-center space-x-2 items-center"
              >
                <Monitor className="w-6 h-6" />
                <span>Start Learning</span>
              </button>
            ) : (
              <button 
                onClick={() => setShowPayment(true)}
                className="w-full py-4 rounded-xl bg-[#6127C6] hover:bg-[#5221a6] text-white font-bold text-xl transition-all shadow-lg shadow-purple-900/20 hover:shadow-purple-900/40 active:scale-[0.98] mt-auto"
              >
                Enroll Today
              </button>
            )}
            <p className="text-center text-slate-500 text-sm mt-4 font-medium">
                {isPurchased ? 'You have full access to this course' : '30-Day Money-Back Guarantee'}
            </p>
          </div>
        </div>

      </div>
      
      {/* Granted Access Popup */}
      {showGrantedPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white text-slate-900 rounded-[32px] max-w-sm w-full p-10 flex flex-col items-center text-center shadow-2xl relative overflow-hidden"
          >
             <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 left-0" />
             <div className="w-24 h-24 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-6 shadow-md shadow-yellow-100/50">
                <Award className="w-12 h-12" />
             </div>
             <h2 className="text-2xl font-black mb-2 text-slate-800 tracking-tight">Free Access<br/>By Owner</h2>
             <p className="text-slate-500 font-medium mb-8 leading-relaxed">
               You've been granted premier access to this course automatically. Enjoy learning!
             </p>
             <button 
               onClick={() => {
                   setShowGrantedPopup(false);
                   onEnroll();
               }}
               className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold tracking-wide active:scale-95 transition-all shadow-lg"
             >
               Awesome!
             </button>
          </motion.div>
        </div>
      )}

      <CashfreePaymentModal 
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        onSuccess={() => {
          setShowPayment(false);
          onEnroll();
        }}
        amount={course?.price || 499}
        courseName={title}
        courseImage={imageStr}
      />
    </div>
  );
}
