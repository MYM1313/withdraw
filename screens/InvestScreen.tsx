
import React, { useState, useMemo, FC, useEffect, useContext, useRef, useCallback } from 'react';
import { FinancialContext } from '../App';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ChevronRightIcon } from '../components/icons/ChevronRightIcon';
import { PlusCircleIcon } from '../components/icons/PlusCircleIcon';
import { BookOpenIcon } from '../components/icons/BookOpenIcon';
import { ChevronDownIcon } from '../components/icons/ChevronDownIcon';
import { XIcon } from '../components/icons/XIcon';
import { Investment, InvestmentCategory, InvestmentRiskProfile, InvestmentGoal, InvestmentGoalAssetType, RecurringFrequency } from '../types';
import { GrowwIcon } from '../components/icons/GrowwIcon';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { TrendingUpIcon } from '../components/icons/TrendingUpIcon';
import { AIIcon } from '../components/icons/AIIcon';
import { TrophyIcon } from '../components/icons/TrophyIcon';
import { StarIcon } from '../components/icons/StarIcon';
import { CheckCircleIcon } from '../components/icons/CheckCircleIcon';
import { PlusIcon } from '../components/icons/PlusIcon';
import { PremiumToolsIcon } from '../components/icons/PremiumToolsIcon';
import ProgressBar from '../components/shared/ProgressBar';


// --- NEW LOCAL ICONS for WhyGrowwModal ---
const PortfolioTrackingIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 18V20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>;
const GoalInvestingIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>;
const MarketInsightsIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>;
const SipLumpsumIcon: FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" /></svg>;

// --- PREMIUM CARD COMPONENT ---
const FloatingCard: FC<{ children: React.ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties }> = ({ children, className = '', onClick, style }) => (
    <div
        onClick={onClick}
        style={style}
        className={`relative bg-[#151518]/90 backdrop-blur-2xl border border-white/5 rounded-[32px] shadow-2xl shadow-black/50 transition-all duration-300 ${onClick ? 'cursor-pointer active:scale-[0.98] hover:border-white/10' : ''} ${className}`}
    >
        {children}
    </div>
);

const PressableButton: FC<{ children: React.ReactNode; className?: string; onClick?: () => void; disabled?: boolean; }> = ({ children, className, onClick, disabled }) => (
  <button onClick={onClick} disabled={disabled} className={`transition-transform active:scale-[0.97] disabled:active:scale-100 disabled:opacity-50 ${className}`}>
    {children}
  </button>
);

const PremiumInput: FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string }> = ({ label, ...props }) => (
    <div>
        {label && <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</label>}
        <input {...props} className={`w-full bg-white/5 border border-white/10 rounded-xl p-3.5 ${label ? 'mt-1.5' : ''} text-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder:text-gray-600`} />
    </div>
);

const PremiumSelect: FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> = ({ label, children, ...props }) => (
     <div>
        {label && <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</label>}
        <div className="relative">
            <select {...props} className={`w-full appearance-none bg-white/5 border border-white/10 rounded-xl p-3.5 ${label ? 'mt-1.5' : ''} text-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all`}>
                {children}
            </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                <ChevronDownIcon className="w-4 h-4" />
            </div>
        </div>
    </div>
);

const AddInvestmentModal: FC<{ onClose: () => void }> = ({ onClose }) => {
    const { addInvestment } = useContext(FinancialContext);
    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [category, setCategory] = useState<InvestmentCategory>('Stocks');
    const [risk, setRisk] = useState<InvestmentRiskProfile>('Medium');

    const handleSave = () => {
        if(!name || !value) return;
        addInvestment({
            name,
            value: parseFloat(value),
            category,
            riskProfile: risk,
            change: 0,
            changeType: 'increase'
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
            <FloatingCard className="w-full max-w-md relative !p-0 !bg-[#121212] border border-white/10">
                <div className="p-6 border-b border-white/5 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-100 font-montserrat">Add Asset</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><XIcon /></button>
                </div>
                <div className="p-6 space-y-5">
                    <PremiumInput label="Asset Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Reliance Industries" />
                    <PremiumInput label="Current Value (₹)" type="number" value={value} onChange={e => setValue(e.target.value)} placeholder="50000" />
                    <div className="grid grid-cols-2 gap-4">
                       <PremiumSelect label="Category" value={category} onChange={e => setCategory(e.target.value as InvestmentCategory)}>
                            {['Stocks', 'Mutual Funds', 'ETFs', 'Gold', 'Bonds', 'Crypto', 'Real Estate', 'Global', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
                        </PremiumSelect>
                        <PremiumSelect label="Risk Level" value={risk} onChange={e => setRisk(e.target.value as InvestmentRiskProfile)}>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </PremiumSelect>
                    </div>
                </div>
                <div className="p-6 pt-0">
                    <PressableButton onClick={handleSave} className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-[1.02] transition-transform">Save Asset</PressableButton>
                </div>
            </FloatingCard>
        </div>
    );
};

// --- INVESTMENT GOAL MODAL ---
const InvestmentGoalModal: FC<{ onClose: () => void, goalToEdit?: InvestmentGoal | null, onNavigate: (view: string) => void }> = ({ onClose, goalToEdit, onNavigate }) => {
    const { addInvestmentGoal, updateInvestmentGoal } = useContext(FinancialContext);
    const [name, setName] = useState(goalToEdit?.name || '');
    const [targetAmount, setTargetAmount] = useState(goalToEdit?.targetAmount.toString() || '');
    const [targetDate, setTargetDate] = useState(goalToEdit?.targetDate || '');
    const [assetType, setAssetType] = useState<InvestmentGoalAssetType>(goalToEdit?.assetType || 'Stocks');
    const [expectedReturn, setExpectedReturn] = useState(goalToEdit?.expectedReturn?.toString() || '');

    const handleSave = () => {
        if (!name || !targetAmount || !targetDate) return;
        const goalData = {
            name,
            targetAmount: parseFloat(targetAmount),
            targetDate,
            assetType,
            expectedReturn: parseFloat(expectedReturn) || undefined,
            priority: 'Medium' as const,
        };

        if(goalToEdit) {
            updateInvestmentGoal(goalToEdit.id, goalData);
        } else {
            addInvestmentGoal(goalData);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
            <FloatingCard className="w-full max-w-md relative !p-0 !bg-[#121212] border border-white/10">
                <div className="p-6 border-b border-white/5 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-100 font-montserrat">{goalToEdit ? 'Edit Goal' : 'New Investment Goal'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><XIcon /></button>
                </div>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar">
                    <PremiumInput label="Goal Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Retirement, New Car" />
                    <PremiumInput label="Target Amount (₹)" type="number" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} placeholder="10,00,000" />
                    <div className="grid grid-cols-2 gap-4">
                        <PremiumInput label="Target Date" type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} />
                        <PremiumInput label="Expected Return (%)" type="number" value={expectedReturn} onChange={e => setExpectedReturn(e.target.value)} placeholder="e.g. 12" />
                    </div>
                    <PremiumSelect label="Primary Asset Category" value={assetType} onChange={e => setAssetType(e.target.value as InvestmentGoalAssetType)}>
                        {['Stocks', 'Mutual Fund', 'ETF', 'Index Fund', 'Bonds', 'Crypto', 'Gold', 'Custom Asset'].map(c => <option key={c} value={c}>{c}</option>)}
                    </PremiumSelect>
                    <div className="text-center pt-2">
                        <p className="text-xs text-gray-500">Don't know where to invest or what return to expect?</p>
                        <button onClick={() => onNavigate('bookExpert')} className="text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors">Book a consultation with a financial expert →</button>
                    </div>
                </div>
                <div className="p-6 pt-0">
                    <PressableButton onClick={handleSave} className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-sky-500/20 hover:scale-[1.02] transition-transform">
                        {goalToEdit ? 'Save Changes' : 'Create Goal'}
                    </PressableButton>
                </div>
            </FloatingCard>
        </div>
    );
};

const AddFundsToGoalModal: FC<{ goal: InvestmentGoal; onClose: () => void }> = ({ goal, onClose }) => {
    const { addFundsToInvestmentGoal } = useContext(FinancialContext);
    const [amount, setAmount] = useState('');
    const [isRecurring, setIsRecurring] = useState(false);
    const [frequency, setFrequency] = useState<RecurringFrequency>('Monthly');
    const [day, setDay] = useState(1);

    const handleSave = () => {
        if (!amount || parseFloat(amount) <= 0) return;
        addFundsToInvestmentGoal(goal.id, parseFloat(amount), isRecurring, isRecurring ? frequency : undefined, isRecurring ? day : undefined);
        onClose();
    };
    
    return (
         <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
            <FloatingCard className="w-full max-w-md relative !p-0 !bg-[#121212] border border-white/10">
                <div className="p-6 border-b border-white/5">
                    <h2 className="text-xl font-bold text-gray-100">Add Funds to "{goal.name}"</h2>
                    <p className="text-sm text-gray-400 mt-1">Current: ₹{goal.currentAmount.toLocaleString()} of ₹{goal.targetAmount.toLocaleString()}</p>
                </div>
                <div className="p-6 space-y-4">
                    <PremiumInput label="Amount (₹)" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g., 5000" />
                     <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-sm font-medium text-gray-300">Set as recurring investment</span>
                        <button onClick={() => setIsRecurring(!isRecurring)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${isRecurring ? 'bg-green-500' : 'bg-gray-700'}`}>
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${isRecurring ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                    {isRecurring && (
                        <div className="grid grid-cols-2 gap-4 animate-fade-in">
                            <PremiumSelect label="Frequency" value={frequency} onChange={e => setFrequency(e.target.value as RecurringFrequency)}>
                                <option>Weekly</option><option>Monthly</option><option>Quarterly</option>
                            </PremiumSelect>
                            <PremiumInput label={frequency === 'Weekly' ? 'Day (1-7)' : 'Day of Month'} type="number" value={day} onChange={e => setDay(parseInt(e.target.value) || 1)} min="1" max={frequency === 'Weekly' ? 7 : 31} />
                        </div>
                    )}
                </div>
                 <div className="p-6 pt-0">
                    <PressableButton onClick={handleSave} className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-sky-500/20 hover:scale-[1.02] transition-transform">
                        {isRecurring ? 'Save & Automate' : 'Add Funds'}
                    </PressableButton>
                </div>
            </FloatingCard>
        </div>
    )
}

// --- HERO SECTION: ROTATING LINES ---
const RotatingLinesBackground: FC = () => {
    const lines = useMemo(() => Array.from({ length: 12 }).map((_, i) => {
        const angle = (360 / 12) * i;
        const radius = 140 + Math.random() * 60;
        const length = 80 + Math.random() * 40;
        const speed = 15 + Math.random() * 15;
        const opacity = 0.1 + Math.random() * 0.2;
        const direction = i % 2 === 0 ? 'normal' : 'reverse';
        
        return {
            style: { 
                '--radius': `${radius}px`, 
                transform: `rotate(${angle}deg)`, 
                animation: `rotate-line ${speed}s linear infinite ${direction}`, 
                animationDelay: `-${Math.random() * 5}s`
            } as React.CSSProperties,
            lineStyle: { width: `${length}px`, opacity: opacity }
        };
    }), []);

    return (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
            {lines.map((line, i) => (
                <div key={i} style={line.style} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 origin-center">
                    <div style={line.lineStyle} className="h-[1px] bg-gradient-to-r from-transparent via-white to-transparent rounded-full"></div>
                </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0D1117] via-transparent to-[#0D1117]"></div>
        </div>
    );
};

const GettingStartedHero: FC = () => {
    return (
        <div className="relative h-48 w-full flex flex-col items-center justify-center text-center mb-6 -mx-6 w-[calc(100%+3rem)] bg-gradient-to-b from-[#0D1117] to-[#121212]">
            <RotatingLinesBackground />
            <div className="relative z-10 space-y-2 px-6">
                <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 font-montserrat tracking-tight">
                    Grow Your Wealth
                </h1>
            </div>
        </div>
    );
};

// --- Panel #1: Achievements Panel (Refined) ---
const AchievementsPanel: FC = () => {
    const { investments } = useContext(FinancialContext);
    const achievements = useMemo(() => {
        const achieved = [];
        const totalValue = investments.reduce((sum, inv) => sum + inv.value, 0);
        
        if (totalValue >= 100000) achieved.push({ icon: <TrophyIcon className="w-6 h-6 text-amber-400" />, title: '₹1L Club', description: 'You hit ₹1 Lakh invested!' });
        else if (totalValue >= 10000) achieved.push({ icon: <StarIcon className="w-6 h-6 text-sky-400" />, title: 'Fast Starter', description: 'First ₹10k invested.' });
        else achieved.push({ icon: <TrendingUpIcon className="w-6 h-6 text-emerald-400" />, title: 'Begin Your Journey', description: 'Add your first asset to track.' });
        
        return achieved[0];
    }, [investments]);

    return (
        <FloatingCard className="!p-4 animate-slide-in-bottom !bg-gradient-to-r from-white/5 to-transparent !border-white/5 !rounded-2xl">
            <div className="flex items-center space-x-4">
                <div className="p-3 bg-black/30 rounded-full border border-white/10 shadow-lg">{achievements.icon}</div>
                <div>
                    <h3 className="font-bold text-gray-100 text-base">{achievements.title}</h3>
                    <p className="text-xs text-gray-400">{achievements.description}</p>
                </div>
            </div>
        </FloatingCard>
    );
};

// --- Panel #2: Portfolio Wallet (Dark & Professional) ---
const InvestmentWallet: FC<{ onAdd: () => void; onEdit: (inv: Investment) => void; }> = ({ onAdd, onEdit }) => {
    const { investments, deleteInvestment } = useContext(FinancialContext);
    const [filter, setFilter] = useState<InvestmentCategory | 'All'>('All');

    const filteredInvestments = useMemo(() => 
        filter === 'All' ? investments : investments.filter(inv => inv.category === filter), 
    [investments, filter]);

    const categories: (InvestmentCategory | 'All')[] = ['All', 'Stocks', 'ETFs', 'Gold', 'Crypto', 'Mutual Funds'];
    const totalValue = useMemo(() => investments.reduce((sum, inv) => sum + inv.value, 0), [investments]);

    return (
        <FloatingCard className="animate-slide-in-bottom !p-0 overflow-hidden border border-white/5 bg-[#151518]" style={{ animationDelay: '100ms' }}>
             <div className="p-6 pb-4 bg-gradient-to-b from-white/5 to-transparent">
                <div className="flex justify-between items-center mb-5">
                    <div>
                        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Total Portfolio</h2>
                        <p className="text-4xl font-bold text-white tracking-tight font-montserrat">₹{totalValue.toLocaleString('en-IN')}</p>
                    </div>
                    <button onClick={onAdd} className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all border border-white/10"><PlusCircleIcon className="w-6 h-6" /></button>
                </div>
                <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-2 -mx-2 px-2">
                    {categories.map(cat => (
                        <button 
                            key={cat} 
                            onClick={() => setFilter(cat)} 
                            className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg whitespace-nowrap transition-all duration-300 border ${filter === cat ? 'bg-white text-black border-white shadow-md' : 'bg-transparent text-gray-500 border-gray-800 hover:border-gray-600 hover:text-gray-400'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
             </div>
            <div className="space-y-px bg-gray-800/50 max-h-80 overflow-y-auto no-scrollbar">
                {filteredInvestments.length > 0 ? filteredInvestments.map(inv => (
                    <div key={inv.id} className="bg-[#151518] p-4 flex items-center justify-between group hover:bg-white/5 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border border-white/5 ${
                                inv.category === 'Stocks' ? 'bg-blue-900/20 text-blue-400' : 
                                inv.category === 'Gold' ? 'bg-yellow-900/20 text-yellow-400' : 
                                inv.category === 'Crypto' ? 'bg-orange-900/20 text-orange-400' : 'bg-gray-800/50 text-gray-400'
                            }`}>
                                {inv.category.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-bold text-gray-200 text-sm">{inv.name}</p>
                                <p className="text-[10px] text-gray-500 uppercase tracking-wide mt-0.5">{inv.category} • {inv.riskProfile} Risk</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-white text-sm">₹{inv.value.toLocaleString()}</p>
                            <div className="flex justify-end gap-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => onEdit(inv)} className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300">EDIT</button>
                                <button onClick={() => deleteInvestment(inv.id)} className="text-[10px] font-semibold text-red-500/70 hover:text-red-400">DELETE</button>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-12 bg-[#151518]">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-600"><PlusCircleIcon className="w-8 h-8"/></div>
                        <p className="text-gray-500 text-sm">Portfolio is empty.</p>
                    </div>
                )}
            </div>
        </FloatingCard>
    );
};

// --- NEW: Create Goal Button Panel ---
const CreateGoalPrompt: FC<{ onClick: () => void }> = ({ onClick }) => (
    <div 
        onClick={onClick}
        className="w-full mt-4 bg-gradient-to-r from-[#121212] to-[#000000] border border-white/10 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-gray-200 hover:border-white/20 hover:text-white transition-all group animate-slide-up-fade-in shadow-lg cursor-pointer"
    >
        <div className="p-3 bg-white/5 rounded-full group-hover:bg-white/10 transition-colors mb-3 border border-white/5"><PlusIcon className="w-5 h-5 text-white" /></div>
        <p className="text-sm font-semibold">Have a goal in mind? Let’s plan for it.</p>
        <p className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors mt-1">Create your first investment goal</p>
    </div>
);

const GoalsList: FC<{ goals: InvestmentGoal[]; onAddFunds: (goal: InvestmentGoal) => void }> = ({ goals, onAddFunds }) => {
    if (goals.length === 0) return null;
    return (
        <div className="space-y-4 mt-8 animate-fade-in">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest px-1">Your Investment Goals</h3>
            {goals.map(goal => (
                <FloatingCard key={goal.id} className="!p-4 !rounded-2xl">
                    <div>
                        <div className="flex justify-between items-start">
                             <h4 className="font-bold text-gray-100 text-lg">{goal.name}</h4>
                             <span className="text-xs font-semibold bg-white/5 px-2 py-1 rounded-full">{goal.assetType}</span>
                        </div>
                        <div className="flex justify-between items-end mt-3">
                            <div>
                                <p className="text-2xl font-bold text-sky-300">₹{goal.currentAmount.toLocaleString()}</p>
                                <p className="text-xs text-gray-500">of ₹{goal.targetAmount.toLocaleString()}</p>
                            </div>
                             <div className="text-right">
                                 <p className="font-bold text-white text-lg">{((goal.currentAmount / goal.targetAmount) * 100).toFixed(1)}%</p>
                                <p className="text-xs text-gray-500">Funded</p>
                             </div>
                        </div>
                         <ProgressBar progress={(goal.currentAmount / goal.targetAmount) * 100} color="from-sky-500 to-blue-500" />
                    </div>
                    <div className="mt-4">
                        <button onClick={() => onAddFunds(goal)} className="w-full py-2.5 text-sm font-semibold bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors">Add Funds</button>
                    </div>
                </FloatingCard>
            ))}
        </div>
    );
};


// --- Panel #3: Insights (Refined Dark, Bigger, Readable) ---
const InvestmentInsightsPanel: FC = () => {
    const { investments } = useContext(FinancialContext);

    const insights = useMemo(() => {
        const generated: {icon: React.ReactNode, title: string, text: string, color: string, bg: string, border: string}[] = [];
        if (investments.length === 0) {
            generated.push({ 
                icon: <TrendingUpIcon className="w-6 h-6 text-white" />, 
                title: 'Start Investing', 
                text: 'Time in the market is more important than timing the market. Start your journey today.', 
                color: 'text-white', 
                bg: 'bg-white/5', 
                border: 'border-white/10' 
            });
            return generated;
        }

        const uniqueCategories = new Set(investments.map(i => i.category));
        if (uniqueCategories.size < 3) {
            generated.push({ icon: <PremiumToolsIcon className="w-6 h-6 text-amber-300" />, title: 'Diversify Your Portfolio', text: 'You are concentrated in a few asset classes. Consider adding Gold or Bonds to balance risk.', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' });
        }

        const highRiskValue = investments.filter(i => i.riskProfile === 'High').reduce((sum, i) => sum + i.value, 0);
        const totalValue = investments.reduce((sum, i) => sum + i.value, 0);
        if (totalValue > 0 && (highRiskValue / totalValue) > 0.6) {
            generated.push({ icon: <TrendingUpIcon className="w-6 h-6" />, title: 'High Risk Exposure', text: 'Your portfolio has heavy exposure to high-volatility assets. Ensure this aligns with your goals.', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' });
        }
        
        if (generated.length === 0) {
             generated.push({ icon: <CheckCircleIcon className="w-6 h-6" />, title: 'Well Balanced', text: 'Your portfolio looks healthy and diversified. Keep reviewing it periodically.', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' });
        }
        
        return generated;
    }, [investments]);

    return (
        <FloatingCard className="animate-slide-in-bottom !p-6 space-y-5 bg-[#151518]" style={{ animationDelay: '200ms' }}>
            <h2 className="text-xl font-bold text-gray-200 px-1">Portfolio Insights</h2>
            <div className="space-y-4">
                {insights.map((insight, index) => (
                    <div key={index} className={`p-5 rounded-2xl flex items-start space-x-4 border transition-all hover:scale-[1.01] ${insight.bg} ${insight.border} backdrop-blur-md`}>
                        <div className={`p-3 rounded-xl flex-shrink-0 bg-black/30 ${insight.color}`}>{insight.icon}</div>
                        <div>
                            <h3 className={`text-base font-bold ${insight.color} mb-1`}>{insight.title}</h3>
                            <p className="text-sm text-gray-300 leading-relaxed opacity-90">{insight.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </FloatingCard>
    );
};

// --- Panel #4: Allocation Charts (Refined) ---
const AllocationCharts: FC = () => {
    const { investments } = useContext(FinancialContext);
    
    const { pieData, totalValue } = useMemo(() => {
        const dataByCategory = investments.reduce<Record<InvestmentCategory, number>>((acc, inv) => {
            acc[inv.category] = (acc[inv.category] || 0) + inv.value;
            return acc;
        }, {} as Record<InvestmentCategory, number>);

        const pData = Object.keys(dataByCategory).map((key) => ({
            name: key,
            value: dataByCategory[key as InvestmentCategory],
        }));
        
        const tValue = pData.reduce((sum, item) => sum + item.value, 0);
        return { pieData: pData, totalValue: tValue };
    }, [investments]);
    
    const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

    if (investments.length === 0) return null;

    return (
        <FloatingCard className="animate-slide-in-bottom !p-6 bg-[#151518]" style={{animationDelay:'300ms'}}>
            <h2 className="text-xl font-bold text-gray-200 mb-6">Asset Distribution</h2>
            <div className="flex flex-col items-center">
                <div className="w-full h-64 relative">
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie 
                                data={pieData} 
                                dataKey="value" 
                                nameKey="name" 
                                cx="50%" 
                                cy="50%" 
                                innerRadius={65} 
                                outerRadius={85} 
                                paddingAngle={5}
                                stroke="none"
                            >
                                {pieData.map((e,i)=><Cell key={`c-${i}`} fill={COLORS[i%COLORS.length]}/>)}
                            </Pie>
                            <Tooltip 
                                formatter={(v:number) => `₹${v.toLocaleString()}`} 
                                contentStyle={{backgroundColor:'#18181b', borderRadius:'16px', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'}} 
                                itemStyle={{color:'#fff'}}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Total</p>
                        <p className="text-2xl font-bold text-white tracking-tight">₹{(totalValue/100000).toFixed(1)}L</p>
                    </div>
                </div>
                <div className="w-full grid grid-cols-2 gap-3 mt-4">
                    {pieData.map((entry, i) => (
                        <div key={entry.name} className="flex items-center justify-between bg-white/5 px-3 py-2.5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                                <span className="text-xs font-semibold text-gray-300">{entry.name}</span>
                            </div>
                            <span className="text-xs font-bold text-white">{((entry.value / totalValue) * 100).toFixed(0)}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </FloatingCard>
    );
};

// --- NEW: Merged Features Carousel (Large Swipeable Cards) ---
const InvestmentFeaturesCarousel: FC<{ onNavigate: (view: string, params?: any) => void; }> = ({ onNavigate }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    const cards = [
        {
            id: 'ai',
            title: 'Go Deeper with AI',
            desc: 'Personalized portfolio analysis, market insights & wealth coaching.',
            icon: <AIIcon className="h-8 w-8 text-purple-200" />,
            bg: 'bg-gradient-to-br from-purple-900/40 to-indigo-900/40', 
            border: 'border-purple-500/30',
            onClick: () => onNavigate('aiChat'),
            cta: 'Start Chat'
        },
        {
            id: 'tools',
            title: 'Investment Tools',
            desc: 'Powerful calculators for SIP, Lumpsum, Retirement & more.',
            icon: <PremiumToolsIcon />,
            bg: 'bg-gradient-to-br from-sky-900/40 to-blue-900/40', 
            border: 'border-sky-500/30',
            onClick: () => onNavigate('tools', { category: 'Investing' }),
            cta: 'Open Tools'
        },
        {
            id: 'learning',
            title: 'Learning Resources',
            desc: 'Master the art of investing with bite-sized, expert-curated lessons.',
            icon: <BookOpenIcon />,
            bg: 'bg-gradient-to-br from-emerald-900/40 to-teal-900/40', 
            border: 'border-emerald-500/30',
            onClick: () => onNavigate('learning', { category: 'Investing' }),
            cta: 'Start Learning'
        }
    ];

    const handleScroll = useCallback(() => {
        if (scrollRef.current) {
            const index = Math.round(scrollRef.current.scrollLeft / scrollRef.current.offsetWidth);
            if (index !== currentIndex) setCurrentIndex(index);
        }
    }, [currentIndex]);
    
    const handleDotClick = (index: number) => {
        if(scrollRef.current) scrollRef.current.scrollTo({ left: index * scrollRef.current.offsetWidth, behavior: 'smooth' });
    };

    return (
        <div className="animate-slide-in-bottom py-2" style={{animationDelay:'500ms'}}>
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar -mx-6 px-6 pb-6"
            >
                {cards.map((card, index) => (
                    <div key={card.id} className="w-[85vw] flex-shrink-0 snap-center pr-4 last:pr-0">
                        <FloatingCard 
                            onClick={card.onClick} 
                            className={`h-64 !p-8 !rounded-[32px] cursor-pointer flex flex-col justify-between group ${card.bg} ${card.border} border hover:border-white/30 transition-all duration-500 hover:scale-[1.02]`}
                        >
                             <div>
                                <div className="flex items-start justify-between mb-6">
                                    <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md shadow-lg">{card.icon}</div>
                                    <div className="bg-white/10 p-2.5 rounded-full transition-colors group-hover:bg-white/20"><ChevronRightIcon className="h-5 w-5 text-white" /></div>
                                </div>
                                <h3 className="text-2xl font-bold font-montserrat text-white mb-2 tracking-tight">{card.title}</h3>
                                <p className="text-sm text-gray-300 leading-relaxed font-medium opacity-90">{card.desc}</p>
                            </div>
                            <div className="font-bold text-sm uppercase tracking-widest text-white/80 group-hover:text-white transition-colors flex items-center">
                                {card.cta} <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
                            </div>
                        </FloatingCard>
                    </div>
                ))}
            </div>
            <div className="flex justify-center items-center space-x-3 -mt-2">
                {cards.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
                            currentIndex === index ? 'w-8 bg-white' : 'w-2 bg-gray-700'
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

// --- Groww Panel (New Premium Design from Image) ---
const GrowwPanel: FC<{ onWhyClick: () => void }> = ({ onWhyClick }) => {
    // Local Icons for this specific panel design
    const GrowthChartIcon: FC<{ className?: string }> = ({ className }) => (
        <svg className={className} viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#A855F7"/><stop offset="100%" stopColor="#6366F1"/></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366F1"/><stop offset="100%" stopColor="#38BDF8"/></linearGradient>
                <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38BDF8"/><stop offset="100%" stopColor="#10B981"/></linearGradient>
            </defs>
            <rect x="0" y="24" width="6" height="8" rx="2" fill="url(#g1)"/>
            <rect x="8" y="18" width="6" height="14" rx="2" fill="url(#g1)"/>
            <rect x="16" y="22" width="6" height="10" rx="2" fill="url(#g2)"/>
            <rect x="24" y="14" width="6" height="18" rx="2" fill="url(#g2)"/>
            <rect x="32" y="8" width="6" height="24" rx="2" fill="url(#g3)"/>
            <path d="M26 10L32 4L38 10" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M18 16L24 10L32 4" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"/>
        </svg>
    );
    const SebiShieldIcon: FC<{ className?: string }> = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944A12.02 12.02 0 0012 22a12.02 12.02 0 009-1.056c.343-.344.65-.72.923-1.138A11.955 11.955 0 0112 2.944z" /></svg>;
    const StocksIcon: FC<{ className?: string }> = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
    const MutualFundsIcon: FC<{ className?: string }> = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>;
    const IPOsIcon: FC<{ className?: string }> = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
    const CommissionCoinIcon: FC<{ className?: string }> = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 8l3 3m0 0l3-3m-3 3v6m-6 3h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;

    return (
        <div className="animate-slide-in-bottom relative" style={{ animationDelay: '400ms' }}>
            {/* Animated Glow Border */}
            <div className="absolute -inset-1 rounded-[36px] bg-gradient-to-r from-green-500/50 via-sky-500/50 to-green-500/50 blur-xl opacity-50 animate-active-glow-green" style={{ animationDuration: '5s' }}></div>

            <FloatingCard className="!p-8 !rounded-[32px] !bg-[#0A0C10] !border-white/10 !shadow-2xl group">
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-3xl font-bold text-white font-montserrat tracking-tight">
                                Achieve Financial Growth, <br/>Secure Your <span className="text-[#00D09C]">Future</span>
                            </h2>
                            <p className="text-sm text-gray-400 mt-2 font-medium">India's Premier Investment Platform.</p>
                        </div>
                        <GrowthChartIcon className="w-16 h-12 flex-shrink-0" />
                    </div>

                    <div className="flex flex-wrap gap-3 mb-8">
                        <div className="flex items-center text-gray-200 bg-white/5 px-4 py-2 rounded-full border border-white/10 text-xs font-semibold backdrop-blur-md">
                            <SebiShieldIcon className="w-5 h-5 text-sky-400 mr-2" />
                            <span>SEBI Regulated Platform</span>
                        </div>
                        <div className="flex items-center text-gray-200 bg-white/5 px-4 py-2 rounded-full border border-green-400/50 text-xs font-semibold backdrop-blur-md shadow-[0_0_15px_rgba(0,208,156,0.2)]">
                            <StarIcon className="w-5 h-5 text-yellow-400 mr-2" />
                            <span>Trusted by 50+ Million Users</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-8">
                        <div className="space-y-4">
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">PRODUCTS</p>
                            <div className="flex items-center gap-3 text-sm text-gray-200 font-medium"><StocksIcon className="w-5 h-5 text-sky-400"/>Stocks</div>
                            <div className="flex items-center gap-3 text-sm text-gray-200 font-medium"><MutualFundsIcon className="w-5 h-5 text-sky-400"/>Mutual Funds</div>
                            <div className="flex items-center gap-3 text-sm text-gray-200 font-medium"><IPOsIcon className="w-5 h-5 text-sky-400"/>IPOS</div>
                        </div>
                        <div className="space-y-4">
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">COST</p>
                            <div className="flex items-start gap-3">
                                <CommissionCoinIcon className="w-5 h-5 text-sky-400 mt-0.5"/>
                                <p className="text-sm text-gray-200 font-medium">Zero Commission on MFs, Forever.</p>
                            </div>
                        </div>
                    </div>

                    <a href="https://groww.in/" target="_blank" rel="noopener noreferrer" className="block w-full mb-5">
                        <button className="w-full py-4 bg-gradient-to-r from-[#00D09C] to-green-500 text-black font-bold text-lg rounded-2xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-green-500/30 hover:shadow-green-500/50">
                            Start Investing <ChevronRightIcon className="w-5 h-5 text-black" strokeWidth={3} />
                        </button>
                    </a>
                    
                    <button onClick={onWhyClick} className="w-full text-center text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-gray-300 transition-colors">
                        Why we recommend Groww?
                    </button>
                </div>
            </FloatingCard>
        </div>
    );
};

const WhyGrowwModal: FC<{ isVisible: boolean; onClose: () => void; }> = ({ isVisible, onClose }) => {
    if (!isVisible) return null;

    const benefits = [
        { icon: <PortfolioTrackingIcon className="w-8 h-8 text-sky-400" />, title: 'All-in-One Platform', description: 'Track all your stocks, mutual funds, and other investments in a single, intuitive dashboard.' },
        { icon: <GoalInvestingIcon className="w-8 h-8 text-purple-400" />, title: 'Goal-Based Investing', description: 'Set your financial goals and let Groww help you create a plan to achieve them with the right investments.' },
        { icon: <MarketInsightsIcon className="w-8 h-8 text-green-400" />, title: 'Market Insights & News', description: 'Stay updated with real-time market data, news, and expert analysis to make informed decisions.' },
        { icon: <SipLumpsumIcon className="w-8 h-8 text-amber-400" />, title: 'Flexible Investing', description: 'Invest your way with options for both SIP (Systematic Investment Plan) and lumpsum investments.' }
    ];

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-end" onClick={onClose}>
            <div className="w-full bg-[#151518] border-t border-white/10 rounded-t-[32px] max-h-[85vh] flex flex-col animate-slide-up shadow-2xl" onClick={e => e.stopPropagation()}>
                <header className="p-6 flex-shrink-0 text-center relative border-b border-white/5">
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-800 rounded-full"></div>
                    <button onClick={onClose} className="absolute top-5 right-5 p-2 bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors"><XIcon /></button>
                    <div className="flex justify-center mb-4 mt-4">
                        {/* Logo removed here for cleaner look */}
                        {/* <GrowwIcon className="w-14 h-14" /> */}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-100">Why Groww?</h2>
                    <p className="text-sm text-gray-500 mt-1">Simplicity, transparency, and power.</p>
                </header>
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 no-scrollbar">
                    {benefits.map((benefit, index) => (
                        <div key={index} className="bg-white/5 p-5 rounded-2xl flex items-start space-x-5 border border-white/5 hover:bg-white/10 transition-colors">
                            <div className="p-3 bg-black/40 rounded-2xl border border-white/5">{benefit.icon}</div>
                            <div>
                                <h3 className="font-bold text-gray-100 text-base">{benefit.title}</h3>
                                <p className="text-sm text-gray-400 mt-1.5 leading-relaxed">{benefit.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-6 flex-shrink-0 bg-[#151518] border-t border-white/5">
                    <a href="https://groww.in/" target="_blank" rel="noopener noreferrer">
                        <button className="w-full py-4 bg-[#00D09C] text-black font-bold text-lg rounded-2xl active:scale-95 transition-transform shadow-lg shadow-emerald-500/20">
                            Get Started on Groww
                        </button>
                    </a>
                </div>
            </div>
        </div>
    );
};

// --- FAQ Section (Clean List) ---
const InvestmentFaqSection: FC = () => {
    const faqs = [
        { q: "How do I start investing with small amounts?", a: "SIPs (Systematic Investment Plans) in mutual funds are a great way to start. You can begin with as little as ₹100 or ₹500 per month, allowing you to build wealth consistently over time." },
        { q: "What is the difference between Stocks and Mutual Funds?", a: "Buying a stock makes you a part-owner of a single company. A mutual fund is a collection of many stocks and/or bonds, managed by a professional. Mutual funds are generally less risky due to diversification." },
        { q: "Is Gold a safe investment?", a: "Gold is considered a 'safe-haven' asset that often performs well during economic uncertainty. It's a good tool for diversifying your portfolio and hedging against inflation, but it typically offers lower long-term growth than equities." },
        { q: "How much of my income should I invest?", a: "A common guideline is the 50/30/20 rule, where 20% of your after-tax income goes towards savings and investments. However, this depends on your financial goals, age, and risk tolerance." },
        { q: "What are ETFs?", a: "Exchange-Traded Funds (ETFs) are like mutual funds but trade like stocks on an exchange. They often track an index (like Nifty 50), offering instant diversification at a low cost." },
    ];
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <div className="animate-slide-in-bottom pb-8 pt-4" style={{ animationDelay: '600ms' }}>
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-4">Frequently Asked Questions</h2>
            <div className="space-y-3 px-2">
                {faqs.map((faq, index) => (
                    <div key={index} className="border-b border-white/5 last:border-b-0">
                        <button onClick={() => setOpenIndex(openIndex === index ? null : index)} className="w-full flex justify-between items-center text-left py-4 px-4 hover:bg-white/5 rounded-xl transition-colors group">
                            <span className="font-semibold text-gray-300 text-sm group-hover:text-white transition-colors">{faq.q}</span>
                            <ChevronDownIcon className={`h-4 w-4 text-gray-600 transform transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-gray-300' : ''}`} />
                        </button>
                        {openIndex === index && <div className="px-4 pb-5 text-gray-400 text-sm leading-relaxed animate-fade-in">{faq.a}</div>}
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- MAIN SCREEN ---
const InvestScreen: FC<{ onNavigate: (view: string, params?: any) => void; }> = ({ onNavigate }) => {
    const { investments, deleteInvestment, investmentGoals } = useContext(FinancialContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState<InvestmentGoal | null>(null);
    const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);
    const [showWhyGrowwModal, setShowWhyGrowwModal] = useState(false);

    const handleAdd = () => { setEditingInvestment(null); setIsModalOpen(true); };
    const handleEdit = (inv: Investment) => { setEditingInvestment(inv); setIsModalOpen(true); };
    const handleOpenAddFunds = (goal: InvestmentGoal) => {
        setSelectedGoal(goal);
        setIsAddFundsModalOpen(true);
    };
    
    return (
        <>
            <div className="bg-[#0D1117] text-gray-200 min-h-screen pb-32">
                <GettingStartedHero />
                <div className="px-6 space-y-10 animate-fade-in">
                    
                    {/* 1. Portfolio Section */}
                    <div className="space-y-6">
                        <AchievementsPanel />
                        <InvestmentWallet onAdd={handleAdd} onEdit={handleEdit} />
                        <CreateGoalPrompt onClick={() => setIsGoalModalOpen(true)} />
                        <GoalsList goals={investmentGoals} onAddFunds={handleOpenAddFunds} />
                        <AllocationCharts />
                    </div>

                    {/* 2. Insights */}
                    <InvestmentInsightsPanel />

                    {/* 3. Features (Large Carousel) */}
                    <InvestmentFeaturesCarousel onNavigate={onNavigate} />

                    {/* 4. Groww (Trust Card) */}
                    <GrowwPanel onWhyClick={() => setShowWhyGrowwModal(true)} />

                    {/* 5. FAQ */}
                    <InvestmentFaqSection />
                </div>
            </div>
            
            {/* Modals */}
            <WhyGrowwModal isVisible={showWhyGrowwModal} onClose={() => setShowWhyGrowwModal(false)} />
            {isModalOpen && <AddInvestmentModal onClose={() => setIsModalOpen(false)} />}
            {isGoalModalOpen && <InvestmentGoalModal onClose={() => setIsGoalModalOpen(false)} onNavigate={onNavigate} />}
            {isAddFundsModalOpen && selectedGoal && <AddFundsToGoalModal goal={selectedGoal} onClose={() => setIsAddFundsModalOpen(false)} />}
        </>
    );
};

export default InvestScreen;
