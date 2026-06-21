import React, { useState } from 'react';
import { 
  Award, ShoppingBag, CreditCard, 
  HelpCircle, Settings as SettingsIcon, ChevronRight, ArrowLeft, LogOut
} from 'lucide-react';
import { Course } from '../types';

import { MasterAILogo } from './MasterAILogo';

interface UserProfileProps {
  userName: string;
  userEmail: string;
  purchasedCourses?: Course[];
  wishlistCourses?: Course[];
  onNavigate?: (nav: string) => void;
  onLogout?: () => void;
}

export default function UserProfileScreen({ userName, userEmail, purchasedCourses = [], wishlistCourses = [], onNavigate, onLogout }: UserProfileProps) {
  const [currentView, setCurrentView] = useState<'menu' | 'certificates' | 'payments' | 'settings'>('menu');

  // Centered layout container
  return (
    <div className="animate-fade-in w-full max-w-2xl mx-auto pb-20 px-4 pt-4 md:pt-8 font-sans">
        {currentView !== 'menu' && (
            <button onClick={() => setCurrentView('menu')} className="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition">
                <ArrowLeft className="w-5 h-5 mr-1" /> Back
            </button>
        )}

        {/* Menu View */}
        {currentView === 'menu' && (
          <>
          {/* Top Banner section */}
          <div className="bg-[#4F2DE3] rounded-3xl p-6 md:p-8 relative text-white shadow-lg overflow-hidden">
            {/* Background pattern */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white/10 blur-2xl"></div>
            <div className="flex items-center space-x-4 relative z-10">
              <div className="w-[80px] h-[80px] rounded-full bg-white p-1 overflow-hidden flex-shrink-0 shadow-inner">
                 <MasterAILogo className="w-full h-full rounded-full object-cover bg-black" />
              </div>
              <div className="flex flex-col justify-center">
                 <h1 className="text-[24px] font-bold leading-tight">{userName || "Student"}</h1>
                 <p className="text-purple-200 text-[15px] mt-0.5">{userEmail}</p>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 flex justify-between items-center text-center mt-6">
            <div className="flex-1 cursor-pointer hover:bg-slate-50 transition p-2 rounded-xl" onClick={() => onNavigate && onNavigate('My Learning')}>
               <h3 className="text-xl font-bold text-slate-800">{purchasedCourses.length}</h3>
               <p className="text-[13px] text-slate-500 font-medium mt-0.5">Courses</p>
            </div>
            <div className="w-[1px] h-10 bg-slate-100"></div>
            <div className="flex-1 cursor-pointer hover:bg-slate-50 transition p-2 rounded-xl" onClick={() => onNavigate && onNavigate('Wishlist')}>
               <h3 className="text-xl font-bold text-slate-800">{wishlistCourses.length}</h3>
               <p className="text-[13px] text-slate-500 font-medium mt-0.5">Wishlist</p>
            </div>
          </div>

          {/* Menu List */}
          <div className="mt-8 space-y-2">
            {[
              { id: 'courses', icon: <ShoppingBag className="w-5 h-5 text-[#4F2DE3]" />, label: 'My Courses' },
              { id: 'payments', icon: <CreditCard className="w-5 h-5 text-[#4F2DE3]" />, label: 'Payment History' },
              { id: 'support', icon: <HelpCircle className="w-5 h-5 text-[#4F2DE3]" />, label: 'Help & Support' },
              { id: 'settings', icon: <SettingsIcon className="w-5 h-5 text-[#4F2DE3]" />, label: 'Settings' }
            ].map((item, i) => (
              <div 
                key={i} 
                onClick={() => {
                    if (item.id === 'courses' && onNavigate) onNavigate('My Learning');
                    else if (item.id === 'payments') setCurrentView('payments');
                    else if (item.id === 'settings') setCurrentView('settings');
                    else if (item.id === 'support' && onNavigate) onNavigate('Support');
                }}
                className="flex items-center justify-between py-4 px-4 bg-white hover:bg-slate-50 rounded-2xl cursor-pointer border border-transparent hover:border-slate-100 transition-all"
              >
                <div className="flex items-center space-x-4">
                   <div className="w-10 h-10 rounded-full bg-purple-50 flex justify-center items-center">
                     {item.icon}
                   </div>
                   <span className="font-bold text-slate-800 text-[16px]">{item.label}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 stroke-[2.5]" />
              </div>
            ))}
          </div>
          </>
        )}

        {/* Sub-views */}
        {currentView === 'payments' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                    <CreditCard className="w-6 h-6 mr-3 text-[#4F2DE3]"/> Payment History
                </h2>
                {purchasedCourses.length > 0 ? (
                    <div className="space-y-4">
                        {purchasedCourses.map((course, idx) => (
                             <div key={idx} className="p-5 border border-green-100 bg-green-50/50 rounded-2xl flex justify-between items-center">
                                 <div>
                                     <p className="font-bold text-slate-800 line-clamp-1">{course.title}</p>
                                     <p className="text-sm text-slate-500 mt-1 font-medium">Status: Paid & Enrolled</p>
                                 </div>
                                 <span className="bg-green-100 text-green-700 py-1.5 px-4 rounded-full text-[13px] font-bold flex-shrink-0 ml-4">
                                     Successful
                                 </span>
                             </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 px-4">
                        <p className="text-slate-500 font-medium">No payment history found.</p>
                    </div>
                )}
            </div>
        )}

        {currentView === 'settings' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
                 <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center">
                     <SettingsIcon className="w-6 h-6 mr-3 text-[#4F2DE3]"/> Settings
                 </h2>
                 
                 <div className="space-y-4">
                     <button 
                        onClick={onLogout}
                        className="w-full py-4 px-4 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-2xl flex items-center justify-center transition-colors"
                     >
                         <LogOut className="w-5 h-5 mr-2 stroke-[2.5]" />
                         Log Out
                     </button>
                 </div>
            </div>
        )}
    </div>
  );
}
