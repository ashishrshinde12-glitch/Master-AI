import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, Languages, ArrowLeft } from 'lucide-react';

interface SupportAgentProps {
  onBack?: () => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function SupportAgent({ onBack }: SupportAgentProps) {
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Marathi' | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, language]);

  const handleLanguageSelect = (lang: 'English' | 'Hindi' | 'Marathi') => {
    setLanguage(lang);
    
    // Add welcome message in selected language
    let welcomeMsg = '';
    if (lang === 'English') {
      welcomeMsg = 'How can I help you regarding the Master AI app today?';
    } else if (lang === 'Hindi') {
      welcomeMsg = 'मैं आज Master AI ऐप के संबंध में आपकी कैसे मदद कर सकता हूँ?';
    } else if (lang === 'Marathi') {
      welcomeMsg = 'मी आज Master AI अॅपबाबत तुमची कशी मदत करू शकतो?';
    }
    
    setMessages([{ role: 'model', text: welcomeMsg }]);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !language) return;

    const userMsg = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/support-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: messages,
          language: language
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'model', text: data.reply }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, an error occurred. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!language) {
    return (
      <div className="flex flex-col h-full bg-slate-50 relative pb-[100px] justify-center items-center">
        {onBack && (
            <button 
                onClick={onBack} 
                className="absolute top-4 left-4 p-2 text-slate-800 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
            >
                <ArrowLeft className="w-6 h-6" />
            </button>
        )}
        <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-slate-100 max-w-[400px] w-full mx-4 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Languages className="w-8 h-8 text-[#3C22F2]" />
            </div>
            
            <p className="text-slate-800 font-medium mb-2 leading-relaxed">
              Master AI में आपका स्वागत है। कृपया अपनी भाषा चुनें: हिंदी | English | मराठी
            </p>
            <p className="text-slate-800 font-medium mb-2 leading-relaxed">
              Welcome to Master AI. Please select your language: Hindi | English | Marathi
            </p>
            <p className="text-slate-800 font-medium mb-6 leading-relaxed">
              Master AI मध्ये आपले स्वागत आहे. कृपया आपली भाषा निवडा: हिंदी | English | मराठी
            </p>

            <div className="space-y-3">
                <button 
                  onClick={() => handleLanguageSelect('Hindi')}
                  className="w-full py-3 px-6 bg-[#FAFAFA] border border-[#E4E4E7] hover:border-[#3C22F2] hover:bg-blue-50 text-slate-800 font-semibold rounded-xl transition-all"
                >
                  हिंदी
                </button>
                <button 
                  onClick={() => handleLanguageSelect('English')}
                  className="w-full py-3 px-6 bg-[#FAFAFA] border border-[#E4E4E7] hover:border-[#3C22F2] hover:bg-blue-50 text-slate-800 font-semibold rounded-xl transition-all"
                >
                  English
                </button>
                <button 
                  onClick={() => handleLanguageSelect('Marathi')}
                  className="w-full py-3 px-6 bg-[#FAFAFA] border border-[#E4E4E7] hover:border-[#3C22F2] hover:bg-blue-50 text-slate-800 font-semibold rounded-xl transition-all"
                >
                  मराठी
                </button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 relative pb-[100px]">
      {/* Header */}
      <div className="flex items-center px-4 py-4 bg-white shadow-sm border-b border-slate-100 sticky top-0 z-10">
        {onBack && (
          <button 
            onClick={onBack} 
            className="p-[6px] -ml-[6px] text-slate-800 hover:bg-slate-100 rounded-full transition-colors cursor-pointer mr-2"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
          </button>
        )}
        <div className="w-10 h-10 bg-gradient-to-r from-[#3C22F2] to-[#2914DF] rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
        </div>
        <div className="ml-3">
            <h2 className="text-[16px] font-[800] text-slate-800 tracking-tight leading-tight">Master AI Assistant</h2>
            <p className="text-xs text-green-600 font-medium flex items-center">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 inline-block"></span>
                Online
            </p>
        </div>
        <button 
            onClick={() => setLanguage(null)}
            className="ml-auto text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
        >
            <Languages className="w-3.5 h-3.5 mr-1.5" />
            Language
        </button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-100 ml-2' : 'bg-gradient-to-r from-[#3C22F2] to-[#2914DF] mr-2'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-700" /> : <Bot className="w-4 h-4 text-white" />}
              </div>
              <div className={`px-4 py-3 rounded-[20px] text-[15px] leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-slate-800 text-white rounded-tr-sm' 
                  : 'bg-white text-slate-800 border border-slate-100 rounded-tl-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex flex-row max-w-[85%]">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-r from-[#3C22F2] to-[#2914DF] mr-2">
                 <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="px-5 py-4 rounded-[20px] bg-white border border-slate-100 rounded-tl-sm shadow-sm flex items-center space-x-1.5">
                 <div className="w-1.5 h-1.5 bg-[#3C22F2] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-1.5 h-1.5 bg-[#3C22F2] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-1.5 h-1.5 bg-[#3C22F2] rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100 shadow-[0_-4px_20px_rgba(0,0,0,0.02)] relative z-20">
        <div className="flex items-center space-x-2">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type your message..."
            className="flex-1 bg-[#F4F4F5] border border-transparent focus:border-blue-500 focus:bg-white text-slate-800 rounded-[20px] py-3.5 px-5 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all font-medium placeholder:text-slate-400"
          />
          <button 
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className="w-12 h-12 bg-gradient-to-br from-[#3C22F2] to-[#2914DF] rounded-full flex items-center justify-center disabled:opacity-50 transition-opacity flex-shrink-0 shadow-md shadow-blue-500/20"
          >
            <Send className="w-5 h-5 text-white ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
