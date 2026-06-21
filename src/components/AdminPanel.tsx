import React, { useState, useEffect } from 'react';
import { collection, doc, setDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Course } from '../types';
import { ChevronLeft, Plus, Edit, Trash2, Users, FileText, Award, Gift } from 'lucide-react';

interface AdminPanelProps {
  onBack: () => void;
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'courses' | 'users' | 'purchases' | 'grant_access'>('courses');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  // Course form state
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  
  // Grant Access state
  const [accessEmail, setAccessEmail] = useState('');
  const [accessCourseId, setAccessCourseId] = useState('');
  const [accessLoading, setAccessLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);
  const [courseSearch, setCourseSearch] = useState('');
  const [courseCategory, setCourseCategory] = useState('All');
  const [userSearch, setUserSearch] = useState('');

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    if (isAuthenticated) {
      const unsubCourses = onSnapshot(collection(db, 'courses'), (snapshot) => {
        setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Course[]);
      }, (error) => console.error("Error listening to courses:", error));

      const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        setUsers(snapshot.docs.map(doc => doc.data()));
      }, (error) => console.error("Error listening to users:", error));

      const unsubPurchases = onSnapshot(collection(db, 'purchases'), (snapshot) => {
        setPurchases(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, (error) => console.error("Error listening to purchases:", error));

      return () => {
        unsubCourses();
        unsubUsers();
        unsubPurchases();
      };
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    if (password === 'Ashish12') {
      setIsAuthenticated(true);
      showNotification('Login successful', 'success');
    } else {
      alert('Incorrect Password');
    }
  };

  const handleSeedInitialCourses = async () => {
    setLoading(true);
    try {
      const defaultCourses = [
        {
          id: 'course-1',
          title: 'Complete Web\nDevelopment Bootcamp',
          rating: '4.8',
          reviews: '12.5k',
          price: 499,
          originalPrice: 1999,
          discount: '75% OFF',
          image: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=300&auto=format&fit=crop',
          instructor: 'Admin',
          category: 'Web Dev',
          overview: 'The complete web development bootcamp covers everything you need to know to become a full-stack web developer. You will learn HTML, CSS, JavaScript, React, Node.js, and much more.',
          sections: []
        },
        {
          id: 'course-2',
          title: 'Android App\nDevelopment Mastery',
          rating: '4.7',
          reviews: '8.7k',
          price: 599,
          originalPrice: 2499,
          discount: '76% OFF',
          image: 'https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?q=80&w=300&auto=format&fit=crop',
          instructor: 'Admin',
          category: 'App Dev',
          overview: 'Master Android app development using Kotlin and modern Android architecture. Build real-world apps and deploy them to the Google Play Store.',
          sections: []
        },
        {
          id: 'course-3',
          title: 'React JS - The Complete\nGuide',
          rating: '4.6',
          reviews: '7.3k',
          price: 499,
          originalPrice: 1999,
          discount: '75% OFF',
          image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=300&auto=format&fit=crop',
          instructor: 'Admin',
          category: 'Web Dev',
          overview: 'Dive deep into React. Learn Hooks, Redux, Next.js, Routing, and Animations to build highly interactive UIs.',
          sections: []
        },
        {
          id: 'course-4',
          title: 'Python Programming\nFor Beginners',
          rating: '4.8',
          reviews: '10.1k',
          price: 399,
          originalPrice: 1599,
          discount: '75% OFF',
          image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?q=80&w=300&auto=format&fit=crop',
          instructor: 'Admin',
          category: 'Hack Development',
          overview: 'Learn Python from scratch. Master data structures, object-oriented programming, and file handling.',
          sections: []
        }
      ];

      for (const course of defaultCourses) {
        await setDoc(doc(db, 'courses', course.id), course);
      }
      showNotification('Successfully seeded courses!', 'success');
    } catch (e) {
      console.error(e);
      showNotification('Error seeding courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    
    setLoading(true);
    try {
      const courseId = editingCourse.id || Date.now().toString();
      const courseRef = doc(db, 'courses', courseId);
      await setDoc(courseRef, { ...editingCourse, id: courseId }, { merge: true });
      setIsFormOpen(false);
      setEditingCourse(null);
      showNotification('Course saved successfully!', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Error saving course.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setCourseToDelete(id);
  };

  const confirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    try {
      await deleteDoc(doc(db, 'courses', courseToDelete));
      showNotification('Course deleted successfully.', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Error deleting course.', 'error');
    } finally {
      setCourseToDelete(null);
    }
  };

  const openNewCourseForm = () => {
    setEditingCourse({
      id: Date.now().toString(),
      title: '',
      image: '',
      instructor: 'Admin',
      videoUrl: '',
      duration: '',
      rating: 5,
      students: 0,
      price: 0,
      overview: '',
      category: 'All',
      sections: []
    });
    setIsFormOpen(true);
  };

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessEmail || !accessCourseId) {
        showNotification('Please enter email and select a course.', 'error');
        return;
    }
    setAccessLoading(true);
    try {
        const selectedCourse = courses.find(c => c.id === accessCourseId);
        if (!selectedCourse) throw new Error('Course not found');
        
        const purchaseId = `${accessEmail}_${selectedCourse.id}`;
        
        await setDoc(doc(db, 'purchases', purchaseId), {
            courseId: selectedCourse.id,
            userEmail: accessEmail.trim().toLowerCase(),
            courseName: selectedCourse.title,
            courseImage: selectedCourse.image || '',
            instructor: selectedCourse.instructor || 'Unknown',
            price: 0,
            accessGrantedByOwner: true,
            createdAt: new Date().toISOString()
        });
        
        showNotification(`Granted free access to ${accessEmail}`, 'success');
        setAccessEmail('');
        setAccessCourseId('');
    } catch (error) {
        console.error(error);
        showNotification('Error granting access.', 'error');
    } finally {
        setAccessLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-50 text-slate-900">
        <div className="w-full max-w-[400px] p-8 border border-slate-200 rounded-2xl bg-white shadow-lg">
          <h2 className="text-2xl font-bold mb-6 text-center">Admin Login</h2>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Admin Password"
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 mb-4 transition"
          />
          <button
            onClick={handleLogin}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl transition"
          >
            Login
          </button>
          <button onClick={onBack} className="w-full mt-4 text-slate-500 text-sm hover:text-slate-900 transition">Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#f8f9fa] text-slate-900 flex flex-col overflow-y-auto">
      <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
        <div className="flex justify-between items-center mb-8">
            <div className="flex items-center space-x-4">
                <button onClick={onBack} className="p-2 bg-white rounded-xl shadow-sm hover:bg-slate-50 text-slate-600 transition">
                <ChevronLeft className="w-6 h-6" />
                </button>
                <h1 className="text-2xl font-bold">Admin Panel</h1>
            </div>
            <button onClick={() => setIsAuthenticated(false)} className="text-sm font-medium text-slate-500 hover:text-slate-900 transition">Log out</button>
        </div>

        {notification && (
            <div className={`mb-6 p-4 rounded-xl flex items-center justify-center font-bold shadow-sm ${notification.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
               {notification.message}
            </div>
        )}
        
        <div className="flex space-x-3 mb-6 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 self-start">
            <button 
            onClick={() => setActiveTab('courses')}
            className={`px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-all ${activeTab === 'courses' ? 'bg-slate-900 text-white shadow-md' : 'bg-transparent text-slate-500 hover:text-slate-900'}`}
            >
            <FileText className="w-4 h-4" />
            <span>Manage Courses</span>
            </button>
            <button 
            onClick={() => setActiveTab('users')}
            className={`px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-all ${activeTab === 'users' ? 'bg-slate-900 text-white shadow-md' : 'bg-transparent text-slate-500 hover:text-slate-900'}`}
            >
            <Users className="w-4 h-4" />
            <span>Logged In Users</span>
            </button>
            <button 
            onClick={() => setActiveTab('purchases')}
            className={`px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-all ${activeTab === 'purchases' ? 'bg-slate-900 text-white shadow-md' : 'bg-transparent text-slate-500 hover:text-slate-900'}`}
            >
            <span className="font-sans">₹</span>
            <span>Purchases</span>
            </button>
            <button 
            onClick={() => setActiveTab('grant_access')}
            className={`px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-all ${activeTab === 'grant_access' ? 'bg-slate-900 text-white shadow-md' : 'bg-transparent text-slate-500 hover:text-slate-900'}`}
            >
            <Award className="w-4 h-4" />
            <span>Grant Access</span>
            </button>
        </div>

        {activeTab === 'users' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                <h2 className="text-xl font-bold flex items-center space-x-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    <span>User Accounts ({users.length})</span>
                </h2>
                <div className="relative w-full sm:w-auto">
                    <input 
                       type="text" 
                       placeholder="Search by name or email..." 
                       value={userSearch}
                       onChange={(e) => setUserSearch(e.target.value)}
                       className="w-full sm:w-64 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500 transition"
                    />
                </div>
            </div>
            <div id="usersListContainer" className="space-y-3">
                {users.filter(u => `${u.displayName || ''} ${u.email || ''}`.toLowerCase().includes(userSearch.toLowerCase())).map((user, i) => (
                <div key={i} className="p-4 border border-slate-100 rounded-xl flex flex-col md:flex-row justify-between items-center hover:bg-slate-50 transition gap-4">
                    <div className="flex items-center space-x-4 w-full md:w-auto">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold relative overflow-hidden shrink-0">
                        {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div className="font-bold text-slate-900">{user.displayName || 'Unnamed User'}</div>
                        <div className="text-slate-500 text-sm">{user.email}</div>
                    </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs text-slate-500">
                        <div className="bg-slate-100 px-3 py-1.5 rounded-full whitespace-nowrap">
                          <strong>Registered:</strong> {user.createdAt ? (user.createdAt.toDate ? user.createdAt.toDate().toLocaleString() : new Date(user.createdAt).toLocaleString()) : 'Unknown'}
                        </div>
                        <div className="text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full whitespace-nowrap">
                          <strong>Active:</strong> {user.lastLogin ? (user.lastLogin.toDate ? user.lastLogin.toDate().toLocaleString() : new Date(user.lastLogin).toLocaleString()) : 'Unknown'}
                        </div>
                        <button 
                            onClick={async () => {
                                const courseId = prompt("Enter Course ID to grant access to:");
                                if (courseId) {
                                    const purchaseId = `${user.email?.replace(/[^a-zA-Z0-9]/g, '_')}_${courseId}`;
                                    try {
                                        await setDoc(doc(db, 'purchases', purchaseId), {
                                            userEmail: user.email,
                                            courseId: courseId,
                                            courseTitle: 'Manually Granted Course',
                                            price: 0,
                                            purchasedAt: new Date().toISOString(),
                                            status: 'completed',
                                            accessMode: 'Lifetime'
                                        });
                                        showNotification('Course access granted successfully.', 'success');
                                    } catch (e) {
                                        showNotification('Error granting access', 'error');
                                    }
                                }
                            }}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                        >
                            Grant Course
                        </button>
                    </div>
                </div>
                ))}
                {users.length === 0 && <p className="text-slate-500 text-center py-6">No users logged in yet.</p>}
            </div>
            </div>
        )}

        {activeTab === 'purchases' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold flex items-center space-x-2">
                    <span className="text-green-600 font-sans">₹</span>
                    <span>Purchase History ({purchases.length})</span>
                </h2>
                <div className="text-sm font-bold bg-green-50 text-green-700 px-4 py-2 rounded-lg">
                    Total Sales: ₹{purchases.reduce((acc, curr) => acc + (Number(curr.price) || 0), 0).toLocaleString()}
                </div>
            </div>
            <div className="space-y-3">
                {purchases.map((purchase, i) => (
                <div key={i} className="p-4 border border-slate-100 rounded-xl flex flex-col sm:flex-row justify-between items-center hover:bg-slate-50 transition">
                    <div className="flex items-center space-x-4 w-full sm:w-auto">
                        <div>
                            <div className="font-bold text-slate-900">{purchase.courseTitle || 'Unknown Course'}</div>
                            <div className="text-slate-500 text-sm">Buyer: {purchase.userEmail}</div>
                        </div>
                    </div>
                    <div className="flex space-x-4 items-center w-full sm:w-auto mt-3 sm:mt-0">
                        <div className="text-right">
                           <div className="font-bold text-green-600">{typeof purchase.price === 'number' ? `₹${purchase.price}` : purchase.price}</div>
                           <div className="text-xs text-slate-500">Status: {purchase.status || 'completed'}</div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                            <div className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
                               {purchase.purchasedAt ? new Date(purchase.purchasedAt).toLocaleString() : 'N/A'}
                            </div>
                            <button
                               onClick={async () => {
                                   if (window.confirm("Revoke access for this user?")) {
                                       try {
                                           await deleteDoc(doc(db, 'purchases', purchase.id));
                                           showNotification("Access revoked.", 'success');
                                       } catch (e) {
                                           showNotification("Error revoking access", 'error');
                                       }
                                   }
                               }}
                               className="text-[11px] text-red-500 hover:text-red-700 hover:underline font-bold"
                            >
                               Revoke Access
                            </button>
                        </div>
                    </div>
                </div>
                ))}
                {purchases.length === 0 && <p className="text-slate-500 text-center py-6">No purchases made yet.</p>}
            </div>
            </div>
        )}

        {activeTab === 'grant_access' && (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 max-w-2xl mx-auto">
                <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                        <Gift className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Grant Free Access</h2>
                        <p className="text-slate-500 text-sm">Provide full access to a specific course for any user.</p>
                    </div>
                </div>

                <form onSubmit={handleGrantAccess} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">User Email Address</label>
                        <input 
                            required
                            type="email" 
                            value={accessEmail} 
                            onChange={e => setAccessEmail(e.target.value)}
                            className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                            placeholder="e.g. user@gmail.com"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Select Course</label>
                        <select 
                            required
                            value={accessCourseId} 
                            onChange={e => setAccessCourseId(e.target.value)}
                            className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        >
                            <option value="" disabled>-- Select a course to grant --</option>
                            {courses.map(c => (
                                <option key={c.id} value={c.id}>{c.title}</option>
                            ))}
                        </select>
                    </div>

                    <button 
                        type="submit" 
                        disabled={accessLoading}
                        className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl disabled:opacity-70 hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
                    >
                        {accessLoading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <Award className="w-5 h-5" />
                                <span>Grant Free Access Now</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        )}

        {activeTab === 'courses' && (
            <div className="space-y-6">
            {!isFormOpen ? (
                <>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex gap-3 w-full sm:w-auto">
                    <button 
                        onClick={openNewCourseForm}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-sm"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Add New Course</span>
                    </button>
                    {courses.length === 0 && (
                      <button 
                          onClick={handleSeedInitialCourses}
                          disabled={loading}
                          className="flex items-center space-x-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-bold hover:bg-slate-800 transition shadow-sm disabled:opacity-50"
                      >
                          <span>Load Default Website Courses</span>
                      </button>
                    )}
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                     <input 
                       type="text" 
                       placeholder="Search courses..." 
                       value={courseSearch}
                       onChange={e => setCourseSearch(e.target.value)}
                       className="p-3 border border-slate-200 rounded-xl outline-none focus:border-blue-500 min-w-[200px]"
                     />
                     <select 
                       value={courseCategory}
                       onChange={e => setCourseCategory(e.target.value)}
                       className="p-3 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                     >
                       <option value="All">All Categories</option>
                       {Array.from(new Set(courses.map(c => c.category || 'Uncategorized'))).filter(c => c !== 'All').map(c => (
                         <option key={c} value={c}>{c}</option>
                       ))}
                     </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses
                      .filter(course => courseCategory === 'All' || course.category === courseCategory)
                      .filter(course => course.title.toLowerCase().includes(courseSearch.toLowerCase()))
                      .map(course => (
                    <div key={course.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col transition hover:shadow-md">
                        <img src={course.image || 'https://via.placeholder.com/300?text=No+Image'} alt={course.title} className="w-full h-40 object-cover rounded-xl mb-4 bg-slate-100" />
                        <h3 className="font-bold text-lg leading-tight mb-2 text-slate-900">{course.title}</h3>
                        <div className="text-blue-600 font-extrabold mb-4 text-xl">₹{course.price}</div>
                        <div className="mt-auto flex space-x-2">
                        <button 
                            onClick={() => { setEditingCourse(course); setIsFormOpen(true); }}
                            className="flex-1 flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg font-bold transition-colors"
                        >
                            <Edit className="w-4 h-4" />
                            <span>Edit</span>
                        </button>
                        <button 
                            onClick={() => handleDeleteCourse(course.id)}
                            className="p-2.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                        </div>
                    </div>
                    ))}
                    {courses.length === 0 && !loading && (
                        <div className="col-span-full py-10 text-center text-slate-500 bg-white border border-slate-100 rounded-2xl shadow-sm">
                            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p>No courses found. Add your first course!</p>
                        </div>
                    )}
                </div>
                </>
            ) : (
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-slate-100 max-w-3xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">{editingCourse?.title ? 'Edit Course' : 'Create Course'}</h2>
                </div>
                <form onSubmit={handleSaveCourse} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Course Title</label>
                        <input 
                        required type="text" 
                        value={editingCourse?.title || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, title: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. Master AI in 30 Days"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Instructor Name</label>
                        <input 
                        required type="text" 
                        value={editingCourse?.instructor || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, instructor: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start col-span-1 md:col-span-2">
                        <label className="text-sm font-bold text-slate-700">Video URL (Vimeo)</label>
                        <input 
                        type="url" 
                        value={editingCourse?.videoUrl || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, videoUrl: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. https://player.vimeo.com/video/..."
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Category</label>
                        <input 
                        required type="text" 
                        value={editingCourse?.category || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, category: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. Hack Development"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Course Duration</label>
                        <input 
                        required type="text" 
                        value={editingCourse?.duration || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, duration: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. 15 hours"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Status</label>
                        <select 
                        value={editingCourse?.status || 'Active'} 
                        onChange={e => setEditingCourse({...editingCourse!, status: e.target.value as 'Active' | 'Inactive'})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start justify-center pt-6">
                        <label className="flex items-center space-x-3 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={editingCourse?.featured || false} 
                                onChange={e => setEditingCourse({...editingCourse!, featured: e.target.checked})}
                                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm font-bold text-slate-700">Featured Course Option</span>
                        </label>
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Price (₹)</label>
                        <input 
                        required type="number" 
                        value={editingCourse?.price || 0} 
                        onChange={e => setEditingCourse({...editingCourse!, price: Number(e.target.value)})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Original Price (₹)</label>
                        <input 
                        type="number" 
                        value={editingCourse?.originalPrice || 0} 
                        onChange={e => setEditingCourse({...editingCourse!, originalPrice: Number(e.target.value)})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Discount Text</label>
                        <input 
                        type="text" 
                        value={editingCourse?.discount || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, discount: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. 75% OFF"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Rating</label>
                        <input 
                        type="text" 
                        value={editingCourse?.rating || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, rating: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. 4.8"
                        />
                    </div>
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Students/Reviews</label>
                        <input 
                        type="text" 
                        value={editingCourse?.reviews || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, reviews: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white"
                        placeholder="e.g. 12.5k"
                        />
                    </div>
                    </div>
                    
                    <div className="space-y-1.5 flex flex-col items-start">
                        <label className="text-sm font-bold text-slate-700">Course Image Photo</label>
                        <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                    const img = new Image();
                                    img.onload = () => {
                                        const canvas = document.createElement('canvas');
                                        let width = img.width;
                                        let height = img.height;
                                        const maxDim = 800;
                                        if (width > height && width > maxDim) {
                                            height *= maxDim / width;
                                            width = maxDim;
                                        } else if (height > maxDim) {
                                            width *= maxDim / height;
                                            height = maxDim;
                                        }
                                        canvas.width = Math.round(width);
                                        canvas.height = Math.round(height);
                                        const ctx = canvas.getContext('2d');
                                        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                                        setEditingCourse({...editingCourse!, image: canvas.toDataURL('image/jpeg', 0.6)});
                                    };
                                    img.src = reader.result as string;
                                };
                                reader.readAsDataURL(file);
                            }
                        }}
                        className="w-full p-2.5 rounded-xl border border-slate-200 outline-none transition bg-slate-50 cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        {editingCourse?.image && (
                            <img src={editingCourse.image} alt="Preview" className="h-32 object-cover rounded-lg mt-3 border border-slate-200 shadow-sm" />
                        )}
                    </div>
                    
                    <div className="space-y-1.5 flex flex-col items-start col-span-1 md:col-span-2">
                    <label className="text-sm font-bold text-slate-700">Course Description</label>
                    <textarea 
                        required rows={3}
                        value={editingCourse?.overview || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, overview: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white resize-none"
                        placeholder="Write a clear description of what the course covers..."
                    />
                    </div>
                    
                    <div className="space-y-1.5 flex flex-col items-start col-span-1 md:col-span-2">
                    <label className="text-sm font-bold text-slate-700">Course Benefits (What you will learn - separate by commas)</label>
                    <textarea 
                        rows={3}
                        value={editingCourse?.benefits || ''} 
                        onChange={e => setEditingCourse({...editingCourse!, benefits: e.target.value})}
                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-slate-50 focus:bg-white resize-none"
                        placeholder="e.g. Build 5 modern apps, Master React, Become job ready..."
                    />
                    </div>

                    <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-100 col-span-1 md:col-span-2">
                    <div className="flex justify-between items-center mb-2">
                        <label className="font-bold text-slate-800">Course Sections</label>
                        <button 
                        type="button" 
                        onClick={() => setEditingCourse({...editingCourse!, sections: [...(editingCourse?.sections || []), { title: '', duration: '' }]})}
                        className="text-blue-600 font-bold text-sm px-3 py-1.5 bg-blue-100 hover:bg-blue-200 rounded-lg transition"
                        >
                        + Add Section
                        </button>
                    </div>
                    {(editingCourse?.sections || []).length === 0 && (
                        <p className="text-slate-500 text-sm italic">No sections added yet.</p>
                    )}
                    {(editingCourse?.sections || []).map((section, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 items-center bg-white p-2 rounded-xl shadow-sm border border-slate-100">
                        <input 
                            type="text" placeholder="Section Title (e.g. Introduction)"
                            value={section.title}
                            onChange={e => {
                            const newSecs = [...editingCourse!.sections];
                            newSecs[idx].title = e.target.value;
                            setEditingCourse({...editingCourse!, sections: newSecs});
                            }}
                            className="flex-1 w-full p-2.5 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm"
                        />
                        <input 
                            type="text" placeholder="Duration (e.g. 15 mins)"
                            value={section.duration}
                            onChange={e => {
                            const newSecs = [...editingCourse!.sections];
                            newSecs[idx].duration = e.target.value;
                            setEditingCourse({...editingCourse!, sections: newSecs});
                            }}
                            className="w-full sm:w-32 p-2.5 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm"
                        />
                        <button 
                            type="button" 
                            onClick={() => {
                            const newSecs = editingCourse!.sections.filter((_, i) => i !== idx);
                            setEditingCourse({...editingCourse!, sections: newSecs});
                            }}
                            className="p-2.5 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition w-full sm:w-auto flex justify-center"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                        </div>
                    ))}
                    </div>
                    
                    <div className="flex space-x-3 pt-6 border-t border-slate-100">
                    <button 
                        disabled={loading} type="submit" 
                        className="flex-1 bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 transition shadow-md disabled:opacity-70"
                    >
                        {loading ? 'Saving...' : 'Save Course'}
                    </button>
                    <button 
                        type="button" onClick={() => setIsFormOpen(false)}
                        className="px-6 py-3.5 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition"
                    >
                        Cancel
                    </button>
                    </div>
                </form>
                </div>
            )}
            </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {courseToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl shrink-0 border border-slate-100 shadow-2xl overflow-hidden w-full max-w-sm">
            <div className="p-6 pb-0 mb-4 items-center flex flex-col text-center">
              <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Delete Course?</h3>
              <p className="text-slate-500 text-sm">
                This action cannot be undone. Are you sure you want to permanently delete this course?
              </p>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => setCourseToDelete(null)}
                className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeleteCourse}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition shadow-md shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
