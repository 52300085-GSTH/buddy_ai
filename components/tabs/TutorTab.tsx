"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Paperclip, Loader2 } from "lucide-react";
import { Gap } from "../../types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface TutorTabProps {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  materialsText: string;
  gaps: Gap[];
}

export const TutorTab: React.FC<TutorTabProps> = ({ messages, setMessages, materialsText, gaps }) => {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          materialsText,
          gaps
        })
      });

      const data = await res.json();
      if (data.content) {
        setMessages(prev => [...prev, { role: "assistant", content: data.content }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Xin lỗi, tôi gặp sự cố khi kết nối với não bộ AI. Vui lòng thử lại sau." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col relative h-[calc(100vh-64px)] w-full bg-gray-50/50">
      <section className="flex-grow flex flex-col px-8 pt-8 pb-32 max-w-5xl mx-auto w-full overflow-y-auto custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
              <Bot size={48} className="text-[#006699] opacity-20" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-800">StudyBuddy AI Tutor</h3>
              <p className="text-sm max-w-xs mx-auto">Hãy đặt câu hỏi về tài liệu học tập của bạn. Tôi sẽ giải đáp dựa trên nội dung bạn đã tải lên!</p>
            </div>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'gap-4'} mb-8 animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            {msg.role === 'assistant' && (
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex-shrink-0 flex items-center justify-center shadow-md">
                <Bot size={20} className="text-white" />
              </div>
            )}
            <div className={`${msg.role === 'user' ? 'bg-[#006699] text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100'} p-4 rounded-xl shadow-sm max-w-2xl`}>
              {msg.role === 'assistant' && <h2 className="text-[10px] font-bold text-[#006699] mb-2 uppercase tracking-widest">StudyBuddy AI</h2>}
              <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-4 mb-8">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex-shrink-0 flex items-center justify-center shadow-md animate-pulse">
              <Bot size={20} className="text-white" />
            </div>
            <div className="bg-white text-gray-800 border border-gray-100 p-4 rounded-xl shadow-sm flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-[#006699]" />
              <span className="text-xs font-bold text-gray-400">AI đang suy nghĩ...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </section>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-gray-50 via-gray-50/95 to-transparent z-40">
        <div className="max-w-4xl mx-auto bg-white shadow-2xl shadow-blue-900/5 border border-gray-200 rounded-2xl p-2 flex items-end gap-3 ring-1 ring-black/5">
          <button className="p-3 text-gray-400 hover:text-[#006699] transition-colors rounded-full hover:bg-blue-50">
            <Paperclip size={20} />
          </button>
          <div className="flex-grow">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm py-3 resize-none max-h-32 min-h-[48px] text-gray-800" 
              placeholder="Hỏi bất cứ điều gì về tài liệu của bạn..."
              disabled={isLoading}
            ></textarea>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className={`p-3 w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-md active:scale-95 ${isLoading || !input.trim() ? 'bg-gray-100 text-gray-400' : 'bg-[#006699] text-white hover:bg-[#004d75] shadow-[#006699]/30'}`}
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
        </div>
        <p className="text-center text-[10px] text-gray-400 mt-4">StudyBuddy AI có thể mắc lỗi. Hãy kiểm tra các thông tin quan trọng.</p>
      </div>
    </div>
  );
};
