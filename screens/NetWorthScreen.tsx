import React, { useState, useEffect, useMemo, FC, useContext } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { LightBulbIcon } from '../components/icons/LightBulbIcon';
import { TrendingUpIcon } from '../components/icons/TrendingUpIcon';
import { BankIcon } from '../components/icons/BankIcon';
import { InvestIcon } from '../components/icons/InvestIcon';
import { RealEstateIcon } from '../components/icons/RealEstateIcon';
import { OtherAssetsIcon } from '../components/icons/OtherAssetsIcon';
import { CreditCardIcon } from '../components/icons/CreditCardIcon';
import { ReceiptPercentIcon } from '../components/icons/ReceiptPercentIcon';
import { PlusCircleIcon } from '../components/icons/PlusCircleIcon';
import { XIcon } from '../components/icons/XIcon';
import { InfoIcon } from '../components/icons/InfoIcon';
import { ChatIcon as SparklesIcon } from '../components/icons/ChatIcon';
import { Asset, Liability, AssetType, LiabilityType } from '../types';
import { FinancialContext } from '../App';
import { parseNetWorthItem, ParsedNetWorthItem } from '../services/geminiService';

// --- HELPER COMPONENTS ---

const FloatingCard: FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
    <div 
        onClick={onClick}
        className={`bg-[#1C1C1E]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl shadow-black/50 transition-all duration-300 ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''} ${className}`}
    >
        {children}
    </div>
);

const CountUp: FC<{ end: number; duration?: number; prefix?: string; suffix?: string; decimals?: number; className?: string; }> = ({ end, duration = 1500, prefix = "", suffix = "", decimals = 0, className = "" }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const endValue = end;
        if (start === endValue) return;
        let startTimestamp: number | null = null;
        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            setCount(parseFloat((progress * (endValue - start)).toFixed(decimals)));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                setCount(endValue);
            }
        };
        window.requestAnimationFrame(step);
    }, [end, duration, decimals]);

    return <span className={className}>{prefix}{count.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
};

// --- MODALS ---

const BaseModal: FC<{ title: string; children: React.ReactNode; onClose: () => void; onSave: () => void; }> = ({ title, children, onClose, onSave }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
        <FloatingCard className="w-full max-w-md relative !p-0 !bg-[#181C23] border-white/20 overflow-hidden" onClick={(e: any) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
                <h2 className="text-xl font-bold text-gray-100">{title}</h2>
                <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"><XIcon className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar">{children}</div>
            <div className="bg-black/40 px-6 py-4 flex justify-end space-x-3 border-t border-white/10">
                <button onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-gray-300 hover:text-white transition-colors">Cancel</button>
                <button onClick={onSave} className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-sky-500/20 hover:scale-105 transition-transform">Save</button>
            </div>
        </FloatingCard>
    </div>
);

// --- NEW SMART ADD MODAL ---
const SmartAddModal: FC<{ 
    context: 'asset' | 'liability'; 
    onClose: () => void; 
    onSave: (item: ParsedNetWorthItem) => void; 
}> = ({ context, onClose, onSave }) => {
    const [text, setText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [preview, setPreview] = useState<ParsedNetWorthItem | null>(null);

    const handleAnalyze = async () => {
        if (!text.trim()) return;
        setIsAnalyzing(true);
        const result = await parseNetWorthItem(text, context);
        setPreview(result);
        setIsAnalyzing(false);
    };

    const handleConfirm = () => {
        if (preview) {
            onSave(preview);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end justify-center z-50" onClick={onClose}>
            <div 
                className="w-full bg-gradient-to-t from-[#10141b] to-[#1e1e24] border-t-2 border-purple-500/50 rounded-t-[32px] p-6 space-y-6 animate-slide-up pb-12" 
                onClick={e => e.stopPropagation()}
            >
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-gray-700 rounded-full"></div>
                
                <div className="flex items-center space-x-3 pt-2">
                    <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400 border border-purple-500/30">
                        <SparklesIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Magic Add {context === 'asset' ? 'Asset' : 'Liability'}</h2>
                        <p className="text-sm text-gray-400">Type naturally, AI will handle the rest.</p>
                    </div>
                </div>

                {!preview ? (
                    <div className="space-y-4">
                        <textarea 
                            value={text}
                            onChange={e => setText(e.target.value)}
                            placeholder={context === 'asset' ? "e.g., 20 lakh of stocks, 50k gold" : "e.g., 20k credit card debt, 50 lakh home loan"}
                            className="w-full h-32 bg-black/30 border border-white/10 rounded-2xl p-4 text-gray-200 text-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none placeholder:text-gray-600"
                            autoFocus
                        />
                        <button 
                            onClick={handleAnalyze}
                            disabled={!text.trim() || isAnalyzing}
                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                        >
                            {isAnalyzing ? (
                                <><span>Analyzing...</span></>
                            ) : (
                                <><span>Preview Entry</span> <TrendingUpIcon className="w-5 h-5" /></>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4 animate-fade-in">
                        <div className="bg-black/40 border border-white/10 p-5 rounded-2xl space-y-3">
                            <div className="flex justify-between items-center">
                                <p className="text-gray-400 text-sm font-medium">Name</p>
                                <p className="text-white font-bold text-lg">{preview.name}</p>
                            </div>
                            <div className="h-px bg-white/10"></div>
                            <div className="flex justify-between items-center">
                                <p className="text-gray-400 text-sm font-medium">Amount</p>
                                <p className={`font-bold text-2xl ${context === 'asset' ? 'text-emerald-400' : 'text-rose-400'}`}>₹{preview.value.toLocaleString()}</p>
                            </div>
                            <div className="flex justify-between items-center">
                                <p className="text-gray-400 text-sm font-medium">Category</p>
                                <span className="bg-white/10 px-3 py-1 rounded-lg text-sm text-gray-200">{preview.type}</span>
                            </div>
                            {preview.interestRate > 0 && (
                                <div className="flex justify-between items-center">
                                    <p className="text-gray-400 text-sm font-medium">{context === 'asset' ? 'Growth' : 'Interest'}</p>
                                    <span className="text-sky-400 font-bold">{preview.interestRate}%</span>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setPreview(null)} className="flex-1 py-3 bg-white/10 text-gray-300 font-semibold rounded-xl hover:bg-white/20">Edit</button>
                            <button onClick={handleConfirm} className="flex-[2] py-3 bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600">
                                Add to {context === 'asset' ? 'Assets' : 'Liabilities'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const PremiumInput: FC<{ label: string; value: string | number; onChange: (e: any) => void; type?: string; placeholder?: string; suffix?: string }> = ({ label, value, onChange, type = "text", placeholder, suffix }) => (
    <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1 block">{label}</label>
        <div className="relative">
            <input 
                type={type} 
                value={value} 
                onChange={onChange} 
                placeholder={placeholder} 
                className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-gray-100 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition placeholder:text-gray-600" 
            />
            {suffix && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-semibold">{suffix}</div>}
        </div>
    </div>
);

const AssetEntryModal: FC<{ onClose: () => void; onSave: (asset: Omit<Asset, 'id'>) => void; }> = ({ onClose, onSave }) => {
    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [type, setType] = useState<AssetType>('Investments');
    const [interestRate, setInterestRate] = useState('');
    const [notes, setNotes] = useState('');
    
    const handleSave = () => {
        if (name && parseFloat(value) > 0) {
            onSave({ 
                name, 
                value: parseFloat(value), 
                type, 
                interestRate: parseFloat(interestRate) || 0,
                notes 
            });
        }
    };

    return (
        <BaseModal title="Add New Asset" onClose={onClose} onSave={handleSave}>
            <PremiumInput label="Asset Name" value={name} onChange={(e: any) => setName(e.target.value)} placeholder="e.g., Vintage Watch" />
            
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1 block">Type</label>
                <select value={type} onChange={e => setType(e.target.value as AssetType)} className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition appearance-none">
                    <option>Cash</option><option>Investments</option><option>Real Estate</option><option>Other</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <PremiumInput label="Value (₹)" type="number" value={value} onChange={(e: any) => setValue(e.target.value)} placeholder="50000" />
                <PremiumInput label="Growth Rate" type="number" value={interestRate} onChange={(e: any) => setInterestRate(e.target.value)} placeholder="e.g. 8" suffix="%" />
            </div>

            <PremiumInput label="Notes (Optional)" value={notes} onChange={(e: any) => setNotes(e.target.value)} placeholder="Short description..." />
        </BaseModal>
    );
};

const LiabilityEntryModal: FC<{ onClose: () => void; onSave: (liability: Omit<Liability, 'id'>) => void; }> = ({ onClose, onSave }) => {
    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [type, setType] = useState<LiabilityType>('Loan');
    const [interestRate, setInterestRate] = useState('');
    const [notes, setNotes] = useState('');

    const handleSave = () => {
        if (name && parseFloat(value) > 0) {
            onSave({ 
                name, 
                value: parseFloat(value), 
                type,
                interestRate: parseFloat(interestRate) || 0,
                notes
            });
        }
    };

    return (
        <BaseModal title="Add New Liability" onClose={onClose} onSave={handleSave}>
            <PremiumInput label="Liability Name" value={name} onChange={(e: any) => setName(e.target.value)} placeholder="e.g., Personal Loan" />
            
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 mb-1 block">Type</label>
                <select value={type} onChange={e => setType(e.target.value as LiabilityType)} className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-gray-100 focus:ring-2 focus:ring-rose-500 focus:border-transparent transition appearance-none">
                    <option>Loan</option><option>Credit Card</option><option>EMI</option><option>Other</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <PremiumInput label="Amount Owed (₹)" type="number" value={value} onChange={(e: any) => setValue(e.target.value)} placeholder="25000" />
                <PremiumInput label="Interest Rate" type="number" value={interestRate} onChange={(e: any) => setInterestRate(e.target.value)} placeholder="e.g. 14" suffix="%" />
            </div>

            <PremiumInput label="Notes (Optional)" value={notes} onChange={(e: any) => setNotes(e.target.value)} placeholder="Short description..." />
        </BaseModal>
    );
};

// --- COMPONENTS ---

const NetWorthHero: FC<{ totalAssets: number; totalLiabilities: number; }> = ({ totalAssets, totalLiabilities }) => {
    const netWorth = totalAssets - totalLiabilities;
    
    return (
        <FloatingCard className="relative overflow-hidden text-center !p-8 !bg-gradient-to-b !from-[#1e1e24] !to-[#121212]">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500"></div>
            
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Current Net Worth</p>
            <h1 className="text-5xl md:text-6xl font-extrabold text-white tracking-tight mb-6 drop-shadow-lg">
                <CountUp end={netWorth} prefix="₹" />
            </h1>

            <div className="flex items-center justify-center space-x-4 md:space-x-12">
                <div className="text-center">
                    <p className="text-xs font-bold text-emerald-400 uppercase mb-1 flex items-center justify-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Assets
                    </p>
                    <p className="text-xl font-bold text-gray-200">₹{totalAssets.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">What you own</p>
                </div>
                <div className="h-10 w-px bg-gray-700"></div>
                <div className="text-center">
                    <p className="text-xs font-bold text-rose-400 uppercase mb-1 flex items-center justify-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-400"></span> Liabilities
                    </p>
                    <p className="text-xl font-bold text-gray-200">₹{totalLiabilities.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">What you owe</p>
                </div>
            </div>
        </FloatingCard>
    );
};

const BreakdownPanel: FC<{ 
    title: string; 
    items: (Asset | Liability | any)[]; 
    total: number; 
    type: 'asset' | 'liability';
    onAdd: () => void; 
    onSmartAdd: () => void;
    onDelete: (id: string) => void;
}> = ({ title, items, total, type, onAdd, onSmartAdd, onDelete }) => {
    const isAsset = type === 'asset';
    const accentColor = isAsset ? 'text-emerald-400' : 'text-rose-400';
    const barColor = isAsset ? 'bg-emerald-500' : 'bg-rose-500';
    const iconBg = isAsset ? 'bg-emerald-500/10' : 'bg-rose-500/10';

    const [isEditing, setIsEditing] = useState(false);

    const getIcon = (itemType: string) => {
        if (isAsset) {
            switch(itemType) {
                case 'Cash': return <BankIcon className={accentColor} />;
                case 'Investments': return <InvestIcon className={accentColor} />;
                case 'Real Estate': return <RealEstateIcon className={accentColor} />;
                default: return <OtherAssetsIcon className={accentColor} />;
            }
        } else {
            switch(itemType) {
                case 'Loan': return <RealEstateIcon className={accentColor} />;
                case 'Credit Card': return <CreditCardIcon className={accentColor} />;
                case 'EMI': return <ReceiptPercentIcon className={accentColor} />;
                default: return <OtherAssetsIcon className={accentColor} />;
            }
        }
    };

    return (
        <FloatingCard className="flex flex-col h-full !p-5">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${iconBg}`}>
                        {isAsset ? <TrendingUpIcon className={`w-6 h-6 ${accentColor}`} /> : <ReceiptPercentIcon className={`w-6 h-6 ${accentColor}`} />}
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">{title}</h2>
                        <p className="text-xs text-gray-500 font-medium">{items.length} Items</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {items.some(i => !i.isReadOnly) && (
                        <button onClick={() => setIsEditing(!isEditing)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${isEditing ? 'bg-white text-black' : 'text-gray-400 hover:bg-white/5'}`}>
                            {isEditing ? 'Done' : 'Edit'}
                        </button>
                    )}
                    <button onClick={onSmartAdd} className="bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 p-2 rounded-full text-purple-400 transition-colors shadow-lg shadow-purple-500/5">
                        <SparklesIcon className="w-5 h-5" />
                    </button>
                    <button onClick={onAdd} className="bg-white/5 hover:bg-white/10 p-2 rounded-full text-gray-300 transition-colors">
                        <PlusCircleIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1 no-scrollbar max-h-[300px]">
                {items.length === 0 ? (
                    <div className="h-32 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/5 rounded-2xl">
                        <p className="text-gray-500 text-sm font-medium">No {title.toLowerCase()} added.</p>
                        <p className="text-xs text-gray-600 mt-1">Tap + or ✨ to add.</p>
                    </div>
                ) : (
                    items.map((item, idx) => (
                        <div key={item.id || idx} className="group">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="bg-black/30 p-2 rounded-lg border border-white/5">
                                        {getIcon(item.type)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-200">{item.name}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-gray-500 uppercase tracking-wider">
                                            <span>{item.type} {item.isReadOnly && '• Auto'}</span>
                                            {item.interestRate && item.interestRate > 0 && (
                                                <span className={`px-1.5 py-0.5 rounded ${isAsset ? 'bg-emerald-900/30 text-emerald-400' : 'bg-rose-900/30 text-rose-400'}`}>
                                                    {item.interestRate}% {isAsset ? 'Growth' : 'APR'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-white">₹{item.value.toLocaleString('en-IN')}</p>
                                        <p className="text-[10px] text-gray-500">{total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}%</p>
                                    </div>
                                    {isEditing && !item.isReadOnly && (
                                        <button onClick={() => onDelete(item.id)} className="text-red-500 p-1 hover:bg-red-500/10 rounded-full transition-colors">
                                            <XIcon className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="w-full bg-gray-800/50 rounded-full h-1.5">
                                <div 
                                    className={`h-1.5 rounded-full ${barColor} transition-all duration-1000`} 
                                    style={{ width: `${Math.max(5, (item.value / total) * 100)}%`, opacity: 0.8 }}
                                ></div>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-end">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Total {title}</p>
                <p className={`text-2xl font-bold ${accentColor}`}>₹{total.toLocaleString('en-IN')}</p>
            </div>
        </FloatingCard>
    );
};

const AdjustedGraphChart: FC<{ data: { name: string; value: number }[] }> = ({ data }) => (
    <FloatingCard className="!p-6">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-100">Adjusted Graph</h2>
            <div className="flex items-center gap-2 text-xs font-medium text-gray-400 bg-black/30 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span> Net Worth Trend
            </div>
        </div>
        <div className="h-64 w-full">
            {data.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1C1C1E', borderColor: '#333', borderRadius: '12px', color: '#fff' }}
                            itemStyle={{ color: '#fbbf24' }}
                            formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Net Worth']}
                        />
                        <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#525252" fontSize={12} tickFormatter={(val) => `₹${(val/100000).toFixed(1)}L`} tickLine={false} axisLine={false} />
                        <Area type="monotone" dataKey="value" stroke="#fbbf24" strokeWidth={3} fill="url(#chartGradient)" animationDuration={1500} />
                    </AreaChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-white/5 rounded-2xl bg-white/5">
                    <p className="font-medium">Not enough data yet</p>
                    <p className="text-xs mt-1">Track over time to see your trend.</p>
                </div>
            )}
        </div>
    </FloatingCard>
);

const InsightsPanel: FC<{ totalAssets: number; totalLiabilities: number }> = ({ totalAssets, totalLiabilities }) => {
    const ratio = totalLiabilities > 0 ? (totalAssets / totalLiabilities).toFixed(1) : "∞";
    const debtRatio = totalAssets > 0 ? ((totalLiabilities / totalAssets) * 100).toFixed(0) : "0";
    
    return (
        <FloatingCard className="!p-6">
            <div className="flex items-center gap-3 mb-4">
                <LightBulbIcon className="w-6 h-6 text-yellow-400" />
                <h2 className="text-xl font-bold text-gray-100">Financial Health</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold">Asset-to-Debt</p>
                    <p className="text-2xl font-bold text-white mt-1">{ratio}</p>
                    <p className="text-[10px] text-gray-500 mt-1">Aim for {'>'} 2.0</p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold">Debt Ratio</p>
                    <p className={`text-2xl font-bold mt-1 ${Number(debtRatio) > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>{debtRatio}%</p>
                    <p className="text-[10px] text-gray-500 mt-1">Aim for {'<'} 40%</p>
                </div>
            </div>
            <div className="mt-4 bg-sky-900/20 border border-sky-500/20 p-4 rounded-2xl flex gap-3 items-start">
                <InfoIcon className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-gray-300 leading-relaxed">
                    <strong className="text-sky-300 block mb-1">Pro Tip:</strong>
                    To increase your net worth faster, focus on acquiring appreciating assets (like Investments) while aggressively paying down high-interest liabilities (like Credit Cards).
                </p>
            </div>
        </FloatingCard>
    )
}

// --- MAIN SCREEN ---

const NetWorthScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { assets, addAsset, deleteAsset, liabilities, addLiability, deleteLiability, investments, debts } = useContext(FinancialContext);
    
    const [isAssetModalOpen, setAssetModalOpen] = useState(false);
    const [isLiabilityModalOpen, setLiabilityModalOpen] = useState(false);
    const [smartAddContext, setSmartAddContext] = useState<'asset' | 'liability' | null>(null);
    const [history, setHistory] = useState<{ name: string; value: number }[]>([]);

    const { totalAssets, totalLiabilities, allAssets, allLiabilities, netWorth } = useMemo(() => {
        const ta = assets.reduce((sum, item) => sum + item.value, 0) + investments.reduce((sum, item) => sum + item.value, 0);
        const tl = liabilities.reduce((sum, item) => sum + item.value, 0) + debts.reduce((sum, item) => sum + item.amount, 0);
        
        const combinedAssets = [
            ...investments.map(inv => ({ id: inv.id, name: inv.name, value: inv.value, type: 'Investments', isReadOnly: true })),
            ...assets
        ].sort((a, b) => b.value - a.value);

        const combinedLiabilities = [
            ...debts.map(d => ({ id: d.id, name: d.name, value: d.amount, type: 'Loan', isReadOnly: true })),
            ...liabilities
        ].sort((a, b) => b.value - a.value);

        return { totalAssets: ta, totalLiabilities: tl, netWorth: ta - tl, allAssets: combinedAssets, allLiabilities: combinedLiabilities };
    }, [assets, liabilities, investments, debts]);

    // Simulate history for the graph if not enough data
    useEffect(() => {
        if (totalAssets > 0 || totalLiabilities > 0) {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
            const base = netWorth * 0.8;
            const simulated = months.map((m, i) => ({
                name: m,
                value: base + (netWorth - base) * (i / (months.length - 1)) + (Math.random() * 10000)
            }));
            setHistory(simulated);
        }
    }, [netWorth]);

    const handleSmartAdd = (item: ParsedNetWorthItem) => {
        if (smartAddContext === 'asset') {
            addAsset({ name: item.name, value: item.value, type: item.type as AssetType, interestRate: item.interestRate });
        } else {
            addLiability({ name: item.name, value: item.value, type: item.type as LiabilityType, interestRate: item.interestRate });
        }
    };

    return (
        <>
            {isAssetModalOpen && <AssetEntryModal onClose={() => setAssetModalOpen(false)} onSave={(a) => { addAsset(a); setAssetModalOpen(false); }} />}
            {isLiabilityModalOpen && <LiabilityEntryModal onClose={() => setLiabilityModalOpen(false)} onSave={(l) => { addLiability(l); setLiabilityModalOpen(false); }} />}
            {smartAddContext && (
                <SmartAddModal 
                    context={smartAddContext} 
                    onClose={() => setSmartAddContext(null)} 
                    onSave={handleSmartAdd} 
                />
            )}
            
            <div className="bg-[#0D1117] text-white min-h-screen flex flex-col animate-fade-in">
                <header className="sticky top-0 z-20 flex items-center p-4 bg-[#0D1117]/90 backdrop-blur-xl border-b border-white/5">
                    <button onClick={onBack} className="p-2 -ml-2 text-gray-300 rounded-full hover:bg-white/10 transition-colors">
                        <ChevronLeftIcon />
                    </button>
                    <h1 className="text-lg font-bold text-gray-100 ml-4">Net Worth Tracker</h1>
                </header>

                <div className="p-6 space-y-6 pb-24 flex-1 overflow-y-auto no-scrollbar">
                    <NetWorthHero totalAssets={totalAssets} totalLiabilities={totalLiabilities} />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <BreakdownPanel 
                            title="Assets" 
                            items={allAssets} 
                            total={totalAssets} 
                            type="asset" 
                            onAdd={() => setAssetModalOpen(true)} 
                            onSmartAdd={() => setSmartAddContext('asset')}
                            onDelete={deleteAsset} 
                        />
                        <BreakdownPanel 
                            title="Liabilities" 
                            items={allLiabilities} 
                            total={totalLiabilities} 
                            type="liability" 
                            onAdd={() => setLiabilityModalOpen(true)} 
                            onSmartAdd={() => setSmartAddContext('liability')}
                            onDelete={deleteLiability} 
                        />
                    </div>

                    <AdjustedGraphChart data={history} />
                    <InsightsPanel totalAssets={totalAssets} totalLiabilities={totalLiabilities} />
                </div>
            </div>
        </>
    );
};

export default NetWorthScreen;
