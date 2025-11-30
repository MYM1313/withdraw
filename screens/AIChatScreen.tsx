
import React, { useState, useRef, useEffect, useMemo, useCallback, useContext } from 'react';
import { ChatMessage } from '../types';
import { SendIcon } from '../components/icons/SendIcon';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { AIIcon } from '../components/icons/AIIcon';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { getChatResponse } from '../services/geminiService';
import { FinancialContext } from '../App';

// --- HELPER & UTILITY COMPONENTS ---

const CountUp: React.FC<{ end: number; duration?: number; prefix?: string; suffix?: string; decimals?: number; }> = ({ end, duration = 1000, prefix = "", suffix = "", decimals = 0 }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const endValue = end;
        if (start === endValue) return;
        let startTimestamp: number | null = null;
        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = progress * (endValue - start);
            setCount(parseFloat(current.toFixed(decimals)));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                setCount(endValue);
            }
        };
        window.requestAnimationFrame(step);
    }, [end, duration, decimals]);
    return <span>{prefix}{count.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
};

// --- INTERACTIVE EMBEDDED COMPONENT ---

const SIPAnalysis: React.FC = () => {
    const [sipAmount, setSipAmount] = useState(10000);
    const returnRate = 12;
    const period = 10;

    const { futureValue, chartData } = useMemo(() => {
        const i = returnRate / 100 / 12;
        const n = period * 12;
        const fv = i > 0 ? sipAmount * ((((1 + i) ** n) - 1) / i) * (1 + i) : sipAmount * n;

        const data = Array.from({ length: period + 1 }).map((_, year) => {
            const months = year * 12;
            const value = i > 0 ? sipAmount * ((((1 + i) ** months) - 1) / i) * (1 + i) : sipAmount * months;
            return { year, value: Math.round(value) };
        });
        return { futureValue: fv, chartData: data };
    }, [sipAmount, returnRate, period]);

    const sliderStyle = {
      background: `linear-gradient(to right, #FFD700 0%, #FFD700 ${((sipAmount - 500) / 49500) * 100}%, rgba(0,0,0,0.3) ${((sipAmount - 500) / 49500) * 100}%, rgba(0,0,0,0.3) 100%)`
    };

    return (
        <div className="space-y-4 text-sm animate-fade-in">
            <p className="leading-relaxed">Absolutely! A Systematic Investment Plan (SIP) is a fantastic way to build wealth over time. Here's a projection for a <span className="font-bold text-white">₹{sipAmount.toLocaleString('en-IN')}</span> SIP over {period} years at an expected 12% annual return:</p>
            
            <div className="text-center bg-black/30 border border-white/5 p-5 rounded-2xl shadow-lg">
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Projected Maturity Value</p>
                <p className="text-4xl font-bold text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.4)]">
                    <CountUp end={futureValue} prefix="₹" />
                </p>
            </div>

            <div className="h-48 -mx-2">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                        <defs>
                            <linearGradient id="sipGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="#FBBF24" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Tooltip 
                            contentStyle={{ background: 'rgba(20, 20, 25, 0.9)', backdropFilter: 'blur(8px)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} 
                            labelStyle={{ color: '#9ca3af' }}
                            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Value']}
                        />
                        <Area type="monotone" dataKey="value" stroke="#FBBF24" strokeWidth={2} fill="url(#sipGradient)" animationDuration={1000}/>
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            
            <div className="pt-2">
                <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Adjust SIP Amount</label>
                    <span className="text-sm font-bold text-amber-400">₹{sipAmount.toLocaleString()}</span>
                </div>
                <input type="range" min="500" max="50000" step="500" value={sipAmount} onChange={e => setSipAmount(Number(e.target.value))} style={sliderStyle} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
            </div>
        </div>
    );
};

const Message: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isModel = message.role === 'model' || message.role === 'typing';
    const messageRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        if (messageRef.current) {
            messageRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [message]);

    const TypingIndicator: React.FC = () => (
        <div className="flex items-center space-x-1 p-2 h-6">
            <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce"></span>
        </div>
    );

    return (
        <div ref={messageRef} className={`flex items-end gap-3 animate-slide-up-fade-in ${isModel ? 'justify-start' : 'justify-end'}`}>
            {isModel && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20 ring-2 ring-[#0D1117]">
                    <AIIcon className="h-5 w-5 text-white" />
                </div>
            )}
            <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 shadow-md text-sm leading-relaxed ${isModel ? 'bg-[#1C1C1E] text-gray-200 rounded-tl-none border border-white/5' : 'bg-gradient-to-br from-sky-600 to-blue-700 text-white rounded-tr-none'}`}>
                {message.role === 'typing' ? <TypingIndicator /> : message.content}
            </div>
        </div>
    );
};

const ChatInput: React.FC<{ onSend: (text: string) => void; isSending: boolean; }> = ({ onSend, isSending }) => {
    const [input, setInput] = useState('');
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const handleSend = () => {
        if (input.trim() && !isSending) {
            onSend(input.trim());
            setInput('');
            if(inputRef.current) inputRef.current.style.height = 'auto';
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
        }
    }, [input]);

    return (
        <div className="flex items-end space-x-2 bg-[#1C1C1E] border border-white/10 rounded-[24px] p-1.5 pl-4 shadow-xl">
            <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                className="flex-1 bg-transparent border-none text-gray-200 placeholder:text-gray-500 focus:ring-0 resize-none max-h-32 py-3 min-h-[44px] text-sm"
                rows={1}
                disabled={isSending}
            />
            <button
                onClick={handleSend}
                disabled={isSending || !input.trim()}
                className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center transition-all duration-300 mb-0.5 ${isSending || !input.trim() ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-sky-500 text-white hover:bg-sky-400 hover:shadow-lg hover:shadow-sky-500/30 active:scale-95'}`}
            >
                {isSending ? (
                    <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
                ) : (
                    <SendIcon />
                )}
            </button>
        </div>
    );
};

// Define props to include navigation support if passed from parent (though strictly from context here for actions)
const AIChatScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { addSavingsGoal, addTransaction, addInvestment } = useContext(FinancialContext);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', content: "Hello! I'm your AI Mentor. Ask me to create a savings goal, track an expense, or explain any financial concept." }
    ]);
    const [isSending, setIsSending] = useState(false);

    const handleSend = useCallback(async (text: string) => {
        const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: text };
        setMessages(prev => [...prev, userMessage]);
        setIsSending(true);
        
        const typingMessage: ChatMessage = { id: `${Date.now()}-typing`, role: 'typing', content: '' };
        setMessages(prev => [...prev, typingMessage]);

        try {
            const response = await getChatResponse(text);
            const { text: responseText, action } = response;

            // Execute Action if present
            if (action) {
                switch (action.type) {
                    case 'CREATE_SAVINGS_GOAL':
                        addSavingsGoal(action.data);
                        break;
                    case 'ADD_TRANSACTION':
                        addTransaction(action.data);
                        break;
                    case 'ADD_INVESTMENT':
                        addInvestment(action.data);
                        break;
                    // Navigate is handled by the response text guiding user or could be implemented if we had access to navigation prop here
                }
            }

            let content: React.ReactNode = responseText;
            if (text.toLowerCase().includes("sip") && !text.toLowerCase().includes("what")) {
                content = <SIPAnalysis />;
            }

            const modelMessage: ChatMessage = { id: `${Date.now()}-model`, role: 'model', content };
            setMessages(prev => prev.filter(m => m.role !== 'typing').concat(modelMessage));
        } catch (error) {
            console.error(error);
            const errorMessage: ChatMessage = { id: `${Date.now()}-error`, role: 'model', content: "I'm having trouble processing that right now." };
            setMessages(prev => prev.filter(m => m.role !== 'typing').concat(errorMessage));
        } finally {
            setIsSending(false);
        }
    }, [addSavingsGoal, addTransaction, addInvestment]);

    const suggestionChips = [
        { label: "Create goal for Vacation", icon: "✈️" },
        { label: "Spent 500 on Food", icon: "🍔" },
        { label: "Explain SIP", icon: "📈" },
        { label: "How to save tax?", icon: "💰" }
    ];
    
    return (
        <div className="h-full flex flex-col bg-[#0D1117] text-gray-200">
            <header className="sticky top-0 z-20 p-4 pt-6 flex items-center bg-[#0D1117]/80 backdrop-blur-md border-b border-white/5">
                <button onClick={onBack} className="p-2.5 -ml-2 text-gray-300 rounded-full hover:bg-white/10 transition-colors"><ChevronLeftIcon /></button>
                <div className="text-center flex-1">
                    <h1 className="text-lg font-bold text-gray-100 tracking-wide">AI Mentor</h1>
                    <p className="text-[10px] font-medium text-green-400 uppercase tracking-widest flex items-center justify-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> Online
                    </p>
                </div>
                <div className="w-8"></div>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-6 pb-4">
                {messages.map(msg => <Message key={msg.id} message={msg} />)}
            </div>

            <footer className="p-4 pb-6 bg-gradient-to-t from-[#0D1117] via-[#0D1117] to-transparent pt-8">
                {messages.length <= 1 && (
                    <div className="flex gap-3 mb-4 overflow-x-auto no-scrollbar pb-1 px-1">
                        {suggestionChips.map((s, i) => (
                            <button key={i} onClick={() => handleSend(s.label)} className="flex-shrink-0 flex items-center space-x-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-full text-gray-300 hover:bg-white/10 hover:border-white/20 hover:scale-105 transition-all active:scale-95 whitespace-nowrap group">
                                <span className="text-lg group-hover:scale-110 transition-transform">{s.icon}</span>
                                <span className="text-xs font-semibold group-hover:text-white">{s.label}</span>
                            </button>
                        ))}
                    </div>
                )}
                <ChatInput onSend={handleSend} isSending={isSending} />
            </footer>
        </div>
    );
};

export default AIChatScreen;
