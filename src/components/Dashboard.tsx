import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, Search, Code, Smartphone, Terminal, Gamepad2, 
  Star, Home, BookOpen, MessageSquare, User,
  ArrowRight, ArrowLeft, LifeBuoy, Play, Heart,
  Database, PenTool, Monitor, Sparkles
} from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

import AdminPanel from './AdminPanel';
import CourseDetailsScreen from './CourseDetailsScreen';
import CoursePlayerScreen from './CoursePlayerScreen';
import UserProfileScreen from './UserProfileScreen';
import SupportAgent from './SupportAgent';
import { Course } from '../types';

interface DashboardProps {
  onSignOut: () => void;
  userEmail: string;
  userNameRaw?: string;
}

// Inline simplified illustration for the Hero banner
const HeroIllustration = () => (
  // ... svg
  <svg viewBox="0 0 215 210" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)]" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 200 C50 140, 150 140, 150 200 Z" fill="#2C1A80" />
    <path d="M70 150 C85 135, 115 135, 130 150" fill="#3D25A8" />
    <rect x="92" y="115" width="16" height="20" rx="2" fill="#FFC9A8" />
    <circle cx="100" cy="95" r="28" fill="#FFD0B0" />
    <path d="M106 90 Q110 88 114 90" stroke="#E6A17A" strokeWidth="2" strokeLinecap="round" />
    <circle cx="106" cy="94" r="2" fill="#4A3424" />
    <path d="M70 95 C70 65, 130 65, 130 95 C130 85, 125 75, 105 70 C85 70, 75 80, 70 95 Z" fill="#1A1C29" />
    <path d="M110 65 C125 65, 135 80, 130 95 C125 80, 115 75, 110 65 Z" fill="#1A1C29" />
    <circle cx="140" cy="165" r="12" fill="#FFD0B0" />
    <path d="M120 200 L180 200 L195 204 L110 204 Z" fill="#191B28" />
    <path d="M140 200 L195 200 L210 140 L155 140 Z" fill="#22263A" stroke="#191B28" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="180" cy="170" r="3" fill="#60A5FA" opacity="0.8" />
  </svg>
);

export default function Dashboard({ onSignOut, userEmail, userNameRaw }: DashboardProps) {
  const [activeNav, setActiveNav] = useState('Home');
  const [navWithAnimation, setNavWithAnimation] = useState(false);
  const [adminClickCount, setAdminClickCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [purchasedCourses, setPurchasedCourses] = useState<Course[]>([]);
  const [grantedCourseIds, setGrantedCourseIds] = useState<string[]>([]);
  const [wishlistCourses, setWishlistCourses] = useState<Course[]>(() => {
    try {
      if (userEmail) {
         const saved = localStorage.getItem(`wishlist_${userEmail}`);
         if (saved) return JSON.parse(saved);
      }
    } catch (e) {}
    return [];
  });
  const [completedCourses, setCompletedCourses] = useState<string[]>(() => {
    try {
      if (userEmail) {
         const saved = localStorage.getItem(`completed_${userEmail}`);
         if (saved) return JSON.parse(saved);
      }
    } catch (e) {}
    return [];
  });
  const [playingCourse, setPlayingCourse] = useState<Course | null>(null);
  
  // Re-sync if userEmail changes
  useEffect(() => {
    if (userEmail) {
      try {
        const saved = localStorage.getItem(`wishlist_${userEmail}`);
        if (saved) {
           setWishlistCourses(JSON.parse(saved));
        } else {
           setWishlistCourses([]);
        }
      } catch (e) {
        setWishlistCourses([]);
      }
      try {
        const savedCompleted = localStorage.getItem(`completed_${userEmail}`);
        if (savedCompleted) {
           setCompletedCourses(JSON.parse(savedCompleted));
        } else {
           setCompletedCourses([]);
        }
      } catch (e) {
        setCompletedCourses([]);
      }
    } else {
      setWishlistCourses([]);
      setCompletedCourses([]);
    }
  }, [userEmail]);

  useEffect(() => {
    if (userEmail) {
      localStorage.setItem(`wishlist_${userEmail}`, JSON.stringify(wishlistCourses));
    }
  }, [wishlistCourses, userEmail]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [supportSent, setSupportSent] = useState(false);
  
  const [fetchedCourses, setFetchedCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  
  useEffect(() => {
    let unsubscribeCourses: (() => void) | undefined;
    let unsubscribePurchases: (() => void) | undefined;

    const setupListeners = async () => {
      try {
        const { onSnapshot, collection, query, where, doc, setDoc } = await import('firebase/firestore');
        
        unsubscribeCourses = onSnapshot(collection(db, 'courses'), async (snapshot) => {
          const coursesData: Course[] = [];
          snapshot.forEach(doc => {
            coursesData.push({ id: doc.id, ...doc.data() } as Course);
          });
          
          setFetchedCourses(coursesData);
          setCoursesLoading(false);
        
        // Fetch purchases for this user
        if (userEmail) {
           const q = query(collection(db, 'purchases'), where('userEmail', '==', userEmail));
           if (unsubscribePurchases) unsubscribePurchases();
           unsubscribePurchases = onSnapshot(q, (purchaseSnap) => {
             const pCourses: Course[] = [];
             const gIds: string[] = [];
             purchaseSnap.forEach(pdoc => {
                const data = pdoc.data();
                const course = coursesData.find(c => c.id === data.courseId);
                if (course) {
                    pCourses.push(course);
                    if (data.accessGrantedByOwner) {
                        gIds.push(course.id);
                    }
                }
             });
             setPurchasedCourses(pCourses);
             setGrantedCourseIds(gIds);
           });
        }
      });

      } catch (err) {
        console.error("Error fetching courses", err);
        setCoursesLoading(false);
      }
    };
    
    setupListeners();

    return () => {
      if (unsubscribeCourses) unsubscribeCourses();
      if (unsubscribePurchases) unsubscribePurchases();
    };
  }, [showAdmin, userEmail]);
  
  const handleTitleClick = () => {
    const newCount = adminClickCount + 1;
    setAdminClickCount(newCount);
    if (newCount >= 7) {
      setShowAdmin(true);
      setAdminClickCount(0);
    }
  };

  const navigateToCourses = (withAnimation = false, category = 'All') => {
    let finalCategory = category;
    if (category === 'Web Development') finalCategory = 'Web Dev';
    if (category === 'App Development') finalCategory = 'App Dev';
    
    // Also include the original string in case they are actually listed as "Web Development" in DB
    if (!filterCategories.includes(finalCategory) && filterCategories.includes(category)) {
      finalCategory = category;
    }

    setActiveCategory(finalCategory);
    setNavWithAnimation(withAnimation);
    setActiveNav('Courses');
  };

  if (showAdmin) {
    return <AdminPanel onBack={() => setShowAdmin(false)} />;
  }

  if (playingCourse) {
    const isCompleted = completedCourses.includes(playingCourse.id);
    return (
      <CoursePlayerScreen 
        course={playingCourse} 
        isCompleted={isCompleted}
        onToggleComplete={() => {
           let newCompleted;
           if (isCompleted) {
             newCompleted = completedCourses.filter(id => id !== playingCourse.id);
           } else {
             newCompleted = [...completedCourses, playingCourse.id];
           }
           setCompletedCourses(newCompleted);
           if (userEmail) {
             localStorage.setItem(`completed_${userEmail}`, JSON.stringify(newCompleted));
           }
        }}
        onBack={() => setPlayingCourse(null)} 
      />
    );
  }

  if (selectedCourse) {
    const isPurchased = !!purchasedCourses.find(c => c.id === selectedCourse.id);
    const isGrantedByOwner = grantedCourseIds.includes(selectedCourse.id);
    
    return (
      <CourseDetailsScreen 
        course={selectedCourse} 
        onBack={() => setSelectedCourse(null)} 
        isPurchased={isPurchased}
        isGrantedByOwner={isGrantedByOwner}
        isWishlisted={wishlistCourses.some(c => c.id === selectedCourse.id)}
        onToggleWishlist={() => {
          if (wishlistCourses.some(c => c.id === selectedCourse.id)) {
            setWishlistCourses(wishlistCourses.filter(c => c.id !== selectedCourse.id));
          } else {
            setWishlistCourses([...wishlistCourses, selectedCourse]);
          }
        }}
        onEnroll={async () => {
           if (!purchasedCourses.find(c => c.id === selectedCourse.id)) {
              try {
                 const { doc, setDoc } = await import('firebase/firestore');
                 const purchaseId = `${userEmail?.replace(/[^a-zA-Z0-9]/g, '_')}_${selectedCourse.id}`;
                 await setDoc(doc(db, 'purchases', purchaseId), {
                    userEmail,
                    courseId: selectedCourse.id,
                    courseTitle: selectedCourse.title,
                    price: selectedCourse.price,
                    purchasedAt: new Date().toISOString(),
                    status: 'completed'
                 }, { merge: true });
                 setPurchasedCourses([...purchasedCourses, selectedCourse]);
              } catch (e) {
                 console.error("Error saving purchase", e);
              }
           }
           setPlayingCourse(selectedCourse);
           setSelectedCourse(null);
        }} 
      />
    );
  }

  const dynamicCategoriesList = Array.from(new Set(fetchedCourses.map(c => c.category || 'Other'))).filter(cat => cat !== 'All');

  const getCategoryDisplayInfo = (catName: string) => {
    const name = catName.toLowerCase();
    if (name.includes('web')) return { name: catName, icon: <Code className="w-8 h-8 md:w-10 md:h-10 text-[#432FE7]" />, color: 'bg-[#F2F4FD]' };
    if (name.includes('app') || name.includes('mobile')) return { name: catName, icon: <Smartphone className="w-8 h-8 md:w-10 md:h-10 text-[#1277FF]" />, color: 'bg-[#EBF4FF]' };
    if (name.includes('hack') || name.includes('security')) return { name: catName, icon: <Terminal className="w-8 h-8 md:w-10 md:h-10 text-[#FBA61B]" />, color: 'bg-[#FFF6E9]' };
    if (name.includes('game')) return { name: catName, icon: <Gamepad2 className="w-8 h-8 md:w-10 md:h-10 text-[#3C3DFB]" />, color: 'bg-[#F6F5FF]' };
    if (name.includes('data')) return { name: catName, icon: <Database className="w-8 h-8 md:w-10 md:h-10 text-[#10B981]" />, color: 'bg-[#ECFDF5]' };
    if (name.includes('design') || name.includes('ui')) return { name: catName, icon: <PenTool className="w-8 h-8 md:w-10 md:h-10 text-[#EC4899]" />, color: 'bg-[#FDF2F8]' };
    if (name.includes('ai') || name.includes('machine')) return { name: catName, icon: <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-[#8B5CF6]" />, color: 'bg-[#F5F3FF]' };

    const colors = [
      { text: 'text-[#432FE7]', bg: 'bg-[#F2F4FD]' },
      { text: 'text-[#1277FF]', bg: 'bg-[#EBF4FF]' },
      { text: 'text-[#FBA61B]', bg: 'bg-[#FFF6E9]' },
      { text: 'text-[#3C3DFB]', bg: 'bg-[#F6F5FF]' },
      { text: 'text-[#10B981]', bg: 'bg-[#ECFDF5]' },
      { text: 'text-[#8B5CF6]', bg: 'bg-[#F5F3FF]' },
      { text: 'text-[#EC4899]', bg: 'bg-[#FDF2F8]' }
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    const colIndex = Math.abs(hash) % colors.length;
    
    return { 
      name: catName,
      icon: <Monitor className={`w-8 h-8 md:w-10 md:h-10 ${colors[colIndex].text}`} />, 
      color: colors[colIndex].bg 
    };
  };

  const categories = dynamicCategoriesList.length > 0 
    ? dynamicCategoriesList.map(getCategoryDisplayInfo)
    : [
        { name: 'Web Dev', icon: <Code className="w-8 h-8 md:w-10 md:h-10 text-[#432FE7]" />, color: 'bg-[#F2F4FD]' },
        { name: 'App Dev', icon: <Smartphone className="w-8 h-8 md:w-10 md:h-10 text-[#1277FF]" />, color: 'bg-[#EBF4FF]' },
        { name: 'Hack Dev', icon: <Terminal className="w-8 h-8 md:w-10 md:h-10 text-[#FBA61B]" />, color: 'bg-[#FFF6E9]' },
        { name: 'Game Dev', icon: <Gamepad2 className="w-8 h-8 md:w-10 md:h-10 text-[#3C3DFB]" />, color: 'bg-[#F6F5FF]' },
      ];

  const filterCategories = ['All', ...dynamicCategoriesList];

  const navItems = [
    { name: 'Home', icon: <Home className="w-[22px] h-[22px] md:w-6 md:h-6" /> },
    { name: 'Courses', icon: <BookOpen className="w-[22px] h-[22px] md:w-6 md:h-6" /> },
    { name: 'My Learning', icon: <BookOpen className="w-[22px] h-[22px] md:w-6 md:h-6" /> }, // Use slightly different outline icon visually if needed
    { name: 'Support', icon: <LifeBuoy className="w-[22px] h-[22px] md:w-6 md:h-6" /> },
    { name: 'Profile', icon: <User className="w-[22px] h-[22px] md:w-6 md:h-6" /> },
  ];

  const userName = userNameRaw 
    ? userNameRaw 
    : (userEmail ? userEmail.split('@')[0].charAt(0).toUpperCase() + userEmail.split('@')[0].slice(1) : 'Developer');

  return (
    <div className="flex bg-[#FCFCFC] font-sans relative h-full w-full">
      
      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden scroll-smooth mx-auto w-full relative bg-[#FAFAFA]">
        
        {activeNav === 'Support' ? (
          <SupportAgent onBack={() => setActiveNav('Home')} />
        ) : (
          <div className="max-w-[800px] w-full mx-auto px-5 pt-8 pb-28 md:p-10 relative">

          
          {activeNav === 'Home' && (
            <div className="animate-fade-in">
              {/* Header Row */}
              <div className="flex justify-between items-start mb-[18px]">
                <div>
                  <h1 onClick={handleTitleClick} className="text-[28px] md:text-3xl font-[800] text-[#0A0A0A] flex items-center tracking-tight font-sans select-none cursor-pointer">
                Hi, {userName} <span className="ml-[6px] animate-wave inline-block origin-bottom-right">👋</span>
              </h1>
              <p className="text-[#52525B] text-[15px] md:text-base mt-2 font-[500]">
                What do you want to learn today?
              </p>
            </div>
            
            <button onClick={() => { setActiveNav('Wishlist'); setNavWithAnimation(true); }} className="w-10 h-10 flex items-center justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-full transition-all relative cursor-pointer flex-shrink-0 mt-1">
              <Heart className="w-6 h-6 stroke-[2]" fill={wishlistCourses.length > 0 ? "currentColor" : "none"} />
              {wishlistCourses.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#Ef4444] text-[10px] font-bold text-white flex items-center justify-center rounded-full border-2 border-[#FCFCFC]">
                  {wishlistCourses.length}
                </span>
              )}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-8 shadow-sm rounded-[14px]">
            <div className="absolute inset-y-0 left-0 pl-[18px] flex items-center pointer-events-none">
              <Search className="h-[22px] w-[22px] text-[#71717A] stroke-[2]" />
            </div>
            <input
              type="text"
              placeholder="Search courses, tutorials..."
              className="w-full bg-[#FBFBFB] border border-[#F4F4F5] text-[#18181B] rounded-[16px] py-[15px] pl-[52px] pr-4 text-[15px] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-[#A1A1AA] font-[500]"
            />
          </div>

          {/* Hero Banner */}
          <div className="w-full rounded-[24px] bg-gradient-to-r from-[#3C22F2] to-[#2914DF] p-7 md:p-10 mb-[34px] flex flex-row items-center justify-between relative overflow-hidden group min-h-[196px] shadow-lg shadow-blue-500/10">
            {/* Soft decorative background flashes matching the image */}
            <div className="absolute top-0 right-0 w-[50%] h-full bg-[#523DFC] opacity-20 filter blur-3xl transform skew-x-12" />
            <div className="absolute bottom-0 left-10 w-20 h-20 bg-blue-400 opacity-20 filter blur-2xl flex" />
            
            <div className="relative z-10 flex-col w-[65%] flex h-full justify-between items-start pt-[6px] pb-1">
              <h2 className="text-[26px] sm:text-[28px] md:text-[34px] font-[800] text-white leading-[1.25] mb-5 tracking-tight">
                Become an <br/>AI Master
              </h2>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigateToCourses(true)} 
                className="flex items-center space-x-[6px] text-white text-[15px] font-[700] hover:text-white/80 transition-colors cursor-pointer outline-none"
              >
                <span>Start Learning Now</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </motion.button>
            </div>
            
            <div className="absolute bottom-[-18px] right-[-10px] w-[220px] max-w-[50%] h-[180px] z-10 flex items-end justify-end pointer-events-none">
               <HeroIllustration />
            </div>
          </div>

          {/* Categories Section */}
          <div className="mb-[34px]">
            <div className="flex justify-between items-center mb-[18px]">
              <h3 className="text-[20px] md:text-[22px] font-[800] text-[#0A0A0A] tracking-tight">Categories</h3>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setNavWithAnimation(true); setActiveNav('AllCategories'); }} 
                className="text-[#2563EB] text-[15px] font-[700] hover:text-blue-700 cursor-pointer"
              >
                See All
              </motion.button>
            </div>
            
            <div className="flex justify-between md:grid md:grid-cols-4 md:gap-4 gap-2">
              {categories.slice(0, 4).map((cat, i) => (
                <div key={i} onClick={() => navigateToCourses(true, cat.name.replace('\n', ' '))} className="flex flex-col items-center cursor-pointer group flex-1 md:flex-none">
                  <div className={`w-[72px] h-[72px] md:w-[90px] md:h-[90px] rounded-[22px] ${cat.color} flex items-center justify-center mb-3 group-hover:scale-105 group-hover:shadow-sm transition-all duration-300`}>
                    {cat.icon}
                  </div>
                  <span className="text-[12px] md:text-sm font-[700] text-[#18181B] leading-[1.25] text-center whitespace-pre-line tracking-tight px-1">
                    {cat.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Courses Section */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-[18px]">
              <h3 className="text-[20px] md:text-[22px] font-[800] text-[#0A0A0A] tracking-tight">Popular Courses</h3>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigateToCourses(true)} 
                className="text-[#2563EB] text-[15px] font-[700] hover:text-blue-700 cursor-pointer"
              >
                See All
              </motion.button>
            </div>

            <div className="grid grid-cols-1 gap-[18px]">
              {coursesLoading ? (
                 [1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse bg-white rounded-[22px] border border-[#F4F4F5] p-[14px] flex flex-row items-center gap-[16px]">
                       <div className="w-[125px] sm:w-[180px] shrink-0 aspect-[16/9] bg-slate-200 rounded-[14px]"></div>
                       <div className="flex-1 flex flex-col justify-between py-1 h-full w-full">
                          <div className="w-full h-5 bg-slate-200 rounded-md mb-3"></div>
                          <div className="w-[60%] h-4 bg-slate-200 rounded-md mb-3"></div>
                          <div className="w-[40%] h-5 bg-slate-200 rounded-md"></div>
                       </div>
                    </div>
                 ))
              ) : (
                fetchedCourses.filter(c => c.status !== 'Inactive').map((course, i) => (
                <div key={i} onClick={() => setSelectedCourse(course as any)} className="bg-white rounded-[22px] border border-[#F4F4F5] shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.04)] transition-all cursor-pointer overflow-hidden p-[14px] flex flex-row items-center gap-[16px] group">
                  <div className="w-[125px] sm:w-[180px] shrink-0 aspect-[16/9] relative overflow-hidden bg-slate-100 rounded-[14px]">
                     <img 
                       src={course.image || course.imageStr} 
                       alt={course.title} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                     />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <h4 className="font-[800] text-[#0A0A0A] text-[15px] sm:text-lg leading-[1.3] mb-3 whitespace-pre-line tracking-tight">
                      {course.title}
                    </h4>
                    <div className="flex items-center space-x-[12px] mb-[12px]">
                      <div className="flex items-center space-x-[6px]">
                        <Star className="w-[14px] h-[14px] text-[#FBA61B] fill-current" />
                        <span className="text-[13px] font-[700] text-[#0A0A0A]">{course.rating || 'N/A'}</span>
                      </div>
                      <div className="flex items-center text-[#71717A]">
                        <span className="text-[13px] font-[500]">({course.reviews || course.students || '0'})</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[16px] sm:text-xl font-[800] text-[#E11D48] tracking-tight">{typeof course.price === 'number' ? `₹${course.price}` : course.price}</span>
                    </div>
                  </div>
                </div>
              )))}
            </div>
          </div>
        </div>
        )}

        {activeNav === 'AllCategories' && (
          <motion.div 
            className={navWithAnimation ? "" : "animate-fade-in"}
            initial={navWithAnimation ? { opacity: 0, y: 30, scale: 0.98 } : { opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <button 
                onClick={() => setActiveNav('Home')} 
                className="p-[6px] -ml-[6px] text-[#0A0A0A] hover:bg-[#F4F4F5] rounded-full transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
              </button>
              <h2 className="text-[22px] sm:text-2xl font-[800] text-[#0A0A0A] tracking-tight">All Categories</h2>
              <div className="w-[36px]" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {categories.map((cat, i) => (
                <div key={i} onClick={() => navigateToCourses(true, cat.name.replace('\n', ' '))} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col items-center justify-center min-h-[140px] group">
                  <div className={`w-[72px] h-[72px] md:w-[90px] md:h-[90px] rounded-[22px] ${cat.color} flex items-center justify-center mb-3 group-hover:scale-105 transition-all duration-300`}>
                    {cat.icon}
                  </div>
                  <span className="text-[14px] md:text-base font-[700] text-[#18181B] leading-[1.25] text-center tracking-tight px-1 whitespace-pre-line">
                    {cat.name}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

          {activeNav === 'Courses' && (
            <motion.div 
              className={navWithAnimation ? "" : "animate-fade-in"}
              initial={navWithAnimation ? { opacity: 0, y: 30, scale: 0.98 } : { opacity: 1, y: 0, scale: 1 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <button 
                  onClick={() => setActiveNav('Home')} 
                  className="p-[6px] -ml-[6px] text-[#0A0A0A] hover:bg-[#F4F4F5] rounded-full transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
                </button>
                <h2 className="text-[22px] sm:text-2xl font-[800] text-[#0A0A0A] tracking-tight">All Courses</h2>
                <button className="p-[6px] -mr-[6px] text-[#0A0A0A] hover:bg-[#F4F4F5] rounded-full transition-colors cursor-pointer">
                  <Search className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
                </button>
              </div>

              {/* Categories Scroll */}
              <div className="flex overflow-x-auto hide-scrollbar gap-[10px] mb-8 pb-2 -mx-5 px-5 md:mx-0 md:px-0">
                {filterCategories.map(cat => (
                   <button 
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-[22px] py-[10px] rounded-full whitespace-nowrap text-[15px] font-[700] transition-all cursor-pointer ${
                         activeCategory === cat 
                         ? 'bg-gradient-to-r from-[#3C22F2] to-[#2914DF] text-white shadow-md shadow-blue-500/20' 
                         : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
                      }`}
                   >
                     {cat}
                   </button>
                ))}
              </div>

              {/* Course Cards List */}
              <div className="grid grid-cols-1 gap-[18px]">
                {coursesLoading ? (
                   [1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="animate-pulse bg-white rounded-[22px] border border-[#F4F4F5] p-[14px] flex flex-row items-center gap-[16px]">
                         <div className="w-[125px] sm:w-[180px] shrink-0 aspect-[16/9] bg-slate-200 rounded-[14px]"></div>
                         <div className="flex-1 flex flex-col justify-between py-1 h-full w-full">
                            <div className="w-full h-5 bg-slate-200 rounded-md mb-3"></div>
                            <div className="w-[60%] h-4 bg-slate-200 rounded-md mb-3"></div>
                            <div className="w-[40%] h-5 bg-slate-200 rounded-md"></div>
                         </div>
                      </div>
                   ))
                ) : (
                  fetchedCourses
                    .filter(c => (activeCategory === 'All' || c.category === activeCategory) && c.status !== 'Inactive')
                    .map((course, i) => (
                    <div key={i} onClick={() => setSelectedCourse(course as any)} className="bg-white rounded-[22px] border border-[#F4F4F5] shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.04)] transition-all cursor-pointer overflow-hidden p-[14px] flex flex-row items-center gap-[16px] group">
                    <div className="w-[125px] sm:w-[180px] shrink-0 aspect-[16/9] relative overflow-hidden bg-slate-100 rounded-[14px]">
                       <img 
                         src={course.image || course.imageStr} 
                         alt={course.title} 
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                       />
                    </div>
                    <div className="flex-1 flex flex-col justify-center py-1 h-full">
                      <h4 className="font-[800] text-[#0A0A0A] text-[15px] sm:text-[17px] leading-[1.3] mb-[10px] whitespace-pre-line tracking-tight">
                        {course.title}
                      </h4>
                      <div className="flex items-center space-x-[12px] mb-[12px]">
                        <div className="flex items-center space-x-[6px]">
                          <Star className="w-[14px] h-[14px] text-[#FBA61B] fill-current" />
                          <span className="text-[13px] font-[700] text-[#0A0A0A]">{course.rating || 'N/A'}</span>
                        </div>
                        <div className="flex items-center text-[#71717A]">
                          <span className="text-[13px] font-[500]">({course.reviews || course.students || '0'})</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-auto">
                        <span className="text-[16px] sm:text-lg font-[800] text-[#E11D48] tracking-tight">{typeof course.price === 'number' ? `₹${course.price}` : course.price}</span>
                      </div>
                    </div>
                  </div>
                )))}
              </div>
            </motion.div>
          )}

          {activeNav === 'My Learning' && (
            <div className={`animate-fade-in flex flex-col ${purchasedCourses.length === 0 ? 'items-center justify-center mt-20 md:mt-32 text-center h-full' : 'mt-8'}`}>
              {purchasedCourses.length === 0 ? (
                <>
                  <div className="w-[100px] h-[100px] bg-[#F2F4FD] rounded-full flex items-center justify-center mb-6">
                    <BookOpen className="w-12 h-12 text-[#3C3DFB] stroke-[1.5]" />
                  </div>
                  <h2 className="text-[24px] md:text-3xl font-[800] text-[#0A0A0A] tracking-tight mb-2">
                    No Courses Yet
                  </h2>
                  <p className="text-[#71717A] text-[15px] md:text-base max-w-[300px] font-[500] mb-8 leading-relaxed">
                    You haven't enrolled in any courses yet. Explore our catalog to start your learning journey.
                  </p>
                  <button 
                    onClick={() => {
                      setNavWithAnimation(false);
                      setActiveNav('Courses');
                    }}
                    className="bg-gradient-to-r from-[#3C22F2] to-[#2914DF] text-white px-8 py-3.5 rounded-[16px] font-[700] text-[15px] shadow-lg shadow-blue-500/20 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Explore Courses
                  </button>
                </>
              ) : (
                <div className="w-full">
                  <h2 className="text-2xl font-bold mb-6 text-slate-800 tracking-tight">My Courses</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {purchasedCourses.map((course, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => setPlayingCourse(course)}
                        className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col"
                      >
                        <div className="w-full h-[180px] bg-[#F2F4FD] rounded-2xl flex items-center justify-center mb-4 overflow-hidden relative">
                           {(course.image || course.imageStr || course.thumbnailUrl) ? (
                             <img src={course.image || course.imageStr || course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                           ) : (
                             <BookOpen className="w-16 h-16 text-[#3C3DFB] opacity-50" />
                           )}
                           <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                             <div className="bg-white text-black font-bold py-2 px-4 rounded-full flex items-center shadow-lg">
                               <Play className="w-4 h-4 mr-1"/> Resume
                             </div>
                           </div>
                        </div>
                        <h3 className="font-bold text-lg text-[#0A0A0A] leading-snug mb-1 line-clamp-2">{course.title}</h3>
                        <p className={`text-[#52525B] text-sm ${completedCourses.includes(course.id) ? 'mt-1 mb-2' : 'mt-auto'}`}>Instructor: {course.instructor}</p>
                        {completedCourses.includes(course.id) && (
                          <div className="w-full bg-green-100 text-green-700 font-bold py-1.5 px-3 rounded-lg text-center text-[13px] mt-auto shadow-sm">
                            🎓 Course Successfully !
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeNav === 'Wishlist' && (
            <div className={`animate-fade-in flex flex-col w-full mt-8`}>
              <div className="flex items-center space-x-3 mb-8">
                <button 
                  onClick={() => setActiveNav('Courses')}
                  className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-600"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <h2 className="text-[28px] font-bold text-[#0A0A0A] tracking-tight">My Wishlist</h2>
              </div>
              {wishlistCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center mt-12 md:mt-20 text-center h-full">
                  <div className="w-[120px] h-[120px] bg-[#F4F4F5] rounded-full flex items-center justify-center mb-6">
                    <Heart className="w-[60px] h-[60px] text-[#A1A1AA]" />
                  </div>
                  <h2 className="text-2xl font-[800] text-[#0A0A0A] tracking-tight mb-2">Your wishlist is empty</h2>
                  <p className="text-[#71717A] text-[15px] font-[500] max-w-[280px]">
                    Looks like you haven't saved any courses yet.
                  </p>
                  <button onClick={() => setActiveNav('Courses')} className="mt-8 px-8 py-3.5 bg-[#4F2DE3] text-white rounded-xl font-bold tracking-tight shadow-md shadow-indigo-500/20 active:scale-95 transition-all">
                    Explore Courses
                  </button>
                </div>
              ) : (
                <div className="w-full">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {wishlistCourses.map((course, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => setSelectedCourse(course)}
                        className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col"
                      >
                       <div className="w-full h-[180px] bg-[#F2F4FD] rounded-2xl flex items-center justify-center mb-4 overflow-hidden relative">
                           {(course.image || course.imageStr || course.thumbnailUrl) ? (
                             <img src={course.image || course.imageStr || course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                           ) : (
                             <BookOpen className="w-16 h-16 text-[#3C3DFB] opacity-50" />
                           )}
                           <div className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full p-2 text-red-500 shadow-sm z-10">
                              <Heart className="w-5 h-5 fill-current" />
                           </div>
                           <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                             <div className="bg-white text-black font-bold py-2 px-4 rounded-full flex items-center shadow-lg">
                               View Course
                             </div>
                           </div>
                        </div>
                        <h3 className="font-bold text-lg text-[#0A0A0A] leading-snug mb-1 line-clamp-2">{course.title}</h3>
                        <p className="text-[#52525B] text-sm mt-auto">Instructor: {course.instructor}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeNav === 'Profile' && (
            <UserProfileScreen userName={userName} userEmail={userEmail} purchasedCourses={purchasedCourses} wishlistCourses={wishlistCourses} onNavigate={setActiveNav} onLogout={onSignOut} />
          )}

        </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION FIXED TO MATCH REFERENCE */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#FCFCFC]/90 backdrop-blur-xl z-50 px-2 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-3 shadow-[0_-2px_20px_rgba(0,0,0,0.04)] flex items-center justify-around md:justify-center md:gap-[60px] border-t border-[#F8F8F8]">
        {navItems.map((item) => (
          <button
            key={item.name}
            onClick={() => {
              if (item.name === 'Home') {
                const count = adminClickCount + 1;
                setAdminClickCount(count);
                if (count >= 5) {
                  setShowAdmin(true);
                  setAdminClickCount(0);
                }
              } else {
                setAdminClickCount(0);
              }
              setNavWithAnimation(false);
              setActiveNav(item.name);
            }}
            className={`flex flex-col items-center justify-center min-w-[64px] transition-colors cursor-pointer py-1 ${
              activeNav === item.name ? 'text-[#3B28ED]' : 'text-[#A1A1AA] hover:text-[#71717A]'
            }`}
          >
            <div className="mb-[6px] relative">
               {item.icon}
               <span 
                 className={`absolute -bottom-[8px] left-1/2 -translate-x-1/2 h-1 rounded-full bg-[#3B28ED] transition-all duration-300 ${
                   activeNav === item.name ? 'w-1' : 'w-0 opacity-0'
                 }`} 
               />
            </div>
            <span className={`text-[11px] font-[700] tracking-tight ${activeNav === item.name ? 'text-[#3B28ED]' : 'text-[#A1A1AA]'}`}>
              {item.name}
            </span>
          </button>
        ))}
      </nav>

    </div>
  );
}
