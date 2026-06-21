import React, { useState } from 'react';
import { ArrowLeft, MoreVertical, Play, Pause, SkipForward, Headphones, Subtitles, Settings, Maximize } from 'lucide-react';
import { Course } from '../types';

interface CoursePlayerProps {
  course: Course;
  isCompleted?: boolean;
  onToggleComplete?: () => void;
  onBack: () => void;
}

export default function CoursePlayerScreen({ course, isCompleted, onToggleComplete, onBack }: CoursePlayerProps) {
  const [activeTab, setActiveTab] = useState<'Description' | 'Notes'>('Description');
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="bg-[#0A0A10] min-h-screen text-white font-sans flex flex-col">
      {/* Top Header */}
      <div className="flex items-center justify-between px-4 py-4 mt-2">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <div className="flex-1 px-4">
          <h1 className="text-lg font-bold leading-tight whitespace-pre-wrap line-clamp-2">
            {course.title.replace('\n', ' ')}
          </h1>
        </div>
        <button className="p-2 -mr-2 rounded-full hover:bg-white/10 transition">
          <MoreVertical className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Video Player */}
      <div className="px-4 mb-6 relative">
        <div className="bg-[#050C25] rounded-3xl overflow-hidden aspect-video relative flex flex-col justify-end ring-1 ring-white/5 shadow-2xl">
          {/* Mock Video Content */}
          <div className="absolute inset-0 flex items-center justify-center p-0">
             <div className="w-full h-full relative bg-black">
                {course.videoUrl ? (
                  <iframe 
                    src={course.videoUrl.includes('vimeo.com') ? (course.videoUrl.includes('player.vimeo.com') ? course.videoUrl : `https://player.vimeo.com/video/${course.videoUrl.split('/').pop()}`) : course.videoUrl} 
                    className="absolute inset-0 w-full h-full"
                    frameBorder="0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {(course.image || course.imageStr) ? (
                      <img src={course.image || course.imageStr} alt={course.title} className="w-full h-full object-cover opacity-60" />
                    ) : (
                      <div className="text-white/40 text-center flex flex-col items-center">
                        <Play className="w-16 h-16 mb-2" />
                        <span className="font-medium tracking-wide text-sm">Course Content</span>
                      </div>
                    )}
                  </div>
                )}
             </div>
          </div>
          
          {/* Controls Overlay */}
          {!course.videoUrl && (
            <div className="relative z-10 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
              {/* Progress bar */}
              <div className="w-full h-1.5 bg-white/20 rounded-full mb-4 relative cursor-pointer group">
                 <div className="absolute top-0 left-0 h-full w-[45%] bg-[#7C3AED] rounded-full"></div>
                 <div className="absolute top-1/2 left-[45%] -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow hidden group-hover:block transition-all shadow-[#7C3AED]"></div>
              </div>

              <div className="flex justify-between items-center text-white/90">
                 <div className="flex items-center space-x-5">
                    <button onClick={() => setIsPlaying(!isPlaying)} className="hover:text-white transition">
                      {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                    </button>
                    <button className="hover:text-white transition">
                      <SkipForward className="w-6 h-6 fill-current" />
                    </button>
                    <button className="hover:text-white transition hidden sm:block">
                      <Headphones className="w-6 h-6" />
                    </button>
                 </div>
                 <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium tracking-wide">06:15 / 12:30</span>
                 </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Title */}
      <div className="px-5 mb-6">
        <h2 className="text-[22px] font-bold text-[#FACC15] tracking-tight">Successfully Unlocked</h2>
      </div>

      {/* Tabs */}
      <div className="px-5 border-b border-white/10 flex space-x-8 mb-6">
        <button 
          onClick={() => setActiveTab('Description')}
          className={`pb-3 font-semibold text-[16px] transition-colors relative ${activeTab === 'Description' ? 'text-white' : 'text-slate-400'}`}
        >
          Description
          {activeTab === 'Description' && (
            <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#FACC15] rounded-t-full"></div>
          )}
        </button>
        <button 
           onClick={() => setActiveTab('Notes')}
           className={`pb-3 font-semibold text-[16px] transition-colors relative ${activeTab === 'Notes' ? 'text-white' : 'text-slate-400'}`}
        >
          Notes
          {activeTab === 'Notes' && (
            <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#FACC15] rounded-t-full"></div>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="px-5 flex-1 overflow-y-auto mb-28">
        {activeTab === 'Description' && (
          <div className="text-white font-medium text-[16px] leading-[1.6]">
            {course.overview ? (
               <p className="whitespace-pre-wrap">{course.overview}</p>
            ) : (
              <p>In this lesson, you will learn about the course contents.</p>
            )}
          </div>
        )}
        {activeTab === 'Notes' && (
          <div className="text-slate-300 text-[16px] leading-[1.6]">
            <p className="opacity-70 italic">No notes added yet.</p>
          </div>
        )}
      </div>

      {/* Bottom Button fixed to bottom */}
      <div className="fixed bottom-0 left-0 w-full p-5 bg-gradient-to-t from-[#0A0A10] via-[#0A0A10] to-transparent">
         <button 
           onClick={onToggleComplete}
           className={`w-full transition-colors text-white py-[18px] rounded-[16px] font-bold text-[18px] ${isCompleted ? 'bg-green-500 hover:bg-green-600 shadow-[0_4px_20px_rgba(34,197,94,0.3)]' : 'bg-[#6D28D9] hover:bg-[#5B21B6] shadow-[0_4px_20px_rgba(109,40,217,0.3)]'}`}
         >
           {isCompleted ? '🎓 Course Successfully !' : 'Mark as Complete'}
         </button>
      </div>
    </div>
  );
}
