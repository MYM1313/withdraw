
import React, { useState, useMemo, FC, useContext, useEffect, useRef } from 'react';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { FinancialContext } from '../App';
import { InsurancePolicy } from '../types';
import GlassmorphicPanel from '../components/shared/Card';
import { ShieldCheckIcon } from '../components/icons/ShieldCheckIcon';
import { PlusCircleIcon } from '../components/icons/PlusCircleIcon';
import { XIcon } from '../components/icons/XIcon';
import { DittoIcon } from '../components/icons/DittoIcon';
import IconWrapper from '../components/shared/IconWrapper';
import { AIIcon } from '../components/icons/AIIcon';
import { CheckCircleIcon } from '../components/icons/CheckCircleIcon';
import { ChevronRightIcon } from '../components/icons/ChevronRightIcon';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { BookOpenIcon } from '../components/icons/BookOpenIcon';
import { ChevronDownIcon } from '../components/icons/ChevronDownIcon';
import { ClipboardCheckIcon } from '../components/icons/ClipboardCheckIcon';
import { LockIcon } from '../components/icons/LockIcon';
import { UserIcon } from '../components/icons/UserIcon';
import { MoneyGrowthIcon } from '../components/icons/MoneyGrowthIcon';
import { CalculatorIcon } from '../components/icons/CalculatorIcon';

// --- TYPES ---
interface CoverageRecommendation {
    term: number;
    health: number;
    isCalculated: boolean;
}

// --- HELPER COMPONENTS ---
const CountUp: FC<{ end: number; duration?: number; prefix?: string; suffix?: string; }> = ({ end, duration = 1500, prefix = "", suffix = "" }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        if (start === end) return;
        let startTimestamp: number | null = null;
        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            setCount(parseFloat((progress * (end - start)).toFixed(0)));
            if (progress < 1) window.requestAnimationFrame(step); else setCount(end);
        };
        window.requestAnimationFrame(step);
    }, [end, duration]);
    return <span>{prefix}{(count || 0).toLocaleString('en-IN')}{suffix}</span>;
};

const Logo: React.FC = () => (
    <svg width="42" height="42" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="barFaceGradient" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#5B8DEA"/>
                <stop offset="100%" stopColor="#3A6AC1"/>
            </linearGradient>
            <linearGradient id="barTopGradient" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#7CA3EE"/>
                <stop offset="100%" stopColor="#5B8DEA"/>
            </linearGradient>
            <filter id="starGlow">
                <feGaussianBlur in="SourceGraphic" stdDeviation="1.5"/>
            </filter>
        </defs>
        <circle cx="50" cy="50" r="47" fill="#0B142B"/>
        <g transform="translate(0, 5)">
            <rect x="22" y="40" width="14" height="45" fill="url(#barFaceGradient)"/>
            <path d="M22 40 L25 37 L39 37 L36 40 Z" fill="url(#barTopGradient)" />
            <rect x="40" y="53" width="14" height="32" fill="url(#barFaceGradient)"/>
            <path d="M40 53 L43 50 L57 50 L54 53 Z" fill="url(#barTopGradient)" />
            <rect x="58" y="35" width="14" height="50" fill="url(#barFaceGradient)"/>
            <path d="M58 35 L61 32 L75 32 L72 35 Z" fill="url(#barTopGradient)" />
            <rect x="76" y="25" width="14" height="60" fill="url(#barFaceGradient)"/>
            <path d="M76 25 L79 22 L93 22 L90 25 Z" fill="url(#barTopGradient)" />
        </g>
        <g fill="white" filter="url(#starGlow)">
            <path transform="translate(30 25) scale(0.5)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
            <path transform="translate(48 18) scale(0.65)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
            <path transform="translate(68 22) scale(0.6)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
            <path transform="translate(82 17) scale(0.4)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
        </g>
    </svg>
);


// --- REFINED PANELS & MODALS ---

const VaultHeaderPanel: FC<{ onNavigate: (view: string) => void; }> = ({ onNavigate }) => {
    const taglines = ["Protect your wealth, secure your future.", "Insurance: Your financial seatbelt.", "Building a shield for your loved ones."];
    const [taglineIndex, setTaglineIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setTaglineIndex(prev => (prev + 1) % taglines.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <GlassmorphicPanel className="!p-4 animate-slide-up-fade-in transition-all duration-300 !bg-gradient-to-r !from-[#10141b] !to-[#1a1f2e] !border-white/10">
            <div className="flex justify-between items-center">
                <div className="flex-1 overflow-hidden">
                    <h1 className="text-xl font-bold text-gray-100">Insurance Vault</h1>
                    <div className="relative h-4 mt-1">
                        <p key={taglineIndex} className="text-xs text-gray-400 absolute inset-0 animate-rotating-text-in">{taglines[taglineIndex]}</p>
                    </div>
                </div>
            </div>
        </GlassmorphicPanel>
    );
};

// --- AI CALCULATOR MODAL ---
const AICoverageCalculatorModal: FC<{ onClose: () => void; onCalculate: (data: CoverageRecommendation) => void }> = ({ onClose, onCalculate }) => {
    const [age, setAge] = useState('');
    const [income, setIncome] = useState('');
    const [dependents, setDependents] = useState('');
    const [existingTermCover, setExistingTermCover] = useState('');
    const [existingHealthCover, setExistingHealthCover] = useState('');
    const [emergencyFunds, setEmergencyFunds] = useState('');
    const [healthStatus, setHealthStatus] = useState('Good');
    const [termPreference, setTermPreference] = useState('Till 65');
    const [riskAppetite, setRiskAppetite] = useState('Medium');
    const [calculated, setCalculated] = useState<CoverageRecommendation | null>(null);

    const handleCalculate = () => {
        const ageNum = parseFloat(age) || 30;
        const incomeNum = parseFloat(income) || 0;
        const dependentsNum = parseFloat(dependents) || 0;
        const existingTermNum = parseFloat(existingTermCover) || 0;
        const existingHealthNum = parseFloat(existingHealthCover) || 0;
        const emergencyNum = parseFloat(emergencyFunds) || 0;

        // --- LOGIC ---
        let incomeMultiplier = 20;
        if (ageNum > 40) incomeMultiplier = 15;
        if (ageNum > 50) incomeMultiplier = 10;

        let termNeed = (incomeNum * incomeMultiplier) + (dependentsNum * 1500000);
        termNeed -= (existingTermNum + emergencyNum);
        if (termNeed < 0) termNeed = 0;

        let healthNeed = 500000; // Base
        healthNeed += (dependentsNum * 300000);
        
        if (ageNum > 45) healthNeed += 300000;
        if (healthStatus === 'Pre-existing Condition') healthNeed += 500000;
        if (healthStatus === 'Average') healthNeed += 200000;
        
        if (incomeNum > 1500000) healthNeed += 500000;

        if (riskAppetite === 'High') {
            healthNeed *= 1.2; 
        }

        healthNeed -= existingHealthNum;
        if (healthNeed < 0) healthNeed = 0;

        termNeed = Math.ceil(termNeed / 100000) * 100000;
        healthNeed = Math.ceil(healthNeed / 100000) * 100000;

        setCalculated({ term: termNeed, health: healthNeed, isCalculated: true });
    };

    const handleSave = () => {
        if (calculated) {
            onCalculate(calculated);
            onClose();
        }
    };

    const PremiumInput: FC<{label: string, value: string, onChange: (v: string) => void, placeholder?: string, type?: string}> = ({label, value, onChange, placeholder, type="number"}) => (
        <div>
            <label className="text-xs font-bold text-sky-200/70 uppercase tracking-wider mb-1.5 block">{label}</label>
            <input 
                type={type} 
                value={value} 
                onChange={e => onChange(e.target.value)} 
                placeholder={placeholder}
                className="w-full bg-[#0F1115]/80 border border-sky-500/20 rounded-xl p-3.5 text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder:text-gray-600 font-medium shadow-inner"
            />
        </div>
    );

    const PremiumSelect: FC<{label: string, value: string, onChange: (v: string) => void, children: React.ReactNode}> = ({label, value, onChange, children}) => (
        <div>
            <label className="text-xs font-bold text-sky-200/70 uppercase tracking-wider mb-1.5 block">{label}</label>
            <div className="relative">
                <select 
                    value={value} 
                    onChange={e => onChange(e.target.value)} 
                    className="w-full bg-[#0F1115]/80 border border-sky-500/20 rounded-xl p-3.5 text-white focus:ring-2 focus:ring-sky-500 appearance-none font-medium shadow-inner"
                >
                    {children}
                </select>
                <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-end justify-center z-[100]" onClick={onClose}>
            <div className="w-full bg-gradient-to-b from-[#11141d] to-[#050505] border-t border-sky-500/30 rounded-t-[32px] max-h-[92vh] flex flex-col animate-slide-up shadow-2xl shadow-sky-900/40" onClick={e => e.stopPropagation()}>
                <div className="flex justify-center pt-4"><div className="w-12 h-1.5 bg-gray-700 rounded-full"></div></div>
                
                <div className="p-6 pb-2 text-center">
                    <div className="inline-flex items-center justify-center p-3 bg-sky-500/10 rounded-2xl border border-sky-500/30 mb-3 shadow-[0_0_15px_rgba(56,189,248,0.15)]">
                        <AIIcon className="h-8 w-8 text-sky-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-white to-sky-200 font-montserrat">AI Coverage Calculator</h2>
                    <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">Provide your details for a precise, AI-driven protection plan.</p>
                </div>

                <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-8 no-scrollbar">
                    {!calculated ? (
                        <div className="space-y-5 animate-fade-in">
                            <div className="grid grid-cols-2 gap-4">
                                <PremiumInput label="Age" value={age} onChange={setAge} placeholder="28" />
                                <PremiumInput label="Annual Income (₹)" value={income} onChange={setIncome} placeholder="1200000" />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <PremiumInput label="Dependents" value={dependents} onChange={setDependents} placeholder="2" />
                                <PremiumSelect label="Health Status" value={healthStatus} onChange={setHealthStatus}>
                                    <option>Excellent</option>
                                    <option>Good</option>
                                    <option>Average</option>
                                    <option>Pre-existing Condition</option>
                                </PremiumSelect>
                            </div>

                            <PremiumSelect label="Term Preference" value={termPreference} onChange={setTermPreference}>
                                <option>Till 60 (Retirement)</option>
                                <option>Till 65</option>
                                <option>Till 75</option>
                                <option>Till 85 (Legacy)</option>
                                <option>Whole Life</option>
                            </PremiumSelect>

                            <div className="grid grid-cols-2 gap-4">
                                <PremiumInput label="Existing Term Cover" value={existingTermCover} onChange={setExistingTermCover} placeholder="0" />
                                <PremiumInput label="Existing Health Cover" value={existingHealthCover} onChange={setExistingHealthCover} placeholder="0" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <PremiumInput label="Emergency Funds" value={emergencyFunds} onChange={setEmergencyFunds} placeholder="300000" />
                                <PremiumSelect label="Risk Appetite" value={riskAppetite} onChange={setRiskAppetite}>
                                    <option>Low (Basic Cover)</option>
                                    <option>Medium (Balanced)</option>
                                    <option>High (Comprehensive)</option>
                                </PremiumSelect>
                            </div>

                            <button onClick={handleCalculate} className="w-full mt-2 py-4 bg-gradient-to-r from-sky-600 to-blue-700 text-white font-bold text-lg rounded-2xl shadow-lg shadow-sky-500/20 active:scale-95 transition-transform border border-sky-400/20">
                                Calculate My Plan
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-fade-in">
                            <div className="bg-gradient-to-br from-[#1a2236] to-[#111318] border border-sky-500/30 rounded-[24px] p-6 relative overflow-hidden shadow-2xl">
                                <div className="absolute top-0 right-0 p-3 bg-sky-500/20 rounded-bl-2xl text-[10px] font-bold text-sky-300 border-l border-b border-sky-500/20 backdrop-blur-md">AI RECOMMENDED</div>
                                
                                <div className="space-y-8">
                                    <div className="relative">
                                        <div className="flex justify-between items-end mb-2">
                                            <div>
                                                <p className="text-sky-300 text-xs font-bold uppercase tracking-widest mb-1">Term Life Insurance</p>
                                                <span className="text-3xl font-extrabold text-white tracking-tight">₹{(calculated.term / 10000000).toFixed(2)} <span className="text-lg font-medium text-gray-400">Cr</span></span>
                                            </div>
                                            <div className="p-2 bg-sky-500/20 rounded-lg text-sky-300 border border-sky-500/20"><ShieldCheckIcon className="w-6 h-6" /></div>
                                        </div>
                                        <p className="text-xs text-gray-400 leading-relaxed">Coverage until age {termPreference.replace(/\D/g,'') || '60'}. Protects your income and dependents.</p>
                                    </div>

                                    <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                                    <div className="relative">
                                        <div className="flex justify-between items-end mb-2">
                                            <div>
                                                <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">Health Insurance</p>
                                                <span className="text-3xl font-extrabold text-white tracking-tight">₹{(calculated.health / 100000).toFixed(0)} <span className="text-lg font-medium text-gray-400">Lakhs</span></span>
                                            </div>
                                            <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-300 border border-emerald-500/20"><ShieldCheckIcon className="w-6 h-6" /></div>
                                        </div>
                                        <p className="text-xs text-gray-400 leading-relaxed">Comprehensive family floater. Sufficient for major urban hospitalizations.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={() => setCalculated(null)} className="flex-1 py-3.5 bg-white/5 border border-white/10 text-gray-300 font-bold rounded-2xl hover:bg-white/10 transition-colors">Recalculate</button>
                                <button onClick={handleSave} className="flex-[1.5] py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-transform border border-emerald-500/20">Save to Dashboard</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const GapsAndRecommendationsPanel: FC<{ policies: InsurancePolicy[]; recommendation: CoverageRecommendation | null; onOpenCalculator: () => void; refProp: React.Ref<HTMLDivElement>}> = ({ policies, recommendation, onOpenCalculator, refProp }) => {
    const currentHealth = policies.filter(p => p.type === 'Health').reduce((sum, p) => sum + p.coverage, 0);
    const currentTerm = policies.filter(p => p.type === 'Term Life' || p.type === 'Term').reduce((sum, p) => sum + p.coverage, 0);

    const healthGap = recommendation ? Math.max(0, recommendation.health - currentHealth) : 0; 
    const termGap = recommendation ? Math.max(0, recommendation.term - currentTerm) : 0; 

    const hasRecommendation = !!recommendation;

    return (
        <div ref={refProp} className="animate-slide-up-fade-in" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="text-xl font-bold text-gray-100">Coverage Gaps</h2>
                <button 
                    onClick={onOpenCalculator} 
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-600 to-blue-600 text-white text-xs font-bold rounded-full shadow-lg shadow-sky-500/20 active:scale-95 transition-transform border border-sky-400/20"
                >
                    <AIIcon className="h-4 w-4" />
                    <span>Calculate with AI</span>
                </button>
            </div>

            <div className="flex space-x-4 overflow-x-auto no-scrollbar pb-2 -mx-6 px-6">
                <div className="flex-shrink-0 w-[85vw] max-w-sm">
                    <GlassmorphicPanel className="!p-6 h-full flex flex-col justify-between !bg-gradient-to-br !from-[#1a1f2e] !to-[#0f1115] !border-white/10 !rounded-[28px]">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></div>
                                    <h3 className="text-lg font-bold text-gray-100">Term Life Gap</h3>
                                </div>
                                <p className="text-xs text-gray-400 font-medium">Income Replacement</p>
                            </div>
                            <div className="p-2.5 bg-orange-500/10 rounded-xl border border-orange-500/20 text-orange-400 shadow-lg shadow-orange-500/5">
                                <ShieldCheckIcon className="h-6 w-6" />
                            </div>
                        </div>
                        
                        {hasRecommendation ? (
                            <div className="space-y-3">
                                <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Shortfall</p>
                                    <p className={`text-3xl font-extrabold tracking-tight ${termGap > 0 ? 'text-orange-400' : 'text-green-400'}`}>
                                        ₹{termGap > 0 ? termGap.toLocaleString('en-IN') : '0'}
                                    </p>
                                </div>
                                <div className="flex justify-between text-xs text-gray-400 px-2">
                                    <span>Current: ₹{currentTerm.toLocaleString()}</span>
                                    <span className="text-sky-300">Goal: ₹{(recommendation?.term || 0).toLocaleString()}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-black/20 rounded-2xl p-6 border border-white/5 text-center flex flex-col items-center justify-center h-32">
                                <p className="text-sm text-gray-400 font-medium">Unlock your personalized gap analysis.</p>
                            </div>
                        )}
                    </GlassmorphicPanel>
                </div>

                <div className="flex-shrink-0 w-[85vw] max-w-sm">
                    <GlassmorphicPanel className="!p-6 h-full flex flex-col justify-between !bg-gradient-to-br !from-[#1a1f2e] !to-[#0f1115] !border-white/10 !rounded-[28px]">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></div>
                                    <h3 className="text-lg font-bold text-gray-100">Health Gap</h3>
                                </div>
                                <p className="text-xs text-gray-400 font-medium">Medical Emergency</p>
                            </div>
                            <div className="p-2.5 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400 shadow-lg shadow-red-500/5">
                                <ShieldCheckIcon className="h-6 w-6" />
                            </div>
                        </div>

                        {hasRecommendation ? (
                            <div className="space-y-3">
                                <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Shortfall</p>
                                    <p className={`text-3xl font-extrabold tracking-tight ${healthGap > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                        ₹{healthGap > 0 ? healthGap.toLocaleString('en-IN') : '0'}
                                    </p>
                                </div>
                                <div className="flex justify-between text-xs text-gray-400 px-2">
                                    <span>Current: ₹{currentHealth.toLocaleString()}</span>
                                    <span className="text-sky-300">Goal: ₹{(recommendation?.health || 0).toLocaleString()}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-black/20 rounded-2xl p-6 border border-white/5 text-center flex flex-col items-center justify-center h-32">
                                <p className="text-sm text-gray-400 font-medium">Unlock your personalized gap analysis.</p>
                            </div>
                        )}
                    </GlassmorphicPanel>
                </div>
            </div>
        </div>
    );
}

const InsuranceActionCarousel: FC<{ onNavigate: (view: string, params?: any) => void }> = ({ onNavigate }) => {
    const actions = [
        {
            title: "Ask AI Advisor",
            desc: "Instant answers on claims & policies.",
            icon: <AIIcon className="h-6 w-6 text-purple-200" />,
            bg: "bg-gradient-to-br from-[#2e1065] to-[#1e1b4b]", // Dark purple to deep indigo
            border: "border-purple-500/30",
            onClick: () => onNavigate('aiChat')
        },
        {
            title: "Learning Hub",
            desc: "Master insurance concepts.",
            icon: <BookOpenIcon className="h-6 w-6 text-sky-200" />,
            bg: "bg-gradient-to-br from-[#0c4a6e] to-[#082f49]", // Dark sky to deep blue
            border: "border-sky-500/30",
            onClick: () => onNavigate('learning', { category: 'Insurance' })
        },
        {
            title: "Start Learning",
            desc: "Expert Masterclass",
            icon: <LockIcon className="h-6 w-6 text-amber-200" />,
            bg: "bg-gradient-to-br from-[#451a03] to-[#2a1205]", // Dark amber/brown
            border: "border-amber-500/30",
            onClick: () => {},
            isComingSoon: true
        }
    ];

    return (
        <div className="animate-slide-up-fade-in overflow-x-auto no-scrollbar flex space-x-4 pb-4 -mx-6 px-6 pt-2">
            {actions.map((action, idx) => (
                <GlassmorphicPanel
                    key={idx}
                    onClick={action.onClick}
                    className={`
                        relative flex-shrink-0 w-64 !p-5 cursor-pointer group transition-all duration-300 
                        ${action.bg} ${action.border} hover:border-white/30 hover:scale-[1.02] active:scale-[0.98]
                        flex flex-col justify-between h-40 !rounded-[24px] shadow-xl
                    `}
                >
                    {action.isComingSoon && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-[24px] border border-white/5">
                            <span className="text-xs font-bold text-white uppercase tracking-widest bg-white/10 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-md">Coming Soon</span>
                        </div>
                    )}
                    
                    <div className="flex justify-between items-start">
                        <div className="p-3 bg-white/10 rounded-2xl border border-white/10 shadow-lg backdrop-blur-md group-hover:scale-110 transition-transform duration-500">
                            {action.icon}
                        </div>
                    </div>
                    
                    <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-white transition-colors tracking-tight">{action.title}</h3>
                        <p className="text-xs text-gray-300/80 mt-1 font-medium">{action.desc}</p>
                    </div>
                </GlassmorphicPanel>
            ))}
        </div>
    );
};

const CoreFeaturesPanel: FC<{ onWhyDittoClick: () => void }> = ({ onWhyDittoClick }) => {
    return (
        <GlassmorphicPanel className="!p-0 animate-slide-up-fade-in !bg-gradient-to-br !from-[#0F2027] !to-[#203A43] !border-teal-500/30 animate-active-glow-green overflow-hidden" style={{ animationDelay: '500ms' }}>
            <div className="p-6 relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                
                <div className="flex items-center justify-between mb-4 relative z-10">
                     <div>
                        <h2 className="text-xl font-bold text-white">Buy Insurance Right</h2>
                        <p className="text-xs text-teal-200 mt-1 font-medium tracking-wide">POWERED BY DITTO</p>
                     </div>
                     <div className="p-2.5 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 shadow-lg"><DittoIcon className="w-8 h-8" /></div>
                </div>
                
                <p className="text-sm text-gray-300 mb-6 leading-relaxed font-medium opacity-90">We've partnered with Ditto to provide you with the best, most honest insurance advice. No spam, no mis-selling.</p>
                
                <div className="grid grid-cols-1 gap-3 mb-6">
                    <div className="bg-black/30 p-3.5 rounded-xl flex items-center gap-3 border border-teal-500/10">
                        <div className="p-1.5 bg-teal-500/20 rounded-full"><CheckCircleIcon className="w-4 h-4 text-teal-400"/></div>
                        <span className="text-sm font-semibold text-gray-200">Unbiased Advice</span>
                    </div>
                    <div className="bg-black/30 p-3.5 rounded-xl flex items-center gap-3 border border-teal-500/10">
                        <div className="p-1.5 bg-teal-500/20 rounded-full"><CheckCircleIcon className="w-4 h-4 text-teal-400"/></div>
                        <span className="text-sm font-semibold text-gray-200">30-Min Free Consultation</span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button onClick={onWhyDittoClick} className="flex-1 py-3.5 bg-white/5 text-teal-200 font-bold rounded-xl hover:bg-white/10 transition-colors text-sm border border-white/10">Why Ditto?</button>
                    <a href="https://joinditto.in/" target="_blank" rel="noopener noreferrer" className="flex-[1.5]">
                        <button className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-teal-500/20 transform hover:scale-[1.02] active:scale-95 transition-all text-sm flex items-center justify-center gap-2">
                            <span>Explore Plans</span>
                            <ChevronRightIcon className="w-4 h-4" />
                        </button>
                    </a>
                </div>
            </div>
        </GlassmorphicPanel>
    );
};

const ChecklistPanel: FC<{ onOpenDetails: () => void }> = ({ onOpenDetails }) => {
    const checklistItems = [
        "Assess your financial dependents.",
        "Calculate your Human Life Value (HLV).",
        "Compare policies & claim settlement ratios.",
    ];
    return (
        <GlassmorphicPanel className="!p-5 animate-slide-up-fade-in !bg-[#131620]" style={{ animationDelay: '100ms' }}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2"><ClipboardCheckIcon className="text-sky-400 h-5 w-5"/> Buying Checklist</h2>
                </div>
                <button onClick={onOpenDetails} className="text-xs font-semibold text-sky-400 hover:text-sky-300 bg-sky-900/20 border border-sky-500/20 px-3 py-1.5 rounded-lg transition-colors">View All</button>
            </div>
            <div className="space-y-3">
                {checklistItems.map((item, i) => (
                    <div key={i} className="flex items-start space-x-3 text-sm">
                        <div className="w-5 h-5 flex-shrink-0 bg-sky-900/30 rounded-full flex items-center justify-center text-xs text-sky-400 border border-sky-500/30 font-bold mt-0.5">{i + 1}</div>
                        <p className="text-gray-300 leading-tight">{item}</p>
                    </div>
                ))}
            </div>
        </GlassmorphicPanel>
    );
};

const ChecklistDetailModal: FC<{ onClose: () => void }> = ({ onClose }) => {
    const [activeTab, setActiveTab] = useState('Term');
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[80] flex items-end" onClick={onClose}>
            <div className="w-full bg-gradient-to-t from-[#0F0F1F] to-[#1e1e1e] border-t-2 border-sky-500/50 rounded-t-3xl max-h-[85vh] flex flex-col animate-slide-up" onClick={e=>e.stopPropagation()}>
                <header className="p-4 flex-shrink-0 border-b border-white/10">
                    <div className="flex justify-center mb-2"><div className="w-16 h-1.5 bg-gray-700 rounded-full"></div></div>
                    <h2 className="text-xl font-bold text-center">Insurance Buying Guide</h2>
                </header>
                <div className="p-4 flex-shrink-0">
                     <div className="flex bg-gray-900/50 p-1 rounded-full"><button onClick={() => setActiveTab('Term')} className={`flex-1 py-2 rounded-full font-semibold transition-all ${activeTab === 'Term' ? 'bg-sky-500 text-white' : 'text-gray-400'}`}>Term Insurance</button><button onClick={() => setActiveTab('Health')} className={`flex-1 py-2 rounded-full font-semibold transition-all ${activeTab === 'Health' ? 'bg-sky-500 text-white' : 'text-gray-400'}`}>Health Insurance</button></div>
                </div>
                <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
                    <p className="text-sm text-center text-gray-400">A detailed step-by-step guide on how to complete each checklist item for your chosen insurance type will appear here.</p>
                </div>
            </div>
        </div>
    );
}

const WhyDittoModal: FC<{ onClose: () => void }> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[80] flex items-end" onClick={onClose}>
        <div className="w-full bg-[#10141f] border-t-2 border-teal-500/50 rounded-t-3xl max-h-[70vh] flex flex-col animate-slide-up" onClick={e=>e.stopPropagation()}>
            <header className="p-6 flex-shrink-0 text-center relative border-b border-white/5">
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-800 rounded-full"></div>
                <button onClick={onClose} className="absolute top-5 right-5 p-2 bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors"><XIcon /></button>
                <div className="mt-4 flex justify-center items-center gap-4">
                    <Logo />
                    <div className="text-2xl text-gray-600 font-thin">&times;</div>
                    <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md"><DittoIcon className="w-8 h-8" /></div>
                </div>
                <h2 className="text-2xl font-bold text-gray-100 mt-4">Why we trust Ditto</h2>
                <p className="text-sm text-gray-400 mt-1">Unbiased advice, stellar support.</p>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 no-scrollbar">
                <div className="bg-white/5 p-4 rounded-2xl flex items-start gap-4 border border-white/5">
                    <div className="p-2 bg-teal-500/20 rounded-xl text-teal-400"><CheckCircleIcon className="w-5 h-5"/></div>
                    <div>
                        <h3 className="font-bold text-gray-200 text-base">Honest & Unbiased Advice</h3>
                        <p className="text-sm text-gray-400 mt-1 leading-relaxed">Ditto advisors have a strict "no-spam" policy and are trained to give genuine advice, not just sell policies.</p>
                    </div>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl flex items-start gap-4 border border-white/5">
                    <div className="p-2 bg-teal-500/20 rounded-xl text-teal-400"><CheckCircleIcon className="w-5 h-5"/></div>
                    <div>
                        <h3 className="font-bold text-gray-200 text-base">Free Consultation</h3>
                        <p className="text-sm text-gray-400 mt-1 leading-relaxed">You can book a free call to understand your needs without any pressure to buy.</p>
                    </div>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl flex items-start gap-4 border border-white/5">
                    <div className="p-2 bg-teal-500/20 rounded-xl text-teal-400"><CheckCircleIcon className="w-5 h-5"/></div>
                    <div>
                        <h3 className="font-bold text-gray-200 text-base">End-to-End Claim Support</h3>
                        <p className="text-sm text-gray-400 mt-1 leading-relaxed">In the unfortunate event of a claim, their team promises to help you and your family navigate the process, free of charge.</p>
                    </div>
                </div>
            </div>
            <div className="p-6 border-t border-white/10">
                 <a href="https://joinditto.in/" target="_blank" rel="noopener noreferrer">
                    <button className="w-full py-4 bg-teal-500 text-white font-bold text-lg rounded-2xl shadow-lg shadow-teal-500/20 active:scale-95 transition-transform">
                        Visit Ditto
                    </button>
                </a>
            </div>
        </div>
    </div>
);

const MyPoliciesWalletPanel: FC<{ policies: InsurancePolicy[] }> = ({ policies }) => {
    const { addInsurancePolicy, updateInsurancePolicy, deleteInsurancePolicy } = useContext(FinancialContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState<InsurancePolicy | null>(null);

    const handleAddClick = () => { setEditingPolicy(null); setIsModalOpen(true); };
    const handleEditClick = (policy: InsurancePolicy) => { setEditingPolicy(policy); setIsModalOpen(true); };
    const handleSavePolicy = (policyData: Omit<InsurancePolicy, 'id'>, id?: string) => {
        if (id) updateInsurancePolicy(id, policyData); else addInsurancePolicy(policyData);
        setIsModalOpen(false);
    };

    const summary = useMemo(() => ({
        count: policies.length,
        coverage: policies.reduce((s, p) => s + p.coverage, 0),
        premium: policies.reduce((s, p) => s + (p.premiumFrequency === 'Monthly' ? p.premium * 12 : p.premium), 0)
    }), [policies]);

    return (
        <>
            <GlassmorphicPanel className="!p-5 animate-slide-up-fade-in !bg-[#151518]" style={{ animationDelay: '400ms' }}>
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold text-gray-100">My Policies Wallet</h2><button onClick={handleAddClick} className="flex items-center space-x-1 text-xs font-bold text-sky-300 bg-sky-900/30 border border-sky-500/30 px-3 py-1.5 rounded-lg hover:bg-sky-900/50 transition-colors"><PlusCircleIcon className="w-4 h-4"/><span>ADD</span></button></div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex justify-around text-center mb-4"><div><p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Policies</p><p className="font-bold text-lg text-gray-100">{summary.count}</p></div><div className="w-px bg-gray-700/50"></div><div><p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Coverage</p><p className="font-bold text-lg text-gray-100">₹<CountUp end={summary.coverage} /></p></div><div className="w-px bg-gray-700/50"></div><div><p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Premium/Yr</p><p className="font-bold text-lg text-gray-100">₹<CountUp end={summary.premium} /></p></div></div>
                {policies.length > 0 ? <div className="space-y-3 max-h-72 overflow-y-auto no-scrollbar pr-2">{policies.map(p => <div key={p.id} className="bg-white/5 border border-white/5 p-4 rounded-xl animate-fade-in hover:bg-white/10 transition-colors"><div className="flex justify-between items-start"><div><p className="font-bold text-gray-200">{p.provider}</p><p className="text-xs text-gray-400 font-mono mt-0.5">Cover: ₹{(p.coverage || 0).toLocaleString('en-IN')}</p></div><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${p.type === 'Health' ? 'bg-green-900/20 text-green-400 border-green-500/20' : 'bg-blue-900/20 text-blue-400 border-blue-500/20'}`}>{p.type}</span></div><div className="flex justify-between items-end mt-3 pt-3 border-t border-white/5"><div><p className="text-[10px] text-gray-500 uppercase tracking-wider">Premium</p><p className="text-sm font-semibold text-gray-200">₹{(p.premium || 0).toLocaleString('en-IN')} / {p.premiumFrequency === 'Monthly' ? 'mo' : 'yr'}</p></div><div className="flex items-center gap-3 text-xs font-semibold"><button onClick={() => handleEditClick(p)} className="text-sky-400 hover:text-sky-300">Edit</button><button onClick={() => deleteInsurancePolicy(p.id)} className="text-red-400/80 hover:text-red-400">Delete</button></div></div></div>)}</div> : <p className="text-center text-gray-500 p-8 text-sm">Your policy wallet is empty.</p>}
            </GlassmorphicPanel>
            {isModalOpen && <AddEditPolicyModal onClose={() => setIsModalOpen(false)} onSave={handleSavePolicy} policyToEdit={editingPolicy} />}
        </>
    );
};

const AddEditPolicyModal: FC<{onClose:() => void, onSave: (policy: Omit<InsurancePolicy, 'id'>, id?: string) => void, policyToEdit: InsurancePolicy | null}> = ({onClose, onSave, policyToEdit}) => {
    const [provider, setProvider] = useState(policyToEdit?.provider || '');
    const [type, setType] = useState<'Term Life' | 'Health' | 'Car' | 'Other'>(policyToEdit?.type || 'Health');
    const [coverage, setCoverage] = useState(policyToEdit?.coverage?.toString() || '');
    const [premium, setPremium] = useState(policyToEdit?.premium?.toString() || '');
    const [premiumFrequency, setPremiumFrequency] = useState<'Monthly' | 'Annually'>(policyToEdit?.premiumFrequency || 'Annually');
    const [renewalDate, setRenewalDate] = useState(policyToEdit?.premiumDueDate.split('T')[0] || new Date().toISOString().split('T')[0]);

    const handleSave = () => {
        if(provider && coverage && premium && parseFloat(coverage) > 0 && parseFloat(premium) > 0) {
            onSave({provider, type, coverage: parseFloat(coverage), premium: parseFloat(premium), premiumFrequency, premiumDueDate: renewalDate, expiryDate: renewalDate}, policyToEdit?.id);
        } else { alert("Please fill all fields with valid values."); }
    }
    return <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"><GlassmorphicPanel className="w-full max-w-md"><h2 className="text-xl font-bold mb-4">{policyToEdit ? 'Edit' : 'Add'} Policy</h2><div className="space-y-4"><input value={provider} onChange={e=>setProvider(e.target.value)} placeholder="Provider / Policy Name" className="w-full bg-black/30 p-3 rounded-lg border border-gray-700 text-white" /><select value={type} onChange={e=>setType(e.target.value as any)} className="w-full bg-black/30 p-3 rounded-lg border border-gray-700 text-white"><option>Health</option><option>Term Life</option><option>Car</option><option>Other</option></select><input value={coverage} onChange={e=>setCoverage(e.target.value)} type="number" placeholder="Coverage Amount (₹)" className="w-full bg-black/30 p-3 rounded-lg border border-gray-700 text-white" /><div className="flex gap-2"><input value={premium} onChange={e=>setPremium(e.target.value)} type="number" placeholder="Premium (₹)" className="w-2/3 bg-black/30 p-3 rounded-lg border border-gray-700 text-white" /><select value={premiumFrequency} onChange={e=>setPremiumFrequency(e.target.value as any)} className="w-1/3 bg-black/30 p-3 rounded-lg border border-gray-700 text-white"><option>Annually</option><option>Monthly</option></select></div><div><label className="text-xs text-gray-400">Next Premium Due</label><input value={renewalDate} onChange={e=>setRenewalDate(e.target.value)} type="date" className="w-full bg-black/30 p-3 rounded-lg border border-gray-700 mt-1 text-white" /></div></div><button onClick={handleSave} className="w-full mt-6 py-3 bg-sky-600 rounded-lg font-semibold text-white">Save Policy</button><button onClick={onClose} className="w-full mt-2 py-2 bg-gray-800/50 rounded-lg text-gray-300">Cancel</button></GlassmorphicPanel></div>;
};

const VisualInsightsPanel: FC<{ policies: InsurancePolicy[] }> = ({ policies }) => {
    const [activeChart, setActiveChart] = useState<'coverage' | 'premium'>('coverage');
    const { pieData, barData } = useMemo(() => {
        const COLORS = { 'Term Life': '#0ea5e9', 'Health': '#10b981', 'Car': '#f97316', 'Other': '#6366f1' };
        const coverage = policies.reduce((a,p) => ({...a, [p.type]: (a[p.type]||0)+p.coverage}), {} as Record<string,number>);
        const premium = policies.reduce((a,p) => ({...a, [p.type]: (a[p.type]||0)+(p.premiumFrequency==='Monthly'?p.premium*12:p.premium)}), {} as Record<string,number>);
        return {
            pieData: Object.entries(coverage).map(([name, value]) => ({ name, value, fill: COLORS[name as keyof typeof COLORS] || '#9ca3af' })),
            barData: Object.entries(premium).map(([name, value]) => ({ name, value, fill: COLORS[name as keyof typeof COLORS] || '#9ca3af' }))
        };
    }, [policies]);

    if (policies.length === 0) {
        return (
            <GlassmorphicPanel className="!p-5 animate-slide-up-fade-in" style={{ animationDelay: '600ms' }}>
                 <h2 className="text-xl font-bold mb-4 text-gray-100">Visual Insights</h2>
                 <div className="text-center py-12 text-gray-500 text-sm">Add policies to unlock analytics.</div>
            </GlassmorphicPanel>
        );
    }

    return(
        <GlassmorphicPanel className="!p-5 animate-slide-up-fade-in" style={{ animationDelay: '600ms' }}>
            <h2 className="text-xl font-bold mb-4 text-gray-100">Visual Insights</h2>
            <div className="flex justify-center bg-black/20 p-1 rounded-full mb-4 border border-white/5"><button onClick={()=>setActiveChart('coverage')} className={`px-4 py-1.5 w-1/2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${activeChart==='coverage'?'bg-sky-600 text-white shadow-lg':'text-gray-400'}`}>Coverage</button><button onClick={()=>setActiveChart('premium')} className={`px-4 py-1.5 w-1/2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${activeChart==='premium'?'bg-sky-600 text-white shadow-lg':'text-gray-400'}`}>Premium</button></div>
            <div className="relative h-64 overflow-hidden"><div className={`absolute inset-0 transition-all duration-500 ease-in-out ${activeChart === 'premium' ? 'opacity-0 -translate-x-full' : 'opacity-100 translate-x-0'}`}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} stroke="none" label={(e) => `${(e.percent * 100).toFixed(0)}%`} /><Tooltip contentStyle={{background: '#1C1C1E', border: '1px solid #333', borderRadius: '12px', color: '#fff'}} formatter={(v:number) => `₹${(v || 0).toLocaleString('en-IN')}`} /></PieChart></ResponsiveContainer></div><div className={`absolute inset-0 transition-all duration-500 ease-in-out ${activeChart === 'premium' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}><ResponsiveContainer width="100%" height="100%"><BarChart data={barData} layout="vertical" margin={{right: 50}}><XAxis type="number" hide /><YAxis type="category" dataKey="name" hide /><Tooltip cursor={{fill: 'transparent'}} contentStyle={{background: '#1C1C1E', border: '1px solid #333', borderRadius: '12px', color: '#fff'}} formatter={(v:number) => `₹${(v || 0).toLocaleString('en-IN')}/yr`} /><Bar dataKey="value" radius={[0,8,8,0]} barSize={20} label={{ position: 'right', fill: '#9ca3af', fontSize: 10, formatter: (v:number) => `₹${(v/1000).toFixed(0)}k` }}>{barData.map(e => <Cell key={e.name} fill={e.fill} />)}</Bar></BarChart></ResponsiveContainer></div></div>
        </GlassmorphicPanel>
    );
};

const FaqPanel: FC<{ onNavigate: (v: string) => void; refProp: React.Ref<HTMLDivElement>}> = ({ onNavigate, refProp }) => {
    const allFaqs = [{ q: "What’s the right age to buy term insurance?", a: "The best age is as early as possible, ideally in your 20s. Premiums are significantly lower when you are young and healthy." },{ q: "Can I hold multiple health policies?", a: "Yes, you can hold multiple health insurance policies. You can claim from any of them, but the total claim amount cannot exceed the actual medical expense." },{ q: "Why choose Ditto?", a: "Ditto offers unbiased, spam-free advice from certified advisors and provides excellent claim support, making the process hassle-free." },{ q: "What happens if I miss a renewal date?", a: "Most insurers provide a grace period (usually 15-30 days) to pay the premium. If you miss the grace period, your policy will lapse, and you will lose coverage." }];
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    return (
        <GlassmorphicPanel ref={refProp} className="!p-5 animate-slide-up-fade-in" style={{ animationDelay: '900ms' }}>
            <h2 className="text-xl font-bold mb-4 text-gray-100">Frequently Asked Questions</h2>
            <div className="space-y-2">{allFaqs.map((faq, index) => <div key={index} className="bg-black/30 rounded-xl border border-white/5 overflow-hidden"><button onClick={() => setOpenFaq(openFaq === index ? null : index)} className="w-full flex justify-between items-center text-left p-4"><span className="font-semibold text-gray-300 text-sm">{faq.q}</span><ChevronDownIcon className={`transform transition-transform duration-300 text-gray-500 ${openFaq === index ? 'rotate-180' : ''}`} /></button><div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openFaq === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                    <div className="px-4 pb-4 text-xs text-gray-400 leading-relaxed">
                        {faq.a}
                    </div>
                </div>
            </div></div>)}</div>
        </GlassmorphicPanel>
    );
};

const InsuranceScreen: FC<{ onBack: () => void; onNavigate: (view: string, params?: any) => void; }> = ({ onBack, onNavigate }) => {
    const { insurancePolicies } = useContext(FinancialContext);
    const [showWhyDitto, setShowWhyDitto] = useState(false);
    const [showChecklistDetails, setShowChecklistDetails] = useState(false);
    const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
    const [recommendation, setRecommendation] = useState<CoverageRecommendation | null>(null);
    
    const gapsRef = useRef<HTMLDivElement>(null);
    const faqRef = useRef<HTMLDivElement>(null);

    const filteredPolicies = insurancePolicies;

    return (
        <>
            <div className="h-full flex flex-col bg-[#0D1117] text-gray-200 animate-fade-in">
                <header className="sticky top-0 z-20 p-4 bg-[#0D1117]/80 backdrop-blur-xl border-b border-white/5">
                    <div className="flex items-center">
                        <button onClick={onBack} className="p-2 -ml-2 text-gray-300 rounded-full hover:bg-white/10"><ChevronLeftIcon /></button>
                        <div className="flex-1"></div>
                        <div className="w-8"></div>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto no-scrollbar p-6 pt-0 space-y-6">
                    <VaultHeaderPanel onNavigate={onNavigate} />
                    <ChecklistPanel onOpenDetails={() => setShowChecklistDetails(true)} />
                    <GapsAndRecommendationsPanel 
                        policies={filteredPolicies} 
                        recommendation={recommendation} 
                        onOpenCalculator={() => setIsCalculatorOpen(true)} 
                        refProp={gapsRef} 
                    />
                    <MyPoliciesWalletPanel policies={filteredPolicies} />
                    <InsuranceActionCarousel onNavigate={onNavigate} />
                    <CoreFeaturesPanel onWhyDittoClick={() => setShowWhyDitto(true)} />
                    <VisualInsightsPanel policies={filteredPolicies} />
                    <FaqPanel onNavigate={onNavigate} refProp={faqRef} />
                </main>
            </div>
            {showWhyDitto && <WhyDittoModal onClose={() => setShowWhyDitto(false)} />}
            {showChecklistDetails && <ChecklistDetailModal onClose={() => setShowChecklistDetails(false)} />}
            {isCalculatorOpen && <AICoverageCalculatorModal onClose={() => setIsCalculatorOpen(false)} onCalculate={setRecommendation} />}
        </>
    );
};

export default InsuranceScreen;
