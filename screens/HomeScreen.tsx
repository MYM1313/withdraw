
import React, { useState, useEffect, useMemo, FC, useRef, useCallback, useContext } from 'react';
import { FinancialContext } from '../App';
import ProgressBar from '../components/shared/ProgressBar';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LabelList } from 'recharts';
import AddTransactionModal from '../components/modals/AddTransactionModal';
import { AIIcon } from '../components/icons/AIIcon';
import { ChatIcon as SparklesIcon } from '../components/icons/ChatIcon';
import AITransactionModal from '../components/modals/AITransactionModal';
import { Transaction } from '../types';

// --- HELPER & UTILITY COMPONENTS ---

const CountUp: FC<{ end: number; duration?: number; prefix?: string; }> = ({ end, duration = 2000, prefix = "₹" }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        if (start === end) return;
        let startTimestamp: number | null = null;
        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            setCount(parseFloat((progress * (end - start)).toFixed(0)));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                setCount(end);
            }
        };
        window.requestAnimationFrame(step);
    }, [end, duration]);
    return <span>{prefix}{count.toLocaleString('en-IN')}</span>;
};

const GlassmorphicPanel: FC<{ children: React.ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties }> = ({ children, className = '', onClick, style }) => (
    <div 
        style={style} 
        onClick={onClick} 
        className={`premium-glass p-6 rounded-[32px] border border-white/5 bg-[#151518]/80 backdrop-blur-2xl shadow-xl ${className} ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform duration-200' : ''}`}
    >
        {children}
    </div>
);


// --- SUB-COMPONENTS FOR HOME SCREEN ---

// --- ROADMAP ICONS & QUICK ACCESS ICONS (Defined locally for convenience) ---
const TrackMoneyIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.707.293l5.414 5.414a1 1 0 01.707.293l5.414 5.414a1 1 0 01.707.293V19a2 2 0 01-2 2z" /></svg>;
const SavePurposeIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-sky-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const ProtectEarnIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-teal-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944A12.02 12.02 0 0012 22a12.02 12.02 0 009-1.056c.343-.344.65-.72.923-1.138A11.955 11.955 0 0112 2.944z" /></svg>;
const GetOutOfDebtIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /><path strokeLinecap="round" strokeLinejoin="round" d="M16 8l-1.5 1.5M8 16l-1.5 1.5" /></svg>;
const GrowWealthIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
const FreedomIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 001.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" /><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" /></svg>;
const LockIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
const CheckIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>;
const PlusIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const ReceiptIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-1.5h5.25m-5.25 0h5.25m-5.25 0h5.25M9 6.75h5.25m-5.25 3h5.25m-5.25 3h5.25m-5.25 3h5.25m-5.25 3h5.25z" /></svg>;


// --- NEW INSIGHT ICONS ---
const SpendingIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V6m0 12v-2" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h8" /></svg>;
const GoalBoostIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.82m5.84-2.56a16.953 16.953 0 01-2.32 3.02m-1.636-7.136L12 6.5m0 0L9.636 9.636m2.364-3.136a16.953 16.953 0 012.32 3.02m-5.84-2.56a6 6 0 015.84-7.38v4.82" /></svg>;
const ShieldIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944A12.02 12.02 0 0012 22a12.02 12.02 0 009-1.056c.343-.344.65-.72.923-1.138A11.955 11.955 0 0112 2.944z" /></svg>;


const HeroSection: FC = () => {
    const { transactions, savingsGoals, user } = useContext(FinancialContext);
    const [date, setDate] = useState('');
    
    const TrophyIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 4.5l-3.375 3.375M11.25 4.5V19.5m0-15s-3.375 0-3.375 3.375m3.375-3.375s3.375 0 3.375 3.375m-7.5 3.375h15l-3.375-3.375" /></svg>;
    const BankIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h6M9 12h6m-6 5.25h6M5.25 6h.008v.008H5.25V6zm0 5.25h.008v.008H5.25v-0.008zm0 5.25h.008v.008H5.25v-0.008zm13.5-5.25h.008v.008h-.008v-0.008zm0 5.25h.008v.008h-.008v-0.008zM18 6h.008v.008H18V6z" /></svg>;
    const SparklesIconHero: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.528l-.259-1.035a3.375 3.375 0 00-2.456-2.456L13.25 16l1.035-.259a3.375 3.375 0 002.456-2.456l.259-1.035.259 1.035a3.375 3.375 0 00-2.456 2.456l-.259 1.035z" /></svg>;

    const insights = useMemo(() => {
        const lines: { text: string, icon: React.ReactNode, glowClass: string }[] = [];
        const totalSaved = savingsGoals.reduce((sum, g) => sum + g.saved, 0);

        if (savingsGoals.length > 0) {
            const topGoal = savingsGoals[0];
            const progress = Math.round((topGoal.saved / topGoal.target) * 100);
            lines.push({ text: `You're ${progress}% of the way to your '${topGoal.name}' goal. Keep pushing!`, icon: <TrophyIcon className="text-amber-300" />, glowClass: 'animate-pulse-glow-gold' });
        }
        
        const lastWeekExpenses = transactions
            .filter(t => t.type === 'expense' && new Date(t.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
            .reduce((sum, t) => sum + t.amount, 0);
            
        if (lastWeekExpenses > 5000) {
            lines.push({ text: `You've spent ₹${lastWeekExpenses.toLocaleString()} this week. Let's focus on mindful spending.`, icon: <ReceiptIcon className="text-orange-300" />, glowClass: 'animate-pulse-glow-orange' });
        }
        
        if (totalSaved > 50000) {
            lines.push({ text: `With over ₹${(Math.floor(totalSaved / 1000) * 1000).toLocaleString()} saved, you're building a strong foundation.`, icon: <BankIcon className="text-green-300" />, glowClass: 'animate-pulse-glow-green' });
        }
        
        lines.push({ text: "Your future self is already proud of you. Stay consistent.", icon: <SparklesIconHero className="text-sky-300" />, glowClass: 'animate-pulse-glow-blue' });
        
        return lines;
    }, [transactions, savingsGoals]);
    
    const [insightIndex, setInsightIndex] = useState(0);

    useEffect(() => {
        setDate(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
        const interval = setInterval(() => {
            setInsightIndex(prev => (prev + 1) % insights.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [insights]);

    const currentInsight = insights[insightIndex];
    const firstName = user.name.split(' ')[0];

    return (
        <div className="space-y-4">
             <div className="animate-slide-up-fade-in text-left px-2">
                <p className="font-montserrat text-xs text-gray-400">{date}</p>
                <h1 className="text-xl font-bold font-montserrat text-gray-100 mt-1">Good morning, {firstName} 👋</h1>
            </div>
            <div key={insightIndex} className={`premium-glass !p-4 animate-slide-up-fade-in ${currentInsight.glowClass} !rounded-3xl shadow-lg`} style={{ animationDelay: '50ms' }}>
                <div className="relative z-10 flex items-center space-x-4">
                    <div className="p-3 bg-black/30 rounded-2xl border border-white/5 shadow-inner">
                        {currentInsight.icon}
                    </div>
                    <div className="flex-1 h-10 flex items-center">
                        <p className="text-gray-200 text-sm">{currentInsight.text}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ActionCarousel: FC<{ onNavigate: (view: string, params?: any) => void }> = ({ onNavigate }) => {
    // Icons defined locally for this component
    const InvestIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
    const InsuranceIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944A12.02 12.02 0 0012 22a12.02 12.02 0 009-1.056c.343-.344.65-.72.923-1.138A11.955 11.955 0 0112 2.944z" /></svg>;
    const DebtIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>;
    const LearnIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
    const ChatBubbleIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;

    const banners = [
        {
            title: 'Invest Smarter',
            subtitle: 'Let AI build your portfolio.',
            cta: 'Analyze',
            navTarget: 'Invest',
            icon: <InvestIcon />,
            gradient: ['#4F3F7A', '#1D162C'],
            accent: 'text-purple-400',
            disabled: false
        },
        {
            title: 'Protect Future',
            subtitle: "Secure your well-being today.",
            cta: 'Review',
            navTarget: 'insurance',
            icon: <InsuranceIcon />,
            gradient: ['#1E5267', '#122A33'],
            accent: 'text-teal-400',
            disabled: false
        },
        {
            title: 'Master Debt',
            subtitle: 'Become debt-free faster.',
            cta: 'Plan Now',
            navTarget: 'debt',
            icon: <DebtIcon />,
            gradient: ['#6B21A8', '#2E1049'],
            accent: 'text-fuchsia-400',
            disabled: false
        },
        {
            title: 'Learn Money',
            subtitle: 'Boost financial IQ.',
            cta: 'Start',
            navTarget: 'learning',
            navParams: { category: 'Investing' },
            icon: <LearnIcon />,
            gradient: ['#065F46', '#022C22'],
            accent: 'text-emerald-400',
            disabled: false
        },
        {
            title: 'AI Assistant',
            subtitle: 'Get instant answers.',
            cta: 'Chat',
            navTarget: 'aiChat',
            icon: <ChatBubbleIcon />,
            gradient: ['#0E7490', '#083344'],
            accent: 'text-cyan-400',
            disabled: false
        }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const resetTimeout = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }, []);

    useEffect(() => {
        resetTimeout();
        timeoutRef.current = setTimeout(() => {
            const nextIndex = (currentIndex + 1) % banners.length;
            const scrollContainer = scrollRef.current;
            if (scrollContainer) {
                const scrollLeft = nextIndex * scrollContainer.offsetWidth;
                scrollContainer.scrollTo({ left: scrollLeft, behavior: 'smooth' });
            }
        }, 5000);

        return () => {
            resetTimeout();
        };
    }, [currentIndex, banners.length, resetTimeout]);

    const handleScroll = () => {
        if (scrollRef.current) {
            const scrollLeft = scrollRef.current.scrollLeft;
            const itemWidth = scrollRef.current.offsetWidth;
            const newIndex = Math.round(scrollLeft / itemWidth);
            if (newIndex !== currentIndex) {
                setCurrentIndex(newIndex);
            }
        }
    };
    
    const handleDotClick = (index: number) => {
        const scrollContainer = scrollRef.current;
        if (scrollContainer) {
            const scrollLeft = index * scrollContainer.offsetWidth;
            scrollContainer.scrollTo({ left: scrollLeft, behavior: 'smooth' });
            setCurrentIndex(index);
        }
    };

    return (
        <div className="w-full animate-slide-up-fade-in -mx-6" style={{ animationDelay: '50ms' }}>
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-6 pb-4"
            >
                {banners.map((banner, index) => (
                    <div key={index} className="w-full flex-shrink-0 snap-center pr-4 last:pr-0">
                        <div className="relative w-full h-56 rounded-[32px] p-6 flex flex-col justify-between text-white overflow-hidden shadow-lg animate-float" style={{ backgroundImage: `linear-gradient(135deg, ${banner.gradient[0]}, ${banner.gradient[1]})`, animationDelay: `${index * 100}ms` }}>
                           <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full filter blur-xl"></div>
                           <div className="absolute -left-10 -bottom-16 w-40 h-40 bg-white/5 rounded-full filter blur-2xl"></div>

                           <div className="flex justify-between items-start relative z-10">
                                <div className="max-w-[70%]">
                                    <h2 className="font-montserrat font-bold text-3xl leading-tight tracking-tight">{banner.title}</h2>
                                    <p className="text-sm text-gray-300 mt-2 font-medium">{banner.subtitle}</p>
                                </div>
                                <div className={`p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 ${banner.accent}`}>
                                    {banner.icon}
                                </div>
                            </div>
                            
                            <div className="relative z-10 mt-4">
                                <button 
                                    onClick={() => !banner.disabled && onNavigate(banner.navTarget, banner.navParams)} 
                                    disabled={banner.disabled}
                                    className={`px-6 py-3 text-sm font-bold text-black rounded-xl transition-all duration-300 shadow-lg shadow-black/30 flex items-center space-x-2
                                        ${banner.disabled 
                                            ? 'bg-gray-400 cursor-not-allowed opacity-70' 
                                            : 'bg-white hover:bg-gray-100 hover:scale-105 active:scale-95'
                                        }`}
                                >
                                    <span>{banner.cta}</span>
                                    {!banner.disabled && <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex justify-center items-center space-x-2 -mt-2">
                {banners.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        aria-label={`Go to slide ${index + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ease-in-out ${
                            currentIndex === index ? 'w-6 bg-white' : 'w-1.5 bg-gray-600'
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};


const NetWorthPanel: FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
    const { investments, debts, assets, liabilities } = useContext(FinancialContext);

    const netWorth = useMemo(() => {
        const totalAssets = investments.reduce((sum, asset) => sum + asset.value, 0) + assets.reduce((sum, asset) => sum + asset.value, 0);
        const totalLiabilities = debts.reduce((sum, debt) => sum + debt.amount, 0) + liabilities.reduce((sum, liability) => sum + liability.value, 0);
        return totalAssets - totalLiabilities;
    }, [investments, debts, assets, liabilities]);
    
    const hasData = investments.length > 0 || debts.length > 0 || assets.length > 0 || liabilities.length > 0;

    return (
        <GlassmorphicPanel 
            onClick={() => onNavigate('netWorth')} 
            className="relative overflow-hidden text-center animate-slide-up-fade-in cursor-pointer !border-white/10 hover:!border-indigo-500/30 transition-all group !bg-gradient-to-br from-indigo-950 via-slate-900 to-black shadow-2xl" 
            style={{ animationDelay: '100ms' }}
        >
            {/* Background Elements */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80"></div>
            
            <div className="relative z-10">
                <p className="font-montserrat font-bold text-xs text-indigo-200/70 uppercase tracking-[0.2em] mb-3">Total Net Worth</p>
                
                {!hasData ? (
                     <div className="my-6 text-center text-gray-400">
                        <p className="text-sm">Add assets and debts to see your wealth.</p>
                    </div>
                ) : (
                    <>
                        <div className="text-5xl md:text-6xl font-extrabold font-montserrat text-white my-4 text-glow-white relative flex items-center justify-center gap-2 group-hover:scale-[1.02] transition-transform duration-500">
                            <CountUp end={netWorth} />
                        </div>
                        <div className="flex items-center justify-center text-xs font-medium text-gray-400 mt-4 space-x-2 opacity-60 group-hover:opacity-100 transition-opacity">
                            <span className="uppercase tracking-wider">Tap for Breakdown</span>
                            <div className="bg-white/10 rounded-full p-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </GlassmorphicPanel>
    );
};

const TotalsCarousel: FC = () => {
    const { savingsGoals, debts, insurancePolicies, investments, assets } = useContext(FinancialContext);
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleScroll = () => {
        if (scrollRef.current) {
            const scrollLeft = scrollRef.current.scrollLeft;
            const itemWidth = scrollRef.current.offsetWidth;
            if (itemWidth === 0) return;
            const newIndex = Math.round(scrollLeft / itemWidth);
            if (newIndex !== currentIndex) {
                setCurrentIndex(newIndex);
            }
        }
    };
    
    const handleDotClick = (index: number) => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({ left: index * scrollRef.current.offsetWidth, behavior: 'smooth' });
        }
    };
    
    const colorClasses = {
        sky: { border: 'border-sky-500/20', text: 'text-sky-300', bg: 'bg-sky-500', dot: 'bg-sky-400' },
        purple: { border: 'border-purple-500/20', text: 'text-purple-300', bg: 'bg-purple-500', dot: 'bg-purple-400' },
        teal: { border: 'border-teal-500/20', text: 'text-teal-300', bg: 'bg-teal-500', dot: 'bg-teal-400' },
        emerald: { border: 'border-emerald-500/20', text: 'text-emerald-300', bg: 'bg-emerald-500', dot: 'bg-emerald-400' },
    };

    const carouselItems = [
        {
            title: 'Total Savings',
            total: useMemo(() => savingsGoals.reduce((sum, g) => sum + g.saved, 0), [savingsGoals]),
            icon: <SavePurposeIcon />,
            color: 'sky' as keyof typeof colorClasses,
            breakdown: savingsGoals.slice(0, 3).map(g => ({ name: g.name, value: g.saved, target: g.target }))
        },
        {
            title: 'Investments / Assets',
            total: useMemo(() => {
                const invTotal = investments.reduce((sum, i) => sum + i.value, 0);
                const assetTotal = assets.reduce((sum, a) => sum + a.value, 0);
                return invTotal + assetTotal;
            }, [investments, assets]),
            icon: <GrowWealthIcon />,
            color: 'emerald' as keyof typeof colorClasses,
            breakdown: [
                ...investments.slice(0, 2).map(i => ({ name: i.name, value: i.value, target: 0 })),
                ...assets.slice(0, 2).map(a => ({ name: a.name, value: a.value, target: 0 }))
            ].slice(0, 3)
        },
        {
            title: 'Total Debt',
            total: useMemo(() => debts.reduce((sum, d) => sum + d.amount, 0), [debts]),
            icon: <GetOutOfDebtIcon />,
            color: 'purple' as keyof typeof colorClasses,
            breakdown: debts.slice(0, 3).map(d => ({ name: d.name, value: d.amount, target: 0 }))
        },
        {
            title: 'Total Insurance',
            total: useMemo(() => insurancePolicies.reduce((sum, p) => sum + p.coverage, 0), [insurancePolicies]),
            icon: <ProtectEarnIcon />,
            color: 'teal' as keyof typeof colorClasses,
            breakdown: insurancePolicies.slice(0, 3).map(p => ({ name: p.provider, value: p.coverage, target: 0 }))
        }
    ];

    return (
        <div className="pt-2">
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar -mx-2"
            >
                {carouselItems.map(item => {
                    const colors = colorClasses[item.color];
                    return (
                    <div key={item.title} className="w-full flex-shrink-0 snap-center px-2">
                        <div className={`bg-black/20 p-4 rounded-2xl border ${colors.border} text-center space-y-2`}>
                            <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center bg-black/20 border-2 ${colors.border}`}>
                                {item.icon}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-400">{item.title}</p>
                                <p className={`font-montserrat font-bold text-3xl ${colors.text}`}>
                                    <CountUp end={item.total} prefix="₹" />
                                </p>
                            </div>
                            {item.breakdown.length > 0 && <div className="space-y-2 pt-2 border-t border-white/5">
                                {item.breakdown.map(b => (
                                    <div key={b.name} className="bg-black/30 p-2 rounded-lg text-left text-xs">
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-300 font-medium truncate pr-2">{b.name}</span>
                                            <span className={`font-semibold ${colors.text}`}>₹{b.value.toLocaleString()}</span>
                                        </div>
                                        {b.target > 0 && (
                                            <div className="w-full bg-gray-700 rounded-full h-1 mt-1">
                                                <div className={`${colors.bg} h-1 rounded-full`} style={{ width: `${Math.min(100, (b.value / b.target) * 100)}%` }}></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>}
                        </div>
                    </div>
                )})}
            </div>
            <div className="flex justify-center items-center space-x-2 mt-4">
                {carouselItems.map((item, index) => (
                    <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        aria-label={`Go to ${item.title}`}
                        className={`h-2 rounded-full transition-all duration-300 ${currentIndex === index ? `w-5 ${colorClasses[item.color].dot}` : 'w-2 bg-gray-600'}`}
                    />
                ))}
            </div>
        </div>
    );
};


const MonthlyFinancialFlowPanel: FC = () => {
    const { transactions } = useContext(FinancialContext);

    const monthlyFlow = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthlyTransactions = transactions.filter(t => {
            const date = new Date(t.date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });

        const flowInitial = { income: 0, expenses: 0, savings: 0, investment: 0, debt: 0, insurance: 0 };
        const calculatedFlow = monthlyTransactions.reduce((acc, t) => {
            if (t.type === 'income') acc.income += t.amount;
            else if (t.type === 'expense') {
                if (['EMI', 'Loan Payment'].includes(t.category)) acc.debt += t.amount;
                else if (['Insurance', 'Insurance Premium'].includes(t.category)) acc.insurance += t.amount;
                else acc.expenses += t.amount;
            } else if (t.type === 'savings') acc.savings += t.amount;
            else if (t.type === 'investment') acc.investment += t.amount;
            return acc;
        }, flowInitial);
        
        return { ...calculatedFlow, dataExists: monthlyTransactions.length > 0 };
    }, [transactions]);
    
    const FlowCategoryItem: FC<{ label: string; value: number; icon: React.ReactNode; colorClass: string; }> = ({ label, value, icon, colorClass }) => (
        <div className="text-center flex-1 min-w-[70px]">
            <div className={`mx-auto w-12 h-12 rounded-2xl bg-black/20 flex items-center justify-center mb-2 border border-white/5 shadow-md`}>
                {icon}
            </div>
            <p className="text-xs text-gray-400 font-medium mb-0.5">{label}</p>
            <p className={`font-montserrat font-bold text-sm ${colorClass}`}>
                <CountUp end={value} prefix="₹" />
            </p>
        </div>
    );

    return (
        <GlassmorphicPanel className="animate-slide-up-fade-in space-y-3 !p-6" style={{ animationDelay: '150ms' }}>
            <h2 className="text-lg font-bold font-montserrat text-gray-100 text-center uppercase tracking-wide text-xs text-gray-500">Monthly Flow</h2>
             {!monthlyFlow.dataExists ? (
                <div className="text-center py-8 text-gray-400">
                    <p>Add transactions for this month to see your cash flow.</p>
                </div>
             ) : (
                <div className="space-y-4">
                    <div className="text-center">
                        <p className="font-montserrat font-extrabold text-4xl text-white text-glow-white">
                            <CountUp end={monthlyFlow.income} prefix="₹" />
                        </p>
                        <p className="text-xs font-semibold text-emerald-400 bg-emerald-900/30 px-2 py-0.5 rounded-full inline-block mt-1">Total Income</p>
                    </div>
                    
                    <div className="relative h-6 w-full flex justify-center my-2">
                        <div className="absolute top-0 h-3 w-px bg-white/20"></div>
                        <div className="absolute top-3 h-px w-full max-w-[80%] bg-white/20"></div>
                        <div className="absolute top-3 left-[10%] h-3 w-px bg-white/20"></div>
                        <div className="absolute top-3 left-[36%] h-3 w-px bg-white/20"></div>
                        <div className="absolute top-3 left-[63%] h-3 w-px bg-white/20"></div>
                        <div className="absolute top-3 right-[10%] h-3 w-px bg-white/20"></div>
                    </div>
                    
                    <div className="flex justify-around items-start">
                        <FlowCategoryItem label="Expenses" value={monthlyFlow.expenses} icon={<ReceiptIcon className="h-5 w-5 text-orange-400"/>} colorClass="text-orange-400" />
                        <FlowCategoryItem label="Savings" value={monthlyFlow.savings + monthlyFlow.investment} icon={<SavePurposeIcon />} colorClass="text-sky-400" />
                        <FlowCategoryItem label="Debt" value={monthlyFlow.debt} icon={<GetOutOfDebtIcon />} colorClass="text-purple-400" />
                        <FlowCategoryItem label="Insurance" value={monthlyFlow.insurance} icon={<ProtectEarnIcon />} colorClass="text-teal-400" />
                    </div>

                    <div className="pt-2"><div className="h-px bg-white/10 w-2/3 mx-auto"></div></div>

                    <TotalsCarousel />
                </div>
             )}
        </GlassmorphicPanel>
    );
};

const AIActionCenter: FC<{ onNavigate: (view: string, params?: any) => void; onOpenAddFunds: (goalId: string) => void; }> = ({ onNavigate, onOpenAddFunds }) => {
    const { transactions, savingsGoals, debts, investments, insurancePolicies } = useContext(FinancialContext);
    
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleScroll = useCallback(() => {
        if (scrollRef.current) {
            const scrollLeft = scrollRef.current.scrollLeft;
            const itemWidth = scrollRef.current.offsetWidth;
            const newIndex = Math.round(scrollLeft / itemWidth);
            if (newIndex !== currentIndex) {
                setCurrentIndex(newIndex);
            }
        }
    }, [currentIndex]);
    
    const handleDotClick = (index: number) => {
        const scrollContainer = scrollRef.current;
        if (scrollContainer) {
            const scrollLeft = index * scrollContainer.offsetWidth;
            scrollContainer.scrollTo({ left: scrollLeft, behavior: 'smooth' });
            setCurrentIndex(index);
        }
    };


    const MiniProgressBar: FC<{ value: number; target: number; colorClass: string; }> = ({ value, target, colorClass }) => (
        <div className="w-full bg-gray-700/50 rounded-full h-1.5 my-1">
            <div className={`${colorClass} h-1.5 rounded-full`} style={{ width: `${Math.min(100, (value / target) * 100)}%` }}></div>
        </div>
    );

    const insights = useMemo(() => {
        const generatedInsights: any[] = [];
        const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

        // Insight 1: High spending category
        const recentExpenses = transactions.filter(t => t.type === 'expense' && new Date(t.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
        if (recentExpenses.length > 5) {
            const spendingByCategory = recentExpenses.reduce<Record<string, number>>((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});
            const sortedCategories = Object.keys(spendingByCategory).sort((a, b) => spendingByCategory[b] - spendingByCategory[a]);
            if (sortedCategories.length > 0) {
                const topCategoryName = sortedCategories[0];
                const topCategoryAmount = spendingByCategory[topCategoryName];

                if (topCategoryAmount > 3000) {
                    generatedInsights.push({
                        id: 'spending',
                        icon: <SpendingIcon />,
                        title: 'Spending Analysis',
                        statusText: `High spending in '${topCategoryName}'.`,
                        statusVisual: <MiniProgressBar value={topCategoryAmount} target={totalExpenses} colorClass="bg-rose-500" />,
                        insightText: `This makes up over ${Math.round((topCategoryAmount / totalExpenses) * 100)}% of your expenses. Reviewing this can free up cash for your goals.`,
                        actionText: 'Review Expenses',
                        action: () => onNavigate('Expense'),
                        gradient: 'from-orange-500/30 to-rose-500/30'
                    });
                }
            }
        }

        // Insight 2: Underfunded Goal
        const underfundedGoal = savingsGoals.find(g => (g.saved / g.target) < 0.75 && !g.isEmergency);
        if (underfundedGoal) {
             generatedInsights.push({
                id: 'goal',
                icon: <GoalBoostIcon />,
                title: 'Goal Momentum',
                statusText: `'${underfundedGoal.name}' goal is ${Math.round((underfundedGoal.saved/underfundedGoal.target)*100)}% funded.`,
                statusVisual: <MiniProgressBar value={underfundedGoal.saved} target={underfundedGoal.target} colorClass="bg-sky-500" />,
                insightText: "You're making progress! A small extra contribution now can significantly accelerate your timeline thanks to compounding.",
                actionText: 'Add Funds',
                action: () => onOpenAddFunds(underfundedGoal.id),
                gradient: 'from-sky-500/30 to-blue-500/30'
            });
        }
        
        // Insight 3: Start Emergency Fund if not present
        const emergencyFund = savingsGoals.find(g => g.isEmergency);
        if (!emergencyFund) {
             generatedInsights.push({
                id: 'emergency',
                icon: <ShieldIcon />,
                title: 'Build Your Safety Net',
                statusText: 'No Emergency Fund detected.',
                statusVisual: <MiniProgressBar value={0} target={1} colorClass="bg-teal-500" />,
                insightText: 'A safety net protects your investments and goals from unexpected life events. It is the foundation of a strong financial plan.',
                actionText: 'Start Your Fund',
                action: () => onNavigate('Save'),
                gradient: 'from-teal-500/30 to-green-500/30'
            });
        }

        // Insight 4: High interest debt
        if(debts.some(d => d.apr > 15)) {
            generatedInsights.push({
                id: 'debt',
                icon: <GetOutOfDebtIcon />,
                title: 'Tackle High-Interest Debt',
                statusText: `High APR debt detected.`,
                statusVisual: <MiniProgressBar value={1} target={1} colorClass="bg-purple-500" />,
                insightText: "High-interest debt actively works against your wealth-building efforts. Creating a payoff plan can save you thousands in interest.",
                actionText: 'Create a Plan',
                action: () => onNavigate('debt'),
                gradient: 'from-purple-500/30 to-indigo-500/30'
            });
        }
        
        // Fallback/Default insight
        if(generatedInsights.length === 0) {
             generatedInsights.push({
                id: 'invest',
                icon: <GrowWealthIcon />,
                title: 'Grow Your Wealth',
                statusText: 'Your finances look stable.',
                statusVisual: <MiniProgressBar value={1} target={1} colorClass="bg-lime-500" />,
                insightText: "Now is a great time to make your money work for you. Consistent investing, even small amounts, builds significant wealth over time.",
                actionText: 'Explore Options',
                action: () => onNavigate('Invest'),
                gradient: 'from-lime-500/30 to-emerald-500/30'
            });
        }

        return generatedInsights.slice(0, 4);
    }, [transactions, savingsGoals, debts, investments, insurancePolicies, onNavigate, onOpenAddFunds]);

    return (
        <div className="animate-slide-up-fade-in -mx-6" style={{ animationDelay: '300ms' }}>
            <h2 className="text-xl font-bold font-montserrat text-gray-100 mb-4 px-6">Your AI Action Center</h2>
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto no-scrollbar py-2 snap-x snap-mandatory scroll-smooth"
            >
                {insights.map(insight => (
                    <div key={insight.id} className="w-full flex-shrink-0 snap-center px-6">
                        <div className={`h-full premium-glass !p-5 flex flex-col justify-between overflow-hidden relative border border-transparent bg-gradient-to-br ${insight.gradient} hover:border-sky-400/50`}>
                            <div>
                                <div className="flex items-center space-x-3 mb-3">
                                    <div className="text-white/60">{insight.icon}</div>
                                    <h3 className="text-lg font-bold text-gray-100">{insight.title}</h3>
                                </div>
                                <div className="bg-black/20 p-3 rounded-xl border border-white/10">
                                    <p className="text-sm font-semibold text-gray-200">{insight.statusText}</p>
                                    {insight.statusVisual}
                                </div>
                                <p className="text-sm text-gray-300 mt-3">{insight.insightText}</p>
                            </div>
                            <button onClick={insight.action} className="z-10 w-full mt-4 py-2.5 bg-gray-100/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors">
                                {insight.actionText}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex justify-center items-center space-x-2 mt-4">
                {insights.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        aria-label={`Go to insight ${index + 1}`}
                        className={`h-2.5 rounded-full transition-all duration-300 ease-in-out ${
                            currentIndex === index ? 'w-6 bg-white' : 'w-2.5 bg-gray-600'
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

const FinancialRoadmapPanel: FC<{ onNavigate: (view: string) => void; setShowFreedomNotification: (show: boolean) => void }> = ({ onNavigate, setShowFreedomNotification }) => {
    const { transactions } = useContext(FinancialContext);
    const roadmapSteps = [
        { id: 1, title: 'Track Your Money', description: 'Start by recording every income and expense. Awareness is the first step to control.', cta: 'Start Tracking', icon: <TrackMoneyIcon />, nav: 'Expense' },
        { id: 3, title: 'Save With Purpose', description: 'Set aside money consciously — not random savings, but intentional reserves for your goals.', cta: 'Create Savings Plan', icon: <SavePurposeIcon />, nav: 'Save' },
        { id: 4, title: 'Protect What You Earn', description: 'Insurance is a shield. Secure your income and protect your family before you grow wealth.', cta: 'Secure with Insurance', icon: <ProtectEarnIcon />, nav: 'insurance' },
        { id: 5, title: 'Get Out of Debt', description: 'Debt kills momentum. Clear liabilities to release your cash flow and mental freedom.', cta: 'Start Debt Plan', icon: <GetOutOfDebtIcon />, nav: 'debt' },
        { id: 6, title: 'Grow Your Wealth', description: 'Now your money works for you. Invest consistently in assets that compound.', cta: 'Start Investing', icon: <GrowWealthIcon />, nav: 'Invest' },
        { id: 7, title: 'Achieve Financial Freedom', description: 'This is where your money generates more money. You’re no longer trading time for income.', cta: 'Celebrate Milestone', icon: <FreedomIcon />, nav: 'freedom' },
    ];
    const completedSteps = transactions.length > 0 ? 1 : 0; 

    const MilestoneCard: FC<{ step: typeof roadmapSteps[0]; status: 'completed' | 'active' | 'locked' }> = ({ step, status }) => {
        const isLocked = status === 'locked';
        const isActive = status === 'active';
        const isCompleted = status === 'completed';

        let cardClasses = 'relative flex-shrink-0 w-72 h-80 premium-glass !p-6 flex flex-col justify-between overflow-hidden';
        let buttonClasses = 'w-full py-2.5 rounded-xl font-semibold transition-all duration-300';
        let iconContainerClasses = 'w-14 h-14 rounded-2xl flex items-center justify-center mb-4';
        
        if (isActive) {
            cardClasses += ' animate-active-glow-green';
            buttonClasses += ' bg-green-400 text-black shadow-lg shadow-green-500/30 hover:bg-green-300';
            iconContainerClasses += ' bg-green-900/50 text-green-300';
        } else if (isCompleted) {
            cardClasses += ' border-amber-400/50';
            buttonClasses += ' bg-transparent border border-amber-400 text-amber-400';
            iconContainerClasses += ' bg-amber-900/50 text-amber-300';
        } else { // Locked
            buttonClasses += ' bg-gray-700 text-gray-500 cursor-not-allowed';
            iconContainerClasses += ' bg-gray-800/50 text-gray-600';
        }

        const handleAction = () => {
            if (step.nav === 'freedom') {
                setShowFreedomNotification(true);
            } else {
                onNavigate(step.nav);
            }
        };

        return (
            <div className={cardClasses}>
                {isLocked && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-4 text-center">
                        <LockIcon />
                        <p className="text-xs text-gray-400 mt-2">Complete previous step to unlock</p>
                    </div>
                )}
                <div>
                    <div className={iconContainerClasses}>
                        {step.icon}
                    </div>
                    <h3 className="text-xl font-bold font-montserrat text-gray-100">{step.title}</h3>
                    <p className="text-sm text-gray-400 mt-2">{step.description}</p>
                </div>
                <button className={buttonClasses} disabled={isLocked} onClick={handleAction}>
                    {isCompleted ? (
                        <div className="flex items-center justify-center space-x-2">
                            <CheckIcon />
                            <span>Completed</span>
                        </div>
                    ) : (
                        step.cta
                    )}
                </button>
            </div>
        );
    };

    return (
        <div className="animate-slide-up-fade-in" style={{ animationDelay: '300ms' }}>
            <div className="flex space-x-4 overflow-x-auto no-scrollbar py-4 -mx-6 px-6">
                {roadmapSteps.map((step, index) => {
                    const status = index < completedSteps ? 'completed' : index === completedSteps ? 'active' : 'locked';
                    return <MilestoneCard key={step.id} step={step} status={status} />;
                })}
            </div>
        </div>
    );
};

const FinancialOverviewCarousel: FC<{ onNavigate: (view: string, params?: any) => void }> = ({ onNavigate }) => {
    const { savingsGoals, investmentGoals, debtPlan, insurancePolicies } = useContext(FinancialContext);
    
    const DonutChart: FC<{ percentage: number; color: string; }> = ({ percentage, color }) => {
        const data = [
            { name: 'Progress', value: percentage },
            { name: 'Remaining', value: 100 - percentage }
        ];
        return (
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius="80%"
                        outerRadius="100%"
                        fill="#8884d8"
                        paddingAngle={0}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                    >
                        <Cell fill={color} stroke={color} style={{filter: `drop-shadow(0 0 8px ${color})`}}/>
                        <Cell fill="rgba(255, 255, 255, 0.1)" stroke="none"/>
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
        );
    };

    const savingsData = useMemo(() => {
        const totalSaved = savingsGoals.reduce((sum, g) => sum + g.saved, 0);
        const totalTarget = savingsGoals.reduce((sum, g) => sum + g.target, 0);
        const progress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
        return { totalSaved, totalTarget, progress, goalCount: savingsGoals.length };
    }, [savingsGoals]);
    
    const investmentData = useMemo(() => {
        const currentAmount = investmentGoals.reduce((sum, g) => sum + g.currentAmount, 0);
        const targetAmount = investmentGoals.reduce((sum, g) => sum + g.targetAmount, 0);
        const progress = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
        return { currentAmount, targetAmount, progress, goalCount: investmentGoals.length };
    }, [investmentGoals]);

    const debtData = useMemo(() => {
        if (!debtPlan) return null;
        const checkedInCount = debtPlan.checkedInMonths?.length ?? 0;
        const totalInitialDebt = debtPlan.debts.reduce((s, d) => s + d.amount, 0);
        const remainingBalance = debtPlan.roadmap[checkedInCount - 1]?.totalRemainingBalance ?? totalInitialDebt;
        const paidAmount = totalInitialDebt - remainingBalance;
        const progress = totalInitialDebt > 0 ? (paidAmount / totalInitialDebt) * 100 : 0;
        const monthsLeft = debtPlan.totalMonths - checkedInCount;
        return { progress, remainingBalance, monthsLeft };
    }, [debtPlan]);

    const insuranceData = useMemo(() => {
        const activePolicies = insurancePolicies.length;
        if (activePolicies === 0) return { activePolicies: 0, nextDueDate: null, totalCoverage: 0 };
        
        let nextDueDate: Date | null = null;
        let totalCoverage = 0;
        
        insurancePolicies.forEach(p => {
            totalCoverage += p.coverage;
            const dueDate = new Date(p.premiumDueDate);
            if (!nextDueDate || dueDate < nextDueDate) {
                nextDueDate = dueDate;
            }
        });

        return { activePolicies, nextDueDate, totalCoverage };
    }, [insurancePolicies]);
    
    const OverviewCard: FC<{ children: React.ReactNode; className?: string, onClick?: () => void }> = ({ children, className, onClick }) => (
        <div onClick={onClick} className={`flex-shrink-0 w-80 h-80 premium-glass !p-6 flex flex-col justify-between overflow-hidden relative transition-all duration-300 ${className}`}>
             {children}
        </div>
    );

    return (
        <div className="animate-slide-up-fade-in" style={{ animationDelay: '400ms' }}>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold font-montserrat text-gray-100">Financial Overview</h2>
            </div>
            <div className="flex space-x-4 overflow-x-auto no-scrollbar py-4 -mx-6 px-6">
                
                {/* Savings Card */}
                <OverviewCard onClick={() => onNavigate('Save')} className="border-sky-500/30 hover:shadow-[0_0_25px_rgba(56,189,248,0.2)]">
                    <div className="flex items-start justify-between">
                        <h3 className="text-2xl font-bold text-gray-100">Savings</h3>
                        <SavePurposeIcon />
                    </div>
                    <div className="relative w-32 h-32 mx-auto my-1">
                        <DonutChart percentage={savingsData.progress} color="#38bdf8" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-bold text-3xl text-gray-100">{Math.round(savingsData.progress)}%</span>
                            <span className="text-xs text-gray-400">Funded</span>
                        </div>
                    </div>
                    <div className="text-center">
                        <p className="font-semibold text-lg text-gray-200">₹{savingsData.totalSaved.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">of ₹{savingsData.totalTarget.toLocaleString()}</p>
                    </div>
                </OverviewCard>

                {/* Investment Card */}
                <OverviewCard onClick={() => onNavigate('Invest')} className="border-purple-500/30 hover:shadow-[0_0_25px_rgba(168,85,247,0.2)]">
                    <div className="flex items-start justify-between">
                        <h3 className="text-2xl font-bold text-gray-100">Investing</h3>
                        <GrowWealthIcon />
                    </div>
                    <div className="relative w-32 h-32 mx-auto my-1">
                        <DonutChart percentage={investmentData.progress} color="#a855f7" />
                         <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-bold text-3xl text-gray-100">{Math.round(investmentData.progress)}%</span>
                             <span className="text-xs text-gray-400">Funded</span>
                        </div>
                    </div>
                    <div className="text-center">
                        <p className="font-semibold text-lg text-gray-200">₹{investmentData.currentAmount.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">of ₹{investmentData.targetAmount.toLocaleString()}</p>
                    </div>
                </OverviewCard>

                {/* Debt Card */}
                <OverviewCard onClick={() => onNavigate('debt')} className="border-orange-500/30 hover:shadow-[0_0_25px_rgba(251,146,60,0.2)]">
                     <div className="flex items-start justify-between">
                        <h3 className="text-2xl font-bold text-gray-100">Debt Payoff</h3>
                        <GetOutOfDebtIcon />
                    </div>
                    {debtData ? (
                        <div className="flex flex-col justify-center flex-1 space-y-4">
                            <div>
                                <div className="flex justify-between items-baseline mb-1">
                                    <span className="text-sm text-gray-400">Paid Off</span>
                                    <span className="font-bold text-2xl text-orange-400">{Math.round(debtData.progress)}%</span>
                                </div>
                                <div className="w-full bg-black/30 rounded-full h-2.5"><div className="bg-orange-400 h-2.5 rounded-full" style={{width: `${debtData.progress}%`}}></div></div>
                            </div>
                            <div className="text-center">
                                <p className="text-sm text-gray-400">Time to Freedom</p>
                                <p className="text-2xl font-bold text-gray-200">{debtData.monthsLeft} <span className="text-lg">months</span></p>
                            </div>
                             <div className="text-center">
                                <p className="text-sm text-gray-400">Remaining Debt</p>
                                <p className="font-semibold text-lg text-gray-200">₹{debtData.remainingBalance.toLocaleString()}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            <p className="text-gray-400">No debt plan is active.</p>
                             <button className="mt-4 px-4 py-2 text-sm font-bold text-black rounded-xl bg-orange-400">Create Plan</button>
                        </div>
                    )}
                </OverviewCard>

                 {/* Insurance Card */}
                <OverviewCard onClick={() => onNavigate('insurance')} className="border-teal-500/30 hover:shadow-[0_0_25px_rgba(45,212,191,0.2)]">
                     <div className="flex items-start justify-between">
                        <h3 className="text-2xl font-bold text-gray-100">Insurance</h3>
                        <ProtectEarnIcon />
                    </div>
                    {insuranceData.activePolicies > 0 ? (
                        <div className="flex-1 flex flex-col justify-center space-y-6 text-center">
                             <div>
                                <p className="text-sm text-gray-400">Total Coverage</p>
                                <p className="text-3xl font-bold text-teal-300">₹{(insuranceData.totalCoverage/100000).toLocaleString('en-IN')}L</p>
                            </div>
                             <div>
                                <p className="text-sm text-gray-400">Active Policies</p>
                                <p className="text-2xl font-bold text-gray-200">{insuranceData.activePolicies}</p>
                            </div>
                        </div>
                    ) : (
                         <div className="flex-1 flex flex-col items-center justify-center text-center">
                            <p className="text-gray-400">No active policies found.</p>
                             <button className="mt-4 px-4 py-2 text-sm font-bold text-black rounded-xl bg-teal-400">Get Covered</button>
                        </div>
                    )}
                     <div className="text-center">
                        {insuranceData.nextDueDate && (
                            <>
                                <p className="text-sm text-gray-400">Next Premium Due</p>
                                <p className="font-semibold text-lg text-gray-200">{insuranceData.nextDueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                            </>
                        )}
                    </div>
                </OverviewCard>
            </div>
        </div>
    );
};

const KeyFinancialMetricsPanel: FC = () => {
    const { investments, savingsGoals, debts } = useContext(FinancialContext);

    const metrics = useMemo(() => {
        const totalInvest = investments.reduce((sum, i) => sum + i.value, 0);
        const totalSavings = savingsGoals.reduce((sum, g) => sum + g.saved, 0);
        const totalDebt = debts.reduce((sum, d) => sum + d.amount, 0);

        return [
            { name: 'Invest', value: totalInvest, fill: "url(#grad-emerald)", stroke: "#10b981", glow: "shadow-emerald-500/20" },
            { name: 'Savings', value: totalSavings, fill: "url(#grad-violet)", stroke: "#8b5cf6", glow: "shadow-violet-500/20" },
            { name: 'Debt', value: totalDebt, fill: "url(#grad-crimson)", stroke: "#f43f5e", glow: "shadow-rose-500/20" },
        ];
    }, [investments, savingsGoals, debts]);

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-[#121212]/90 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-xl">
                    <p className="font-bold text-gray-200 mb-1">{data.name}</p>
                    <p className="text-sm font-mono text-white">₹{data.value.toLocaleString('en-IN')}</p>
                </div>
            );
        }
        return null;
    };

    const hasData = metrics.some(m => m.value > 0);

    return (
        <GlassmorphicPanel className="animate-slide-up-fade-in !bg-[#0E0E10] !border-white/5 relative overflow-hidden" style={{ animationDelay: '500ms' }}>
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <h2 className="text-xl font-bold font-montserrat text-gray-100 mb-6 relative z-10 tracking-wide">Financial Snapshot</h2>
            
            <div className="w-full h-64 relative z-10">
                {!hasData ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-600">
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                        </div>
                        <p className="text-sm font-medium">No data to display</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={metrics} margin={{ top: 20, right: 0, left: 0, bottom: 0 }} barSize={60}>
                            <defs>
                                <linearGradient id="grad-emerald" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#059669" stopOpacity={0.6} /></linearGradient>
                                <linearGradient id="grad-violet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" /><stop offset="100%" stopColor="#7c3aed" stopOpacity={0.6} /></linearGradient>
                                <linearGradient id="grad-crimson" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f43f5e" /><stop offset="100%" stopColor="#e11d48" stopOpacity={0.6} /></linearGradient>
                            </defs>
                            <XAxis dataKey="name" tick={{ fill: '#737373', fontSize: 12, fontWeight: 600 }} tickLine={false} axisLine={false} dy={10} />
                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} content={<CustomTooltip />} />
                            <Bar dataKey="value" radius={[12, 12, 4, 4]}>
                                <LabelList dataKey="value" position="top" formatter={(val: number) => `₹${(val/1000).toFixed(0)}k`} style={{ fill: '#a3a3a3', fontSize: '11px', fontWeight: '600' }} />
                                {metrics.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} stroke={entry.stroke} strokeWidth={1} style={{ filter: `drop-shadow(0 0 8px ${entry.stroke}40)` }} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
            
            {/* Legend */}
            <div className="flex justify-center gap-6 mt-4 relative z-10 border-t border-white/5 pt-4">
                {metrics.map((m) => (
                    <div key={m.name} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: m.stroke, boxShadow: `0 0 8px ${m.stroke}` }}></div>
                        <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">{m.name}</span>
                    </div>
                ))}
            </div>
        </GlassmorphicPanel>
    );
};

const RecentTransactionsPanel: FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
    const { transactions } = useContext(FinancialContext);
    
    const recentTransactions = useMemo(() => {
        return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);
    }, [transactions]);

    const categoryIcons: Record<string, string> = {
        'Food': '🍔', 'Shopping': '🛍️', 'Transport': '🚗', 'Housing': '🏠', 'Utilities': '💡',
        'Health': '❤️', 'Entertainment': '🎬', 'Groceries': '🛒', 'Salary': '💼',
        'Freelance': '🖋️', 'Investment': '📈', 'Savings': '🎯', 'EMI': '🏦',
        'Default': '💰'
    };

    return (
        <GlassmorphicPanel className="!p-5 animate-slide-up-fade-in !bg-[#0E0E10] border border-white/5 relative mt-6" style={{ animationDelay: '600ms' }}>
            <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold font-montserrat text-gray-100 tracking-wide">Recent Transactions</h2>
                {recentTransactions.length > 0 && <span className="text-xs bg-white/5 text-gray-400 px-2 py-1 rounded-lg border border-white/5">Last 4</span>}
            </div>

            <div className="space-y-3">
                {recentTransactions.length === 0 ? (
                    <div className="py-8 text-center text-gray-500">
                        <p className="text-sm">No recent activity.</p>
                        <p className="text-xs mt-1">Add a transaction to see it here.</p>
                    </div>
                ) : (
                    recentTransactions.map((t) => (
                        <div key={t.id} className="group flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all active:scale-[0.98]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-[14px] bg-[#18181B] flex items-center justify-center text-lg border border-white/5 shadow-inner">
                                    {categoryIcons[t.category] || categoryIcons['Default']}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors">{t.merchant}</p>
                                    <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mt-0.5">
                                        {new Date(t.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} • {t.category}
                                    </p>
                                </div>
                            </div>
                            <p className={`font-mono font-bold text-sm ${t.type === 'income' ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]' : 'text-gray-100'}`}>
                                {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN')}
                            </p>
                        </div>
                    ))
                )}
            </div>

            <button 
                onClick={() => onNavigate('transactions')}
                className="w-full mt-5 py-3 rounded-xl bg-gradient-to-r from-[#18181B] to-[#27272A] border border-white/10 text-sm font-bold text-gray-300 hover:text-white hover:border-white/20 transition-all shadow-lg shadow-black/20 flex items-center justify-center gap-2 group"
            >
                <span>View More</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
            </button>
        </GlassmorphicPanel>
    );
};

const VisionFooter: FC = () => {
    const LockIconFooter: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
    
    return (
        <div className="relative text-center px-6 py-20 mt-8 overflow-hidden">
            <div className="relative z-10 flex flex-col items-center">
                <svg width="80" height="80" viewBox="0 0 100 100" className="mx-auto mb-6 drop-shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                    <defs>
                        <linearGradient id="pathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.8)" />
                            <stop offset="100%" stopColor="rgba(251, 191, 36, 0.8)" />
                        </linearGradient>
                    </defs>
                    <path d="M50,10 C70,20 85,40 85,60 C85,80 65,95 50,90 C35,95 15,80 15,60 C15,40 30,20 50,10 Z" fill="none" stroke="url(#pathGradient)" strokeWidth="2" className="animate-draw-path" />
                    <path d="M50 25L55.878 37.756L69.511 39.756L59.815 49.022L61.756 62.657L50 56L38.244 62.657L40.185 49.022L30.489 39.756L44.122 37.756L50 25Z" fill="var(--glow-gold)" className="animate-pulse-star" style={{ animationDelay: '3s' }}/>
                </svg>

                <h2 className="text-3xl font-bold font-montserrat text-glow-gold mb-3 animate-slide-up-fade-in" style={{ animationDelay: '200ms' }}>
                    Your Journey to Financial Freedom
                </h2>
                <p className="text-gray-400 max-w-xl mx-auto mb-8 animate-slide-up-fade-in" style={{ animationDelay: '400ms' }}>
                    We're here to guide you, every step of the way. Your goals are our mission. Together, we build a future where your money works for you.
                </p>
                
                <div className="inline-flex items-center space-x-2 text-sm text-gray-500 bg-black/20 px-4 py-2 rounded-full border border-gray-800 animate-slide-up-fade-in" style={{ animationDelay: '600ms' }}>
                    <LockIconFooter />
                    <span>End-to-end encryption. Your privacy is our foundation.</span>
                </div>
            </div>
        </div>
    );
};


// --- MAIN HOME SCREEN COMPONENT ---

const HomeScreen: React.FC<{ onNavigate: (view: string, params?: any) => void }> = ({ onNavigate }) => {
    const { savingsGoals, showToast } = useContext(FinancialContext);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isAIModalOpen, setIsAIModalOpen] = useState(false);
    const [goalToFundId, setGoalToFundId] = useState<string | null>(null);
    const [showFreedomNotification, setShowFreedomNotification] = useState(false);
    
    useEffect(() => {
        if (showFreedomNotification) {
            showToast("Objective Complete: You're on the path to freedom!", "Congratulations!", <span>🎉</span>);
            setShowFreedomNotification(false);
        }
    }, [showFreedomNotification, showToast]);
    
    const handleConnectBankClick = () => {
        showToast(
            "This feature will allow you to securely link your bank accounts to automate transaction tracking, providing a complete and effortless financial overview.",
            "Bank Sync Coming Soon!",
            <span>🏦</span>
        );
    };

    const handleOpenAddFunds = (goalId: string) => {
        const goal = savingsGoals.find(g => g.id === goalId);
        if(goal) {
            setIsAddModalOpen(true);
        }
    }

    return (
        <>
            <div className="bg-[#0D1117] text-gray-200 min-h-screen">
                <div className="p-6 md:p-8 space-y-8 pb-32">
                    <HeroSection />
                    <ActionCarousel onNavigate={onNavigate} />
                    <NetWorthPanel onNavigate={onNavigate} />
                    <MonthlyFinancialFlowPanel />
                    <div className="flex gap-4 justify-center animate-slide-up-fade-in" style={{ animationDelay: '250ms' }}>
                       <button 
                           onClick={() => setIsAIModalOpen(true)}
                           className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold rounded-full shadow-lg shadow-purple-500/30 hover:scale-105 active:scale-95 transition-transform transform text-base"
                       >
                           <SparklesIcon className="h-5 w-5" />
                           <span>Add with AI</span>
                       </button>
                       <button 
                           onClick={() => setIsAddModalOpen(true)}
                           className="inline-flex items-center space-x-2 px-6 py-3 bg-black/20 border border-white/10 text-gray-300 font-semibold rounded-full hover:scale-105 hover:bg-white/5 active:scale-95 transition-transform transform text-base"
                       >
                           <PlusIcon />
                           <span>Add Manually</span>
                       </button>
                    </div>
                    <div className="text-center animate-slide-up-fade-in" style={{ animationDelay: '280ms' }}>
                        <button onClick={handleConnectBankClick} className="group inline-flex items-center space-x-3 px-6 py-3 bg-black/20 border border-white/10 rounded-full transition-all duration-300 hover:border-sky-400/50 hover:shadow-[0_0_15px_rgba(56,189,248,0.2)]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-400 transition-colors group-hover:text-sky-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                            <span className="font-semibold text-sm text-gray-300 group-hover:text-sky-300 transition-colors">
                                Automate with Secure Bank Sync
                            </span>
                        </button>
                    </div>
                    <AIActionCenter onNavigate={onNavigate} onOpenAddFunds={handleOpenAddFunds} />
                    <FinancialRoadmapPanel onNavigate={onNavigate} setShowFreedomNotification={setShowFreedomNotification} />
                    <FinancialOverviewCarousel onNavigate={onNavigate} />
                    <KeyFinancialMetricsPanel />
                    <RecentTransactionsPanel onNavigate={onNavigate} />
                </div>
                <VisionFooter />
            </div>
            <AddTransactionModal isVisible={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onNavigate={onNavigate} />
            <AITransactionModal isVisible={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} />
        </>
    );
};

export default HomeScreen;
