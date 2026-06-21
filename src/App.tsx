import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import WelcomeScreen from './components/WelcomeScreen';
import Dashboard from './components/Dashboard';
import BackgroundParticles from './components/BackgroundParticles';
import { AuthState } from './types';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('Welcome');
  const [userEmail, setUserEmail] = useState<string>("ashishrshinde12@gmail.com");
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserEmail(user.email || '');
        if (user.displayName) {
          setUserName(user.displayName);
        }
        
        // Save user to Firestore to display in Admin
        if (user.email) {
          try {
            const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
            const { db } = await import('./firebase');
            await setDoc(doc(db, 'users', user.email), {
               email: user.email,
               displayName: user.displayName || 'User',
               photoURL: user.photoURL || '',
               lastLogin: serverTimestamp()
            }, { merge: true });
          } catch(e) {
             console.error("Failed to save user login", e);
          }
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = () => {
    import('firebase/auth').then(({ signOut }) => {
      signOut(auth).catch(console.error);
    });
    setAuthState('Welcome');
    setUserEmail('');
    setUserName('');
  };

  const handleSelectAuthFromWelcome = (state: AuthState) => {
    setAuthState(state);
  };


  return (
    <div className={`relative h-[100dvh] w-full ${authState === 'Welcome' ? 'bg-[#030308] flex items-center justify-center px-4' : 'bg-[#FCFCFC] flex flex-col'} font-sans antialiased overflow-hidden`}>
      
      {/* Premium glowing background dots */}
      {authState === 'Welcome' && <BackgroundParticles />}

      {/* Dynamic body router */}
      <div className={`w-full h-full z-10 relative ${authState === 'Welcome' ? 'flex flex-col items-center justify-center' : ''}`}>
        <AnimatePresence mode="wait">
          {authState === 'Welcome' ? (
            <motion.div
              key="welcome-card"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-[360px] flex flex-col items-center"
            >
              <WelcomeScreen onSelectAuth={handleSelectAuthFromWelcome} />
            </motion.div>
          ) : (
            <motion.div
              key="dashboard-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="w-full h-full"
            >
              <Dashboard 
                onSignOut={handleSignOut}
                userEmail={userEmail}
                userNameRaw={userName}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
