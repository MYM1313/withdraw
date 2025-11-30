
import React, { useState, useMemo, useEffect, FC, useRef } from 'react';
import { CalculatorInfo, CALCULATORS } from '../constants';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import GlassmorphicPanel from '../components/shared/Card';
import { ChevronRightIcon } from '../components/icons/ChevronRightIcon';

// --- SHARED UTILITY & UI COMPONENTS ---

const CountUp: FC<{ end: number; duration?: number; prefix?: string; suffix?: string; decimals?: number; }> = ({ end, duration = 1000, prefix = "", suffix = "", decimals = 0 }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (isNaN(end) || !isFinite(end)) {
            setCount(0);
            return;
        }
        let start = 0;
        let startTimestamp: number | null = null;
        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = progress * (end - start);
            setCount(parseFloat(current.toFixed(decimals)));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                setCount(end);
            }
        };
        window.requestAnimationFrame(step);
    }, [end, duration, decimals]);
    return <span>{prefix}{(count || 0).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
};

// NEW: Hybrid Input + Slider Component
const PremiumSliderInput: FC<{ 
    label: string; 
    value: number; 
    onUpdate: (v: number) => void; 
    min: number; 
    max: number; 
    unit?: string; 
    step?: number 
}> = ({ label, value, onUpdate, min, max, unit = "", step = 1 }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value.toString());

    useEffect(() => {
        if (!isEditing) setTempValue(value.toString());
    }, [value, isEditing]);

    const handleBlur = () => {
        setIsEditing(false);
        let newValue = parseFloat(tempValue);
        if (isNaN(newValue)) newValue = min;
        if (newValue < min) newValue = min;
        if (newValue > max) newValue = max;
        onUpdate(newValue);
    };

    const progress = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    
    return (
        <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-medium text-gray-400">{label}</label>
                <div className="flex items-center bg-black/20 border border-white/10 rounded-lg px-3 py-1 focus-within:border-sky-500/50 focus-within:bg-black/40 transition-all">
                    {unit === '₹' && <span className="text-gray-400 font-semibold mr-1">₹</span>}
                    <input
                        type="text" // Use text to allow empty state while typing
                        value={isEditing ? tempValue : (value || 0).toLocaleString('en-IN')}
                        onFocus={() => { setIsEditing(true); setTempValue(value.toString()); }}
                        onChange={(e) => setTempValue(e.target.value.replace(/[^0-9.]/g, ''))} // Only allow numbers
                        onBlur={handleBlur}
                        onKeyDown={(e) => e.key === 'Enter' && handleBlur()}
                        className="w-24 text-right bg-transparent font-bold text-gray-100 outline-none"
                    />
                    {unit !== '₹' && unit && <span className="text-gray-500 text-xs font-semibold ml-1">{unit}</span>}
                </div>
            </div>
            
            <div className="relative w-full h-6 flex items-center group">
                <div className="absolute w-full h-1.5 bg-gray-700/50 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-sky-500 to-blue-600 rounded-full transition-all duration-100 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <input 
                    type="range" 
                    min={min} 
                    max={max} 
                    step={step} 
                    value={value} 
                    onChange={(e) => onUpdate(Number(e.target.value))}
                    className="absolute w-full h-full opacity-0 cursor-pointer"
                />
                <div 
                    className="pointer-events-none absolute h-4 w-4 bg-white rounded-full shadow-[0_0_10px_rgba(56,189,248,0.5)] border-2 border-sky-500 transition-all duration-100 ease-out group-hover:scale-125"
                    style={{ left: `calc(${progress}% - 8px)` }}
                />
            </div>
        </div>
    );
};

const FormattedResult: FC<{ label: string; value: number; subtext?: string; isPrimary?: boolean; colorClass?: string }> = ({ label, value, subtext, isPrimary, colorClass = 'text-gray-200' }) => (
    <div className={isPrimary ? 'text-center' : 'text-left'}>
        <p className={`text-sm ${isPrimary ? 'text-gray-300' : 'text-gray-400'}`}>{label}</p>
        <p className={`${isPrimary ? 'text-5xl tracking-tight' : 'text-2xl'} font-bold ${isPrimary ? 'text-sky-300 text-glow-blue' : colorClass}`}>
            <CountUp end={value} prefix="₹" />
        </p>
        {subtext && <p className="text-xs text-gray-400 mt-1 h-4">{subtext}</p>}
    </div>
);

const CalculatorChart: FC<{ data: any[]; dataKey: string; color: string; gradientId: string; xAxisKey?: string }> = ({ data, dataKey, color, gradientId, xAxisKey = "year" }) => (
    <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                </defs>
                <Tooltip contentStyle={{ background: 'rgba(13, 17, 23, 0.9)', backdropFilter: 'blur(8px)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }} formatter={(value: number) => `₹${(value || 0).toLocaleString('en-IN')}`} />
                <XAxis dataKey={xAxisKey} unit={xAxisKey === "year" ? "y" : ""} tick={{ fill: '#9ca3af', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`} tick={{ fill: '#6b7280', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} fill={`url(#${gradientId})`} dot={{ r: 0 }} activeDot={{ r: 6, stroke: '#0D1117', strokeWidth: 2, fill: color }} animationDuration={1000} />
            </AreaChart>
        </ResponsiveContainer>
    </div>
);

const RelatedTools: FC<{ currentSlug: string; category: string; onNavigate: (calc: CalculatorInfo) => void }> = ({ currentSlug, category, onNavigate }) => {
    const related = CALCULATORS
        .filter(c => c.category === category && c.slug !== currentSlug)
        .slice(0, 2);

    if (related.length === 0) return null;

    return (
        <div className="mt-10 animate-slide-up-fade-in">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">Related Tools</h3>
            <div className="grid grid-cols-2 gap-4">
                {related.map(tool => (
                    <button 
                        key={tool.slug} 
                        onClick={() => onNavigate(tool)}
                        className="flex flex-col items-start p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300 text-left group active:scale-[0.98] hover:shadow-xl hover:shadow-sky-500/5 hover:border-sky-500/20 relative overflow-hidden h-full"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/0 to-sky-500/0 group-hover:to-sky-500/5 transition-all duration-500"></div>
                        
                        <div className="p-2.5 bg-black/30 rounded-xl mb-3 text-sky-400 group-hover:scale-110 group-hover:text-sky-300 transition-transform relative z-10">
                            <tool.icon className="h-6 w-6" />
                        </div>
                        
                        <span className="text-base font-bold text-gray-100 line-clamp-1 mb-1.5 group-hover:text-white transition-colors relative z-10">{tool.name}</span>
                        
                        <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-3 mb-3 relative z-10 group-hover:text-gray-300 transition-colors">
                            {tool.description}
                        </p>

                        <div className="mt-auto flex items-center text-xs text-sky-400 font-bold uppercase tracking-wide opacity-70 group-hover:opacity-100 transition-all relative z-10">
                            Try Tool <ChevronRightIcon className="h-3 w-3 ml-1 transition-transform group-hover:translate-x-1" />
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};


// --- INVESTING CALCULATORS ---

const SIPCalculator: FC = () => {
    const [monthlyInvestment, setMonthlyInvestment] = useState(10000);
    const [returnRate, setReturnRate] = useState(12);
    const [period, setPeriod] = useState(10);

    const { futureValue, totalInvestment, returns, chartData } = useMemo(() => {
        const i = returnRate / 100 / 12;
        const n = period * 12;
        const fv = i > 0 ? monthlyInvestment * ((((1 + i) ** n) - 1) / i) * (1 + i) : monthlyInvestment * n;
        const totalInv = monthlyInvestment * n;
        const data = Array.from({ length: period + 1 }).map((_, year) => {
            const months = year * 12;
            const value = i > 0 ? monthlyInvestment * ((((1 + i) ** months) - 1) / i) * (1 + i) : monthlyInvestment * months;
            return { year, value: Math.round(value) };
        });
        return { futureValue: fv, totalInvestment: totalInv, returns: fv - totalInv, chartData: data };
    }, [monthlyInvestment, returnRate, period]);

    return (
        <div className="space-y-6">
            <GlassmorphicPanel className="space-y-2">
                <PremiumSliderInput label="Monthly Investment" value={monthlyInvestment} onUpdate={setMonthlyInvestment} min={500} max={100000} step={500} unit="₹" />
                <PremiumSliderInput label="Expected Return Rate" value={returnRate} onUpdate={setReturnRate} min={1} max={30} unit="%" step={0.5} />
                <PremiumSliderInput label="Investment Period" value={period} onUpdate={setPeriod} min={1} max={40} unit="Years" />
            </GlassmorphicPanel>
            <GlassmorphicPanel className="!p-0 overflow-hidden">
                <div className="p-6"><FormattedResult label="Maturity Value" value={futureValue} isPrimary /></div>
                <div className="grid grid-cols-2 bg-black/20 px-6 py-4 border-t border-sky-400/20">
                    <FormattedResult label="Total Invested" value={totalInvestment} />
                    <FormattedResult label="Net Gains" value={returns} colorClass="text-green-400" />
                </div>
            </GlassmorphicPanel>
            <GlassmorphicPanel><CalculatorChart data={chartData} dataKey="value" color="#38bdf8" gradientId="sipGradient" /></GlassmorphicPanel>
        </div>
    );
};

const LumpsumCalculator: FC = () => {
    const [investment, setInvestment] = useState(100000);
    const [returnRate, setReturnRate] = useState(12);
    const [period, setPeriod] = useState(10);

    const { futureValue, totalGains, chartData } = useMemo(() => {
        const r = returnRate / 100;
        const fv = investment * Math.pow(1 + r, period);
        const data = Array.from({ length: period + 1 }).map((_, year) => ({ year, value: Math.round(investment * Math.pow(1 + r, year)) }));
        return { futureValue: fv, totalGains: fv - investment, chartData: data };
    }, [investment, returnRate, period]);

    return (
        <div className="space-y-6">
            <GlassmorphicPanel className="space-y-2">
                <PremiumSliderInput label="Total Investment" value={investment} onUpdate={setInvestment} min={1000} max={10000000} step={1000} unit="₹" />
                <PremiumSliderInput label="Expected Return Rate" value={returnRate} onUpdate={setReturnRate} min={1} max={30} unit="%" step={0.5} />
                <PremiumSliderInput label="Investment Period" value={period} onUpdate={setPeriod} min={1} max={40} unit="Years" />
            </GlassmorphicPanel>
            <GlassmorphicPanel className="!p-0 overflow-hidden">
                <div className="p-6"><FormattedResult label="Final Value" value={futureValue} isPrimary /></div>
                <div className="bg-black/20 px-6 py-4 border-t border-sky-400/20 text-center"><FormattedResult label="Total Gains" value={totalGains} colorClass="text-green-400" /></div>
            </GlassmorphicPanel>
            <GlassmorphicPanel><CalculatorChart data={chartData} dataKey="value" color="#38bdf8" gradientId="lumpsumGradient" /></GlassmorphicPanel>
        </div>
    );
};

const GoalPlanner: FC = () => {
    const [target, setTarget] = useState(1000000);
    const [period, setPeriod] = useState(5);
    const [returnRate, setReturnRate] = useState(12);
    const [currentSavings, setCurrentSavings] = useState(0);

    const { monthlySIP, chartData } = useMemo(() => {
        const i = returnRate / 100 / 12;
        const n = period * 12;
        if (n === 0) return { monthlySIP: 0, chartData: [] };
        
        const futureValueOfCurrent = currentSavings * Math.pow(1 + i, n);
        const fvFromSIP = target - futureValueOfCurrent;
        if (fvFromSIP <= 0) return { monthlySIP: 0, chartData: [] };
        
        const sip = i > 0 ? fvFromSIP / ((((1 + i) ** n) - 1) / i) : fvFromSIP / n;

        const data = Array.from({ length: period + 1 }).map((_, year) => {
            const months = year * 12;
            const fvCurrent = currentSavings * Math.pow(1 + i, months);
            const fvSip = i > 0 ? sip * ((((1 + i) ** months) - 1) / i) : sip * months;
            return { year, value: Math.round(fvCurrent + fvSip) };
        });

        return { monthlySIP: sip, chartData: data };
    }, [target, period, returnRate, currentSavings]);

    return (
        <div className="space-y-6">
            <GlassmorphicPanel className="space-y-2">
                <PremiumSliderInput label="Target Amount" value={target} onUpdate={setTarget} min={10000} max={100000000} step={10000} unit="₹" />
                <PremiumSliderInput label="Current Savings" value={currentSavings} onUpdate={setCurrentSavings} min={0} max={target} step={1000} unit="₹" />
                <PremiumSliderInput label="Investment Horizon" value={period} onUpdate={setPeriod} min={1} max={30} unit="Years" />
                <PremiumSliderInput label="Expected Return Rate" value={returnRate} onUpdate={setReturnRate} min={1} max={30} unit="%" step={0.5} />
            </GlassmorphicPanel>
            <GlassmorphicPanel><FormattedResult label="Monthly SIP Needed" value={monthlySIP} isPrimary /></GlassmorphicPanel>
            <GlassmorphicPanel><CalculatorChart data={chartData} dataKey="value" color="#6366f1" gradientId="goalGradient" /></GlassmorphicPanel>
        </div>
    );
};

// --- SAVING CALCULATORS ---

const FixedDepositCalculator: FC = () => {
    const [principal, setPrincipal] = useState(100000);
    const [rate, setRate] = useState(7);
    const [tenure, setTenure] = useState(5); // in years
    const [compounding, setCompounding] = useState(4); // Quarterly

    const { maturity, interest, chartData } = useMemo(() => {
        const n = compounding;
        const t = tenure;
        const r = rate / 100;
        const A = principal * Math.pow((1 + r / n), n * t);
        const I = A - principal;
        const data = [{ name: 'Principal', value: principal }, { name: 'Interest', value: I }];
        return { maturity: A, interest: I, chartData: data };
    }, [principal, rate, tenure, compounding]);

    return (
        <div className="space-y-6">
            <GlassmorphicPanel className="space-y-2">
                <PremiumSliderInput label="Principal Amount" value={principal} onUpdate={setPrincipal} min={1000} max={10000000} step={1000} unit="₹" />
                <PremiumSliderInput label="Rate of Interest" value={rate} onUpdate={setRate} min={1} max={15} step={0.1} unit="%" />
                <PremiumSliderInput label="Tenure" value={tenure} onUpdate={setTenure} min={1} max={20} unit="Years" />
                <div className="text-sm mt-4">
                    <label className="font-medium text-gray-400 mb-2 block">Compounding Frequency</label>
                    <div className="flex gap-2 bg-black/30 p-1 rounded-xl border border-white/10">
                        {[ {l:'Quarterly',v:4}, {l:'Half-Yearly',v:2}, {l:'Annually',v:1} ].map(opt => <button key={opt.l} onClick={() => setCompounding(opt.v)} className={`flex-1 p-2 rounded-lg font-semibold transition-all ${compounding === opt.v ? 'bg-sky-600 text-white' : 'text-gray-400 hover:bg-white/5'}`}>{opt.l}</button>)}
                    </div>
                </div>
            </GlassmorphicPanel>
            <GlassmorphicPanel className="!p-0 overflow-hidden">
                <div className="p-6"><FormattedResult label="Maturity Amount" value={maturity} isPrimary /></div>
                <div className="bg-black/20 px-6 py-4 border-t border-sky-400/20 text-center"><FormattedResult label="Total Interest Earned" value={interest} colorClass="text-green-400" /></div>
            </GlassmorphicPanel>
            <GlassmorphicPanel>
                 <ResponsiveContainer width="100%" height={150}>
                    <BarChart data={chartData} layout="vertical" barCategoryGap="20%">
                        <XAxis type="number" hide />
                        <YAxis type="category" dataKey="name" hide />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ background: 'rgba(13, 17, 23, 0.8)', borderRadius: '12px' }} formatter={(v:number) => `₹${(v || 0).toLocaleString('en-IN')}`}/>
                        <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                            <Cell fill="#38bdf8" />
                            <Cell fill="#34d399" />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </GlassmorphicPanel>
        </div>
    );
};

// --- MAIN CALCULATOR ROUTER ---

const CalculatorDetailScreen: FC<{ calculator: CalculatorInfo; onBack: () => void; }> = ({ calculator, onBack }) => {
    const [currentCalc, setCurrentCalc] = useState(calculator);
    const [isHeaderVisible, setIsHeaderVisible] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Reset scroll and header visibility when calculator changes
    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        setIsHeaderVisible(true);
    }, [currentCalc]);

    const handleScroll = () => {
        if (scrollRef.current) {
            const scrollTop = scrollRef.current.scrollTop;
            // Hide header almost immediately on scroll
            setIsHeaderVisible(scrollTop < 10);
        }
    };

    const renderCalculator = () => {
        switch (currentCalc.slug) {
            case 'sip': return <SIPCalculator />;
            case 'lumpsum': return <LumpsumCalculator />;
            case 'goal-planner': return <GoalPlanner />;
            case 'fd': return <FixedDepositCalculator />;
            default: return (
                <GlassmorphicPanel className="text-center py-12">
                    <h3 className="text-xl font-bold text-gray-200">Coming Soon</h3>
                    <p className="text-gray-400 mt-2">This calculator is currently being built with the new engine.</p>
                </GlassmorphicPanel>
            );
        }
    };
    
    return (
        <div className="h-full flex flex-col bg-[#0D1117] text-gray-200 animate-fade-in relative">
             
             {/* Fixed Floating Back Button */}
             <button 
                onClick={onBack} 
                className={`absolute top-6 left-6 p-2.5 text-gray-300 rounded-full z-50 transition-all duration-500 ease-out ${isHeaderVisible ? 'bg-white/5 hover:bg-white/10' : 'bg-black/60 backdrop-blur-lg shadow-lg border border-white/10 hover:bg-black/80'}`}
             >
                <ChevronLeftIcon />
            </button>

             {/* Collapsible Header */}
             <div 
                className={`flex-shrink-0 bg-[#0D1117] z-40 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden ${isHeaderVisible ? 'max-h-60 opacity-100 translate-y-0 mb-0' : 'max-h-0 opacity-0 -translate-y-4 mb-0'}`}
             >
                <div className="px-6 pt-8 pb-4 text-center">
                    <div className="inline-block p-4 bg-black/30 rounded-2xl mb-3 border border-white/5 shadow-lg animate-float">
                        <currentCalc.icon className="h-10 w-10 text-sky-400" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-100 mb-1.5 font-montserrat tracking-tight">{currentCalc.name}</h1>
                    <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed">{currentCalc.description}</p>
                </div>
            </div>

            <main 
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-6 scroll-smooth no-scrollbar z-10"
            >
                {renderCalculator()}
                <RelatedTools currentSlug={currentCalc.slug} category={currentCalc.category} onNavigate={setCurrentCalc} />
                <div className="h-20"></div>
            </main>
        </div>
    );
};

export default CalculatorDetailScreen;
