export type AuthState = 'Welcome' | 'AuthScreen' | 'PhoneInput' | 'OtpVerify' | 'GoogleLoading' | 'LoggedIn';

export interface UserProfile {
  name: string;
  email?: string;
  phone?: string;
  avatarUrl: string;
  enrolledCourses: string[];
  learningProgress: number; // percentage
  completedTasks: number;
}

export interface CourseModule {
  id: string;
  title: string;
  tagline: string;
  category: 'web' | 'app' | 'ai' | 'projects';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  iconName: string;
  lessonsCount: number;
  unlocked: boolean;
}

export interface Course {
  id?: string;
  title: string;
  rating: string | number;
  reviews?: string | number;
  price: string | number;
  originalPrice?: string | number;
  discount?: string;
  imageStr?: string;
  image?: string;
  videoUrl?: string;
  instructor?: string;
  duration?: string;
  students?: number;
  category?: string;
  overview?: string;
  sections?: { title: string; duration: string }[];
  benefits?: string;
  status?: 'Active' | 'Inactive';
  featured?: boolean;
}

declare global {
  interface Window {
    recaptchaVerifier: any;
    confirmationResult: any;
  }
}
