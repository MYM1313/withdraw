import React, { useState, useEffect, useContext, useMemo, FC } from 'react';
import { FinancialContext } from '../App';
import { DetailedSavingsGoal } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis } from 'recharts';
import { TrendingUpIcon } from '../components/icons/TrendingUpIcon';
import { ShieldCheckIcon } from '../components/icons/ShieldCheckIcon';
import { PlusIcon } from '../components/icons/PlusIcon';
import { CheckCircleIcon } from '../components/icons/CheckCircleIcon';
import { EditIcon } from '../components/icons/EditIcon';
import { InfoIcon } from '../components/icons/InfoIcon';
import { CalendarIcon } from '../components/icons/CalendarIcon';
import { LightBulbIcon } from '../components/icons/LightBulbIcon';
import { ChevronRightIcon } from '../components/icons/ChevronRightIcon';
import { ChevronDownIcon } from '../components/icons/ChevronDownIcon';
import { AIIcon } from '../components/icons/AIIcon';
import { BookOpenIcon } from '../components/icons/BookOpenIcon';
import ProgressBar from '../components/shared/ProgressBar';
import { XIcon } from '../components/icons/XIcon';
import ComparisonPage from './ComparisonPage';
import LearningPage from './LearningPage';
import FAQPage from './FAQPage';

// --- HELPER COMPONENTS ---

const CountUp: FC<{ end: number; prefix?: string; suffix?: string; }> = ({ end, prefix = "", suffix = "" }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const duration = 1500;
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
    }, [end]);
    return <span>{prefix}{(count || 0).toLocaleString('en-IN')}{suffix}</span>;
};

const FloatingCard: FC<{ children: React.ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties }> = ({ children, className = '', onClick, style }) => (
    <div 
        onClick={onClick}
        style={style}
        className={`premium-glass p-6 rounded-[32px] border border-white/5 bg-[#151518]/80 backdrop-blur-2xl shadow-xl ${className} ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform duration-200 hover:border-white/10' : ''}`}
    >
        {children}
    </div>
);

// --- MODALS ---

const EmergencyFundModal: FC<{
    onClose: () => void;
    onSave: (goal: Partial<DetailedSavingsGoal>) => void;
}> = ({ onClose, onSave }) => {
    const [target, setTarget] = useState('');
    const [targetDate, setTargetDate] = useState('');
    const [growthRate, setGrowthRate] = useState('6'); // Conservative default for liquid funds/FD
    
    // Derived state for preview
    const { monthlyContribution, totalInterest } = useMemo(() => {
        const targetAmount = parseFloat(target) || 0;
        if (!targetAmount || !targetDate) return { monthlyContribution: 0, totalInterest: 0 };

        const now = new Date();
        const end = new Date(targetDate);
        const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
        
        if (months <= 0) return { monthlyContribution: targetAmount, totalInterest: 0 };

        const r = (parseFloat(growthRate) || 0) / 100 / 12;
        let pmt = 0;
        let totalInvested = 0;

        if (r === 0) {
            pmt = targetAmount / months;
            totalInvested = targetAmount;
        } else {
            // PMT = FV * r / ((1 + r)^n - 1)
            pmt = (targetAmount * r) / (Math.pow(1 + r, months) - 1);
            totalInvested = pmt * months;
        }

        return { 
            monthlyContribution: pmt, 
            totalInterest: Math.max(0, targetAmount - totalInvested) 
        };
    }, [target, targetDate, growthRate]);

    const handleSave = () => {
        if (!target || !targetDate) return;
        onSave({
            name: 'Emergency Fund',
            target: parseFloat(target),
            targetDate,
            growthRate: parseFloat(growthRate),
            isEmergency: true,
            emoji: '🛡️',
            color: 'from-emerald-500 to-teal-600',
            asset: 'Liquid Fund'
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
            <div className="w-full max-w-lg bg-[#0F1115] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-white/5 bg-gradient-to-r from-emerald-900/20 to-transparent flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30"><ShieldCheckIcon className="w-6 h-6 text-emerald-400" /></div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Create Emergency Fund</h2>
                            <p className="text-xs text-gray-400">Build your safety net.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-400 transition-colors"><XIcon /></button>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Target Amount</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg">₹</span>
                            <input 
                                type="number" 
                                value={target} 
                                onChange={e => setTarget(e.target.value)} 
                                placeholder="300000" 
                                className="w-full bg-black/30 border border-white/10 rounded-2xl p-4 pl-10 text-xl font-bold text-white placeholder-gray-700 focus:outline-none focus:border-emerald-500 transition-all focus:ring-1 focus:ring-emerald-500/50" 
                            />
                        </div>
                        <p className="text-[10px] text-gray-500 mt-2 ml-1">Recommended: 3-6 months of expenses.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Target Date</label>
                            <div className="relative">
                                <input 
                                    type="date" 
                                    value={targetDate} 
                                    onChange={e => setTargetDate(e.target.value)} 
                                    className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:border-emerald-500 transition-all" 
                                />
                                <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Exp. Return (%)</label>
                            <input 
                                type="number" 
                                value={growthRate} 
                                onChange={e => setGrowthRate(e.target.value)} 
                                className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:border-emerald-500 transition-all" 
                            />
                        </div>
                    </div>

                    {monthlyContribution > 0 && (
                        <div className="bg-emerald-900/10 border border-emerald-500/20 p-4 rounded-2xl space-y-3 animate-fade-in">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-300">Monthly Savings Needed</span>
                                <span className="text-xl font-bold text-white">₹{(Math.round(monthlyContribution) || 0).toLocaleString()}</span>
                            </div>
                            <div className="h-px bg-emerald-500/10"></div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-emerald-400 font-medium">Est. Returns Earned</span>
                                <span className="text-emerald-300 font-bold">+ ₹{(Math.round(totalInterest) || 0).toLocaleString()}</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 pt-0">
                    <button onClick={handleSave} className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40 hover:scale-[1.02] active:scale-98 transition-all flex items-center justify-center gap-2">
                        <PlusIcon className="w-5 h-5" />
                        <span>Start Fund</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

const StableMoneyInfoModal: FC<{ onClose: () => void }> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[80] flex items-end justify-center" onClick={onClose}>
        <div className="w-full max-w-lg bg-[#10141f] border-t-2 border-yellow-500/30 rounded-t-[32px] max-h-[85vh] flex flex-col animate-slide-up shadow-2xl shadow-yellow-900/20" onClick={e => e.stopPropagation()}>
            <div className="p-6 pb-2 relative">
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-800 rounded-full"></div>
                <button onClick={onClose} className="absolute top-5 right-5 p-2 bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors"><XIcon /></button>
                
                <div className="flex items-center gap-4 mt-4">
                    <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/10 overflow-hidden">
                        <span className="text-black font-extrabold text-xs">Stable</span>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white">Why Stable Money?</h2>
                        <p className="text-sm text-gray-400">The modern way to grow your savings.</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 no-scrollbar">
                <div className="bg-white/5 p-5 rounded-2xl border border-white/5 space-y-3">
                    <h3 className="font-bold text-gray-200">Key Benefits</h3>
                    <ul className="space-y-3">
                        <li className="flex items-start gap-3">
                            <CheckCircleIcon className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-gray-300">
                                <strong className="text-white block mb-0.5">High Returns</strong>
                                Earn up to 9.1% p.a. on Fixed Deposits, much higher than savings accounts.
                            </div>
                        </li>
                        <li className="flex items-start gap-3">
                            <CheckCircleIcon className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-gray-300">
                                <strong className="text-white block mb-0.5">Safety First</strong>
                                Partner banks are insured by DICGC (RBI subsidiary) up to ₹5 Lakhs.
                            </div>
                        </li>
                        <li className="flex items-start gap-3">
                            <CheckCircleIcon className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-gray-300">
                                <strong className="text-white block mb-0.5">100% Digital</strong>
                                No paperwork. Open an FD in under 3 minutes with just your PAN & Aadhaar.
                            </div>
                        </li>
                    </ul>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-black/30 p-4 rounded-xl text-center border border-white/5">
                        <p className="text-2xl font-bold text-green-400">200+</p>
                        <p className="text-xs text-gray-500 uppercase font-bold mt-1">Banks</p>
                    </div>
                    <div className="bg-black/30 p-4 rounded-xl text-center border border-white/5">
                        <p className="text-2xl font-bold text-sky-400">₹1000</p>
                        <p className="text-xs text-gray-500 uppercase font-bold mt-1">Min. Invest</p>
                    </div>
                </div>
            </div>

            <div className="p-6 pt-2 border-t border-white/5">
                <a href="https://www.stablemoney.in/" target="_blank" rel="noopener noreferrer">
                    <button className="w-full py-4 bg-[#FACC15] hover:bg-yellow-300 text-black font-extrabold text-lg rounded-2xl shadow-lg shadow-yellow-500/20 active:scale-95 transition-all">
                        Explore Stable Money
                    </button>
                </a>
            </div>
        </div>
    </div>
);

const GoalModal: FC<{
    onClose: () => void;
    goalToEdit?: DetailedSavingsGoal | null;
}> = ({ onClose, goalToEdit }) => {
    const { addSavingsGoal, updateSavingsGoal } = useContext(FinancialContext);
    
    // Form State
    const [name, setName] = useState(goalToEdit?.name || '');
    const [target, setTarget] = useState(goalToEdit?.target.toString() || '');
    const [targetDate, setTargetDate] = useState(goalToEdit?.targetDate || '');
    const [assetType, setAssetType] = useState<string>(goalToEdit?.asset || 'Bank');
    const [growthRate, setGrowthRate] = useState(goalToEdit?.growthRate?.toString() || '3');
    const [emoji, setEmoji] = useState(goalToEdit?.emoji || '🎯');

    // Derived State for Preview
    const [monthlyContribution, setMonthlyContribution] = useState<number>(0);

    const assetOptions = [
        { label: 'Bank', rate: 3, icon: '🏦' },
        { label: 'FD', rate: 7.5, icon: '📜' },
        { label: 'Liquid Fund', rate: 6.5, icon: '💧' },
        { label: 'Gold', rate: 9, icon: '🪙' },
        { label: 'Stocks', rate: 12, icon: '📈' },
    ];

    const handleAssetChange = (type: string) => {
        setAssetType(type);
        const option = assetOptions.find(o => o.label === type);
        if (option) {
            setGrowthRate(option.rate.toString());
        }
    };

    // Real-time calculation effect
    useEffect(() => {
        const targetAmount = parseFloat(target);
        if (!targetAmount || !targetDate) {
            setMonthlyContribution(0);
            return;
        }

        const now = new Date();
        const end = new Date(targetDate);
        const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
        
        if (months <= 0) {
            setMonthlyContribution(targetAmount); // Due immediately
            return;
        }

        const rate = parseFloat(growthRate) || 0;
        let pmt = 0;

        if (rate === 0) {
            pmt = targetAmount / months;
        } else {
            const r = rate / 100 / 12;
            // Formula: PMT = FV * r / ((1 + r)^n - 1)
            pmt = (targetAmount * r) / (Math.pow(1 + r, months) - 1);
        }

        setMonthlyContribution(pmt > 0 ? pmt : 0);

    }, [target, targetDate, growthRate]);

    const handleSave = () => {
        if (!name || !target) return;

        const goalData = {
            name,
            target: parseFloat(target),
            saved: goalToEdit?.saved || 0,
            emoji,
            targetDate: targetDate || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
            growthRate: parseFloat(growthRate),
            color: 'from-blue-400 to-indigo-500',
            asset: assetType as any,
            isEmergency: goalToEdit?.isEmergency || false,
        };

        if (goalToEdit) {
            updateSavingsGoal(goalToEdit.id, goalData);
        } else {
            addSavingsGoal(goalData);
        }
        onClose();
    };
    
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
        <div className="w-full max-w-lg bg-[#0F1115] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl relative" onClick={e=>e.stopPropagation()}>
            
            {/* Header */}
            <div className="p-6 pb-2 border-b border-white/5 bg-gradient-to-r from-white/5 to-transparent flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold text-white">{goalToEdit ? 'Edit Goal' : 'Create New Goal'}</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Define your target and we'll help you reach it.</p>
                </div>
                <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 transition-colors"><XIcon /></button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto no-scrollbar">
                
                {/* 1. Goal Basics */}
                <div className="flex gap-4">
                    <div className="flex-1">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Goal Name</label>
                        <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Dream Vacation" className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all" />
                    </div>
                    <div className="w-20">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Icon</label>
                        <input value={emoji} onChange={e=>setEmoji(e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-center text-xl focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>

                {/* 2. Amount & Date */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Target Amount</label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                            <input type="number" value={target} onChange={e=>setTarget(e.target.value)} placeholder="100000" className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 pl-8 text-white font-bold placeholder-gray-700 focus:outline-none focus:border-sky-500 transition-all" />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1.5 block">Target Date</label>
                        <input type="date" value={targetDate} onChange={e=>setTargetDate(e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>

                {/* 3. Strategy / Asset */}
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-2 block">Where to save? (Auto-sets Return Rate)</label>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                        {assetOptions.map(opt => (
                            <button 
                                key={opt.label} 
                                onClick={() => handleAssetChange(opt.label)}
                                className={`flex-shrink-0 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-300 flex items-center gap-2 ${assetType === opt.label ? 'bg-sky-500/20 border-sky-500 text-sky-400 shadow-sm' : 'bg-black/30 border-white/5 text-gray-400 hover:bg-white/5 hover:border-white/10'}`}
                            >
                                <span>{opt.icon}</span>
                                <span>{opt.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 4. Fine Tune Rate */}
                <div>
                    <div className="flex justify-between items-center mb-1.5 ml-1">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estimated Return Rate</label>
                        <span className="text-xs text-sky-400 font-bold bg-sky-900/30 px-2 py-0.5 rounded">{growthRate}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" max="20" step="0.5" 
                        value={growthRate} 
                        onChange={e => setGrowthRate(e.target.value)} 
                        className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-sky-500" 
                    />
                </div>

                {/* 5. Live Preview */}
                {monthlyContribution > 0 && (
                    <div className="bg-gradient-to-br from-sky-900/20 to-indigo-900/20 p-4 rounded-2xl border border-sky-500/20 flex items-center justify-between animate-fade-in shadow-inner">
                        <div>
                            <p className="text-xs text-sky-300 font-medium uppercase tracking-wide">Required Monthly Saving</p>
                            <p className="text-xs text-gray-400 mt-0.5">To reach ₹{(parseFloat(target) || 0).toLocaleString()} by {new Date(targetDate).toLocaleDateString(undefined, {month:'short', year:'numeric'})}</p>
                        </div>
                        <p className="text-2xl font-bold text-white">₹{(Math.round(monthlyContribution) || 0).toLocaleString()}</p>
                    </div>
                )}

            </div>

            {/* Footer */}
            <div className="p-6 pt-2 bg-gradient-to-t from-[#0F1115] to-transparent">
                <button onClick={handleSave} className="w-full py-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-sky-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                    <PlusIcon />
                    <span>{goalToEdit ? 'Update Goal' : 'Create Goal'}</span>
                </button>
            </div>
        </div>
      </div>
    )
}

const AddFundsModal: FC<{ onClose: () => void; goal: DetailedSavingsGoal; }> = ({ onClose, goal }) => {
    const { addFundsToGoal } = useContext(FinancialContext);
    const [amount, setAmount] = useState('');

    const handleAdd = () => {
        const numAmount = parseFloat(amount);
        if (numAmount > 0) {
            addFundsToGoal(goal.id, goal.name, numAmount, `Manual contribution to ${goal.name}`);
            onClose();
        }
    };
    
    return (
         <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
             <div className="w-full max-w-md bg-[#1e293b] rounded-2xl p-6 space-y-4 border border-white/10 shadow-2xl" onClick={e=>e.stopPropagation()}>
                 <h2 className="text-xl font-bold text-white">Add Funds to {goal.name}</h2>
                 <p className="text-sm text-gray-400">Current Balance: ₹{(goal.saved || 0).toLocaleString()}</p>
                 <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                    <input value={amount} onChange={e=>setAmount(e.target.value)} type="number" placeholder="Amount to add" className="w-full bg-black/30 p-3.5 pl-8 rounded-xl border border-gray-700 text-lg text-white focus:outline-none focus:border-sky-500 transition-all" />
                 </div>
                 <div className="flex gap-4">
                    <button onClick={handleAdd} className="flex-1 py-3 bg-sky-600 hover:bg-sky-500 rounded-xl font-bold text-white transition-colors">Add</button>
                    <button onClick={onClose} className="flex-1 py-3 bg-gray-700/50 hover:bg-gray-700 rounded-xl font-semibold text-gray-300 transition-colors">Cancel</button>
                </div>
             </div>
         </div>
    );
};

const WealthProjectionModal: FC<{ onClose: () => void }> = ({ onClose }) => {
    const { savingsGoals } = useContext(FinancialContext);
    const [years, setYears] = useState(10);
    const { totalSaved, avgGrowth } = useMemo(() => ({
        totalSaved: savingsGoals.reduce((s, g) => s + (g.saved || 0), 0),
        avgGrowth: 7.0, // Assumed average portfolio growth
    }), [savingsGoals]);

    const { futureValue, chartData } = useMemo(() => {
        const r = avgGrowth / 100;
        const fv = totalSaved * Math.pow((1 + r), years);
        const data = Array.from({ length: years + 1 }).map((_, y) => ({
            year: y,
            value: Math.round(totalSaved * Math.pow((1 + r), y))
        }));
        return { futureValue: fv, chartData: data };
    }, [totalSaved, avgGrowth, years]);

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end justify-center" onClick={onClose}>
            <div className="w-full max-w-lg bg-gradient-to-t from-[#0f172a] to-[#1e293b] rounded-t-[32px] p-6 animate-slide-up max-h-[85vh] flex flex-col shadow-2xl" onClick={e=>e.stopPropagation()}>
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-gray-700 rounded-full"></div>
                <h2 className="text-2xl font-bold text-center mb-6 mt-2 text-white">Wealth Projection</h2>
                <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar">
                    <div className="text-center bg-black/30 p-5 rounded-2xl border border-white/5">
                        <p className="text-gray-400 text-sm uppercase tracking-wide">Projected Value in {years} years</p>
                        <p className="text-4xl font-extrabold text-amber-400 my-2 drop-shadow-md"><CountUp end={futureValue} prefix="₹" /></p>
                        <p className="text-xs text-gray-500">Assuming {avgGrowth}% annual growth</p>
                    </div>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff'}} formatter={(v:number) => `₹${v.toLocaleString()}`}/>
                                <XAxis dataKey="year" unit="y" tick={{fill: '#9ca3af', fontSize:12}} tickLine={false} axisLine={false}/>
                                <YAxis tickFormatter={v => `₹${(v/100000).toFixed(0)}L`} tick={{fill: '#6b7280', fontSize:12}} tickLine={false} axisLine={false}/>
                                <Area type="monotone" dataKey="value" stroke="#fbbf24" strokeWidth={3} fill="url(#projGrad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="px-2">
                        <label className="flex justify-between font-semibold text-gray-300 mb-2"><span>Projection Period</span><span className="text-sky-400">{years} Years</span></label>
                        <input type="range" min="1" max="30" value={years} onChange={e => setYears(parseInt(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-sky-500" />
                    </div>
                </div>
                <button onClick={onClose} className="w-full mt-6 py-4 bg-sky-600 hover:bg-sky-500 rounded-2xl font-bold text-white shadow-lg shadow-sky-500/20 transition-all flex-shrink-0">Close</button>
            </div>
        </div>
    );
};

const SavingsOverviewPanel: FC<{}> = () => {
    const { savingsGoals } = useContext(FinancialContext);
    const { totalSaved, totalTarget } = useMemo(() => {
        const totalSaved = savingsGoals.reduce((s, g) => s + (g.saved || 0), 0);
        const totalTarget = savingsGoals.reduce((s, g) => s + (g.target || 0), 0);
        return {
            totalSaved,
            totalTarget,
            progress: totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0,
        };
    }, [savingsGoals]);

    const data = [{ name: 'Saved', value: totalSaved }, { name: 'Remaining', value: Math.max(0, totalTarget - totalSaved) }];
    const COLORS = ['#38bdf8', '#334155'];

    return (
        <FloatingCard className="!p-6">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Savings Progress</p>
                    <p className="text-4xl font-extrabold text-white tracking-tight"><CountUp end={totalSaved} prefix="₹" /></p>
                    <p className="text-sm text-gray-500 font-medium mt-1">Goal: ₹{(totalTarget || 0).toLocaleString('en-IN')}</p>
                </div>
                <div className="w-24 h-24 relative">
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="70%" outerRadius="90%" paddingAngle={0} stroke="none">
                                {data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-500">
                        {((totalSaved/totalTarget)*100).toFixed(0)}%
                    </div>
                </div>
            </div>
        </FloatingCard>
    );
};

const EmergencyFundPanel: FC<{ goal?: DetailedSavingsGoal; onAddFunds: () => void; onCreate: () => void; onEdit: () => void; }> = ({ goal, onAddFunds, onCreate, onEdit }) => {
    if (!goal) {
        return (
            <FloatingCard className="!p-6 text-center border-2 border-dashed border-amber-500/30 hover:border-amber-500/50 bg-amber-900/5">
                <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3 text-amber-400">
                    <ShieldCheckIcon />
                </div>
                <h2 className="text-lg font-bold text-amber-400">Emergency Fund Missing</h2>
                <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">Build a safety net of 3-6 months expenses. It's crucial for financial stability.</p>
                <button onClick={onCreate} className="mt-4 px-6 py-2.5 bg-amber-500 text-black font-bold rounded-xl hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20">Create Fund</button>
            </FloatingCard>
        );
    }

    const progress = (goal.target || 0) > 0 ? ((goal.saved || 0) / goal.target) * 100 : 0;
    const isComplete = progress >= 100;

    return (
        <FloatingCard className="!p-5 bg-gradient-to-br from-[#1c1c2e] to-[#151518] border-l-4 border-l-teal-500">
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-teal-500/20 rounded-xl">
                        <ShieldCheckIcon className="w-6 h-6 text-teal-400" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Emergency Fund</h2>
                        <p className="text-xs text-gray-400">Financial Safety Net</p>
                    </div>
                </div>
                {isComplete && <div className="flex items-center gap-1 text-teal-400 bg-teal-900/30 px-2 py-1 rounded-lg text-xs font-bold border border-teal-500/30"><CheckCircleIcon className="w-3.5 h-3.5" /><span>Fully Funded</span></div>}
            </div>
            <div className="mt-5">
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-white">₹{(goal.saved || 0).toLocaleString('en-IN')}</span>
                    <span className="text-gray-500">Target: ₹{(goal.target || 0).toLocaleString('en-IN')}</span>
                </div>
                <ProgressBar progress={progress} color={isComplete ? 'from-teal-400 to-emerald-500' : 'from-amber-400 to-yellow-500'} />
            </div>
             <div className="flex gap-3 mt-5">
                <button onClick={onAddFunds} className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-sm transition-colors shadow-lg shadow-sky-500/20">Add Funds</button>
                <button onClick={onEdit} className="flex-1 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 font-semibold rounded-xl text-sm transition-colors">Edit Goal</button>
            </div>
        </FloatingCard>
    );
};

const OtherGoalsSection: FC<{ goals: DetailedSavingsGoal[]; onAddGoal: () => void; onAddFunds: (goal: DetailedSavingsGoal) => void; }> = ({ goals, onAddGoal, onAddFunds }) => {
    return (
        <div>
            <div className="flex justify-between items-center mb-4 px-1">
                <h2 className="text-xl font-bold text-white">Savings Goals</h2>
                <button onClick={onAddGoal} className="flex items-center gap-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 px-4 py-2 rounded-full shadow-lg shadow-sky-500/20 transition-all active:scale-95"><PlusIcon className="w-4 h-4" /><span>New Goal</span></button>
            </div>
            {goals.length > 0 ? (
                <div className="space-y-4">
                    {goals.map(goal => (
                        <FloatingCard key={goal.id} className="!p-4 hover:border-sky-500/30 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-black/30 rounded-2xl flex items-center justify-center text-2xl border border-white/5 shadow-inner group-hover:scale-105 transition-transform">{goal.emoji}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-bold text-base text-white truncate">{goal.name}</h3>
                                        <span className="text-sm font-bold text-sky-400">{(((goal.saved || 0) / (goal.target || 1)) * 100).toFixed(0)}%</span>
                                    </div>
                                    <ProgressBar progress={((goal.saved || 0) / (goal.target || 1)) * 100} color="from-sky-400 to-blue-500" />
                                     <div className="flex justify-between text-[10px] text-gray-400 mt-1.5 font-medium">
                                        <span>₹{(goal.saved || 0).toLocaleString()}</span>
                                        <span>₹{(goal.target || 0).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-0 h-0 group-hover:h-auto group-hover:mt-3 overflow-hidden transition-all">
                                <button onClick={() => onAddFunds(goal)} className="w-full py-2 text-xs font-bold bg-white/10 text-white rounded-lg hover:bg-white/20">Quick Add Funds</button>
                            </div>
                        </FloatingCard>
                    ))}
                </div>
            ) : (
                <div className="text-center py-10 border-2 border-dashed border-white/10 rounded-3xl bg-white/5">
                    <p className="text-gray-400 text-sm">No personal goals yet.</p>
                    <button onClick={onAddGoal} className="mt-3 text-sky-400 font-bold hover:text-sky-300 text-sm">Create your first goal!</button>
                </div>
            )}
        </div>
    );
};

const AISavingInsightsPanel: FC = () => {
    const { savingsGoals, transactions, categorySplit } = useContext(FinancialContext);
    
    // Dynamic Tip Logic
    const tip = useMemo(() => {
        const totalSaved = savingsGoals.reduce((s, g) => s + (g.saved || 0), 0);
        const emergencyFund = savingsGoals.find(g => g.isEmergency);
        
        // Calculate savings rate (simplified)
        const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

        if (!emergencyFund || (emergencyFund.saved || 0) < (emergencyFund.target || 1) * 0.3) {
            return {
                title: "Prioritize Safety",
                text: "Your emergency fund is low. Focus on building this safety net before aggressive investing.",
                icon: <ShieldCheckIcon className="w-6 h-6 text-orange-400" />,
                color: "text-orange-400",
                bg: "bg-orange-900/20",
                border: "border-orange-500/30"
            };
        }
        
        if (savingsRate < 20 && income > 0) {
             return {
                title: "Boost Savings Rate",
                text: `You're saving ${savingsRate.toFixed(0)}% of income. Aim for 20%. Small cuts in discretionary spending can help.`,
                icon: <TrendingUpIcon className="w-6 h-6 text-sky-400" />,
                color: "text-sky-400",
                bg: "bg-sky-900/20",
                border: "border-sky-500/30"
            };
        }

        if (totalSaved > 50000 && (!emergencyFund || emergencyFund.asset === 'Bank')) {
             return {
                title: "Beat Inflation",
                text: "You have significant savings in a bank account. Consider moving excess funds to FDs or Liquid Funds for better returns.",
                icon: <LightBulbIcon className="w-6 h-6 text-yellow-400" />,
                color: "text-yellow-400",
                bg: "bg-yellow-900/20",
                border: "border-yellow-500/30"
            };
        }

        return {
            title: "Great Momentum",
            text: "You're consistently building wealth. Review your goals quarterly to ensure they align with your life changes.",
            icon: <CheckCircleIcon className="w-6 h-6 text-green-400" />,
            color: "text-green-400",
            bg: "bg-green-900/20",
            border: "border-green-500/30"
        };
    }, [savingsGoals, transactions, categorySplit]);

    return (
        <FloatingCard className={`!p-5 border-l-4 ${tip.border.replace('border', 'border-l')} animate-slide-up-fade-in`}>
            <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${tip.bg} ${tip.border} border`}>{tip.icon}</div>
                <div>
                    <h2 className={`text-lg font-bold ${tip.color} mb-1`}>AI Tip: {tip.title}</h2>
                    <p className="text-sm text-gray-300 leading-relaxed">{tip.text}</p>
                </div>
            </div>
        </FloatingCard>
    );
};

const SavingsAllocationPanel: FC = () => {
    const { savingsGoals } = useContext(FinancialContext);
    const allocationData = useMemo(() => {
        const allocation: { [key: string]: number } = { 'Bank': 0, 'Gold': 0, 'Liquid Fund': 0, 'Stocks': 0, 'FD': 0 };
        savingsGoals.forEach(g => {
            const asset = g.asset || 'Bank';
            if (asset in allocation) {
                allocation[asset] += (g.saved || 0);
            }
        });
        return Object.entries(allocation)
            .filter(([, value]) => value > 0)
            .map(([name, value]) => ({ name, value }));
    }, [savingsGoals]);
    
    const COLORS = ['#0ea5e9', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

    if (allocationData.length === 0) return null;

    return (
        <FloatingCard className="!p-5 animate-slide-up-fade-in" style={{ animationDelay: '100ms' }}>
            <h2 className="text-lg font-bold text-white mb-4">Allocation Breakdown</h2>
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-full md:w-1/2 h-40">
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie data={allocationData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="65%" outerRadius="85%" paddingAngle={5}>
                                {allocationData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />)}
                            </Pie>
                            <Tooltip contentStyle={{background: '#1C1C1E', borderRadius: '12px', border: '1px solid #333', color: '#fff'}} formatter={(v: number) => `₹${v.toLocaleString()}`}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/2 space-y-3">
                    {allocationData.map((entry, index) => (
                        <div key={entry.name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2.5">
                                <div className="w-3 h-3 rounded-full shadow-sm" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                                <span className="font-medium text-gray-300">{entry.name}</span>
                            </div>
                            <span className="font-bold text-white">₹{entry.value.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            </div>
        </FloatingCard>
    );
};

// --- UPDATED ToolsAndLearningRow ---
const ToolsAndLearningRow: FC<{ onNavigate: (view: string, params: any) => void }> = ({ onNavigate }) => (
    <div className="grid grid-cols-2 gap-4 animate-slide-up-fade-in" style={{ animationDelay: '200ms' }}>
        {/* Saving Tools - Clickable */}
        <FloatingCard 
            onClick={() => onNavigate('tools', { category: 'Saving' })} 
            className="!p-5 flex flex-col items-center text-center space-y-3 group hover:border-sky-500/30 hover:bg-sky-900/10 transition-all active:scale-[0.98]"
        >
            <div className="p-3 bg-sky-500/10 rounded-full group-hover:bg-sky-500/20 transition-colors border border-sky-500/20">
                <AIIcon className="h-7 w-7 text-sky-400" />
            </div>
            <div>
                <h3 className="font-bold text-white text-sm">Calculators</h3>
                <p className="text-[10px] text-gray-400 mt-1 leading-tight">FD, RD, Inflation & more</p>
            </div>
        </FloatingCard>
        
        {/* Learning Hub - Coming Soon */}
        <FloatingCard 
            className="!p-5 flex flex-col items-center text-center space-y-3 relative opacity-60 cursor-not-allowed"
        >
            <div className="absolute top-3 right-3 text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/20">Coming Soon</div>
            <div className="p-3 bg-indigo-500/10 rounded-full border border-indigo-500/20">
                <BookOpenIcon className="h-7 w-7 text-indigo-400" />
            </div>
            <div>
                <h3 className="font-bold text-white text-sm">Learning Hub</h3>
                <p className="text-[10px] text-gray-400 mt-1 leading-tight">Master savings strategies</p>
            </div>
        </FloatingCard>
    </div>
);


// --- MAIN SCREEN ---

const SaveScreen: React.FC<{ onNavigate: (view: string, params?: any) => void }> = ({ onNavigate }) => {
    const { savingsGoals, addSavingsGoal } = useContext(FinancialContext);
    const [modal, setModal] = useState<'none' | 'newGoal' | 'editGoal' | 'addFunds' | 'projectWealth' | 'createEmergency'>('none');
    const [selectedGoal, setSelectedGoal] = useState<DetailedSavingsGoal | null>(null);
    const [showStableMoneyInfo, setShowStableMoneyInfo] = useState(false);
    const [subView, setSubView] = useState<{ view: string | null, params: any }>({ view: null, params: {} });
    
    const emergencyGoal = useMemo(() => savingsGoals.find(g => g.isEmergency), [savingsGoals]);
    const otherGoals = useMemo(() => savingsGoals.filter(g => !g.isEmergency), [savingsGoals]);

    const handleOpenModal = (type: typeof modal, goal?: DetailedSavingsGoal) => {
        setSelectedGoal(goal || null);
        setModal(type);
    };

    const handleNavigation = (view: string, params: any = {}) => {
        setSubView({ view, params });
    };

    if (subView.view === 'comparison') return <ComparisonPage onBack={() => setSubView({ view: null, params: {} })} />;
    if (subView.view === 'learning') return <LearningPage onBack={() => setSubView({ view: null, params: {} })} />;
    if (subView.view === 'faq') return <FAQPage onBack={() => setSubView({ view: null, params: {} })} />;
    if (subView.view === 'aiChat') {
        onNavigate('aiChat');
        return null;
    }
    
    return (
        <>
            {modal === 'newGoal' && <GoalModal onClose={() => setModal('none')} />}
            {modal === 'editGoal' && selectedGoal && <GoalModal onClose={() => setModal('none')} goalToEdit={selectedGoal} />}
            {modal === 'addFunds' && selectedGoal && <AddFundsModal onClose={() => setModal('none')} goal={selectedGoal} />}
            {modal === 'projectWealth' && <WealthProjectionModal onClose={() => setModal('none')} />}
            {modal === 'createEmergency' && <EmergencyFundModal onClose={() => setModal('none')} onSave={(g) => addSavingsGoal(g as any)} />}
            {showStableMoneyInfo && <StableMoneyInfoModal onClose={() => setShowStableMoneyInfo(false)} />}

            <div className="bg-[#0D1117] text-gray-200 min-h-screen pb-32">
                <div className="p-6 pt-8 text-center animate-fade-in">
                    <h1 className="text-2xl font-bold text-white tracking-wide font-montserrat">Smart Savings</h1>
                    <p className="text-gray-400 text-xs mt-1 uppercase tracking-widest">Build. Protect. Grow.</p>
                </div>
                
                <div className="px-6 space-y-8 animate-slide-up-fade-in">
                    <SavingsOverviewPanel />
                    <EmergencyFundPanel 
                        goal={emergencyGoal} 
                        onAddFunds={() => emergencyGoal && handleOpenModal('addFunds', emergencyGoal)} 
                        onCreate={() => setModal('createEmergency')}
                        onEdit={() => emergencyGoal && handleOpenModal('editGoal', emergencyGoal)} 
                    />
                    <AISavingInsightsPanel />
                    <OtherGoalsSection 
                        onAddGoal={() => setModal('newGoal')} 
                        goals={otherGoals} 
                        onAddFunds={(g) => handleOpenModal('addFunds', g)} 
                    />
                    <SavingsAllocationPanel />
                    <SmartInvestPanel onUnderstandClick={() => handleNavigation('comparison')} />
                    <StableMoneyPromoPanel onInfoClick={() => setShowStableMoneyInfo(true)} />
                    <ToolsAndLearningRow onNavigate={onNavigate} />
                    <FAQSection />
                </div>
            </div>
        </>
    );
};


// --- RECREATED PANELS from Screenshot ---

const SmartInvestPanel: FC<{ onUnderstandClick: () => void }> = ({ onUnderstandClick }) => {
    const items = [
        { name: 'Bank Savings', return: 3, width: '30%', color: 'from-rose-500 to-pink-500' },
        { name: 'FD / Liquid Funds', return: 7.5, width: '75%', color: 'from-cyan-400 to-sky-500' },
        { name: 'Gold', return: 8.5, width: '85%', color: 'from-amber-400 to-yellow-500' },
    ];
    return (
        <FloatingCard className="p-6 animate-slide-up-fade-in" style={{ animationDelay: '300ms' }}>
            <h2 className="text-lg font-bold text-white mb-1">Beat Inflation</h2>
            <p className="text-xs text-gray-400 mb-6">Don't let your money sleep. Make it work.</p>
            <div className="space-y-6">
                {items.map(item => (
                    <div key={item.name}>
                        <div className="flex justify-between text-xs font-bold text-gray-300 mb-1.5">
                            <span>{item.name}</span><span>~{item.return}%</span>
                        </div>
                        <ProgressBar progress={parseFloat(item.width)} color={item.color} />
                    </div>
                ))}
            </div>
            <button onClick={onUnderstandClick} className="w-full mt-6 py-3 bg-white/5 text-gray-300 font-semibold text-xs rounded-xl border border-white/10 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center group">
                <span>Compare & Understand</span> <ChevronRightIcon className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
            </button>
        </FloatingCard>
    );
};

const StableMoneyPromoPanel: FC<{ onInfoClick: () => void }> = ({ onInfoClick }) => (
    <div className="text-center mt-2 mb-6 animate-slide-up-fade-in" style={{ animationDelay: '400ms' }}>
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Featured Partner</p>
        <FloatingCard className="!p-6 flex items-center justify-between !bg-[#121212] border-gray-800 hover:border-yellow-500/30 transition-colors shadow-2xl">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-lg shadow-white/10"><div className="text-black font-extrabold text-[10px]">Stable</div></div>
                <div className="text-left">
                    <div className="flex items-center gap-2"><h3 className="font-bold text-white text-lg">Stable Money</h3><span className="bg-green-900/50 text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded border border-green-700/50">Safe</span></div>
                    <p className="text-xs text-gray-500 mt-0.5">FDs & Gold up to 9.1% p.a.</p>
                </div>
            </div>
            <a href="https://www.stablemoney.in/" target="_blank" rel="noopener noreferrer">
              <button className="bg-[#FACC15] text-black font-bold text-sm px-6 py-2.5 rounded-xl hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-500/20 active:scale-95">Open</button>
            </a>
        </FloatingCard>
        <div className="flex justify-between px-6 mt-3 text-xs text-gray-400">
            <div className="text-center"><p className="text-[10px] uppercase tracking-wider mb-0.5">Avg. Returns</p><p className="font-bold text-yellow-400">7.8%</p></div>
            <div className="text-center"><p className="text-[10px] uppercase tracking-wider mb-0.5">Investors</p><p className="font-bold text-white">24k+</p></div>
            <div className="text-center pt-2"><button onClick={onInfoClick} className="text-sky-400 hover:text-sky-300 font-bold underline decoration-sky-500/30">Learn More</button></div>
        </div>
    </div>
);

const FAQSection: FC = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const faqs = [
        { q: "How much should I keep in an emergency fund?", a: "Financial experts recommend keeping 3 to 6 months of essential living expenses in a liquid asset like a Savings Account or Liquid Fund." },
        { q: "What is the difference between FD and Liquid Funds?", a: "Fixed Deposits (FDs) lock your money for a fixed tenure with guaranteed returns. Liquid Funds are mutual funds that invest in short-term assets, offering similar safety but with instant withdrawal flexibility." },
        { q: "Is it safe to invest in Gold digitally?", a: "Yes, Digital Gold purchased through reputable platforms is backed by physical 24K gold stored in secured, insured vaults." }
    ];

    return (
        <div className="mt-4 pb-8 animate-slide-up-fade-in" style={{ animationDelay: '500ms' }}>
            <h2 className="text-lg font-bold text-gray-200 mb-4 px-1">Common Questions</h2>
            <div className="space-y-3">
                {faqs.map((faq, i) => (
                    <div key={i} className="bg-[#1C1C1E] border border-white/5 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/10">
                        <button 
                            onClick={() => setOpenIndex(openIndex === i ? null : i)}
                            className="w-full flex justify-between items-center text-left p-4 focus:outline-none"
                        >
                            <h3 className={`text-sm font-bold transition-colors ${openIndex === i ? 'text-sky-400' : 'text-gray-300'}`}>{faq.q}</h3>
                            <ChevronDownIcon className={`w-4 h-4 text-gray-500 transform transition-transform duration-300 ${openIndex === i ? 'rotate-180 text-sky-400' : ''}`} />
                        </button>
                        <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${openIndex === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                            <div className="overflow-hidden">
                                <div className="px-4 pb-4 text-xs text-gray-400 leading-relaxed border-t border-white/5 pt-3">
                                    {faq.a}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SaveScreen;