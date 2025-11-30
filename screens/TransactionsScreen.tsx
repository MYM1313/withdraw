
import React, { useState, useMemo, useContext, FC, useEffect } from 'react';
import { Transaction, TransactionType } from '../types';
import { FinancialContext } from '../App';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { SearchIcon } from '../components/icons/SearchIcon';
import { XIcon } from '../components/icons/XIcon';
import { PlusIcon } from '../components/icons/PlusIcon';
import { ChatIcon as SparklesIcon } from '../components/icons/ChatIcon';
import { ClockIcon } from '../components/icons/ClockIcon';
import { EditIcon } from '../components/icons/EditIcon';
import GlassmorphicPanel from '../components/shared/Card';
import AddTransactionModal from '../components/modals/AddTransactionModal';
import AITransactionModal from '../components/modals/AITransactionModal';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// --- ICONS (Local) ---
const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const FilterIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>;
const TrashIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const CopyIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;

const categoryIcons: { [key: string]: string } = {
    'Food': '🍔', 'Shopping': '🛍️', 'Transport': '🚗', 'Housing': '🏠', 'Utilities': '💡',
    'Health': '❤️', 'Entertainment': '🎬', 'Groceries': '🛒', 'Salary': '💼',
    'Freelance': '🖋️', 'Investment': '📈', 'Savings': '🎯', 'EMI': '🏦', 'Loan Payment': '🏦', 'Insurance Premium': '🛡️',
    'Default': '💰'
};

// --- SUB-COMPONENTS ---

const TransactionCard: React.FC<{ transaction: Transaction; onClick: () => void; }> = ({ transaction, onClick }) => {
    const isIncome = transaction.type === 'income';
    const isRecurring = transaction.isRecurring;
    
    const dateObj = new Date(transaction.date);
    const dateStr = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const timeStr = dateObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    return (
        <div 
            onClick={onClick} 
            className="group relative overflow-hidden bg-[#1C1C1E]/60 backdrop-blur-md border border-white/5 rounded-2xl p-4 flex items-center space-x-4 cursor-pointer transition-all duration-300 hover:bg-[#1C1C1E]/80 hover:border-white/10 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99]"
        >
            <div className={`
                w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner
                ${isIncome ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}
            `}>
                {categoryIcons[transaction.category] || categoryIcons['Default']}
            </div>
            
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-100 truncate text-base">{transaction.merchant}</h3>
                    {isRecurring && (
                        <div className="flex items-center text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/20">
                            <ClockIcon className="w-3 h-3 mr-0.5" />
                            <span>{transaction.recurringFrequency || 'Recurring'}</span>
                        </div>
                    )}
                </div>
                <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
                    <span>{transaction.category}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                    <span>{dateStr} • {timeStr}</span>
                </p>
            </div>
            
            <div className="text-right">
                <p className={`font-bold text-lg ${isIncome ? 'text-green-400' : 'text-gray-100'}`}>
                    {isIncome ? '+' : '-'}₹{transaction.amount.toLocaleString('en-IN')}
                </p>
                {transaction.notes && (
                    <p className="text-[10px] text-gray-500 max-w-[100px] truncate ml-auto">{transaction.notes}</p>
                )}
            </div>
        </div>
    );
};

const TransactionDetailModal: React.FC<{ 
    transaction: Transaction | null; 
    onClose: () => void; 
    onEdit: (t: Transaction) => void; 
    onDelete: (id: string) => void;
    onDuplicate: (t: Transaction) => void;
}> = ({ transaction, onClose, onEdit, onDelete, onDuplicate }) => {
    if (!transaction) return null;

    const handleDelete = () => {
        if (window.confirm("Are you sure you want to delete this transaction?")) {
            onDelete(transaction.id);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-fade-in" onClick={onClose}>
            <GlassmorphicPanel className="w-full max-w-md relative !p-0 !bg-[#181C23] border-white/20 !rounded-3xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b border-white/10 bg-gradient-to-r from-white/5 to-transparent">
                    <h2 className="text-xl font-bold text-gray-100 font-montserrat">Details</h2>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors"><XIcon className="w-6 h-6" /></button>
                </div>
                
                <div className="p-8 flex flex-col items-center">
                    <div className="w-20 h-20 bg-black/40 rounded-full flex items-center justify-center text-5xl mb-4 border border-white/10 shadow-xl">
                        {categoryIcons[transaction.category] || categoryIcons['Default']}
                    </div>
                    <h3 className="text-2xl font-bold text-white text-center">{transaction.merchant}</h3>
                    <p className={`text-3xl font-black mt-2 ${transaction.type === 'income' ? 'text-green-400' : 'text-white'}`}>
                        {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString('en-IN')}
                    </p>
                    <div className="flex gap-2 mt-4">
                        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium text-gray-300 border border-white/5">{transaction.category}</span>
                        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium text-gray-300 border border-white/5 capitalize">{transaction.paymentMode}</span>
                    </div>
                </div>

                <div className="p-6 pt-0 space-y-4">
                    <div className="bg-black/20 rounded-xl p-4 space-y-3 border border-white/5">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Date & Time</span>
                            <span className="text-gray-200">{new Date(transaction.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Status</span>
                            <span className="text-green-400 font-medium flex items-center gap-1">Completed <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div></span>
                        </div>
                        {transaction.isRecurring && (
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Recurring</span>
                                <span className="text-blue-300 font-medium">{transaction.recurringFrequency}</span>
                            </div>
                        )}
                        {transaction.notes && (
                            <div className="pt-2 mt-2 border-t border-white/5">
                                <p className="text-xs text-gray-500 mb-1">Notes</p>
                                <p className="text-sm text-gray-300 italic">"{transaction.notes}"</p>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-2">
                        <button onClick={() => { onEdit(transaction); onClose(); }} className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                            <EditIcon className="w-5 h-5 text-sky-400 mb-1" />
                            <span className="text-xs text-gray-300 font-medium">Edit</span>
                        </button>
                        <button onClick={() => { onDuplicate(transaction); onClose(); }} className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                            <CopyIcon className="w-5 h-5 text-amber-400 mb-1" />
                            <span className="text-xs text-gray-300 font-medium">Duplicate</span>
                        </button>
                        <button onClick={handleDelete} className="flex flex-col items-center justify-center p-3 bg-white/5 rounded-xl hover:bg-red-500/20 transition-colors border border-white/5 group">
                            <TrashIcon className="w-5 h-5 text-red-400 group-hover:text-red-300 mb-1" />
                            <span className="text-xs text-gray-300 font-medium group-hover:text-red-200">Delete</span>
                        </button>
                    </div>
                </div>
            </GlassmorphicPanel>
        </div>
    );
};

const AnalyticsPanel: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
    const { totalIncome, totalExpense, categoryData, monthlyData } = useMemo(() => {
        let income = 0;
        let expense = 0;
        const catMap: Record<string, number> = {};
        const monthMap: Record<string, { income: number, expense: number }> = {};

        transactions.forEach(t => {
            const date = new Date(t.date);
            const monthKey = date.toLocaleString('default', { month: 'short' });
            
            if (!monthMap[monthKey]) monthMap[monthKey] = { income: 0, expense: 0 };

            if (t.type === 'income') {
                income += t.amount;
                monthMap[monthKey].income += t.amount;
            } else {
                expense += t.amount;
                monthMap[monthKey].expense += t.amount;
                catMap[t.category] = (catMap[t.category] || 0) + t.amount;
            }
        });

        const pieData = Object.keys(catMap).map(k => ({ name: k, value: catMap[k] })).sort((a,b) => b.value - a.value).slice(0, 6);
        const barData = Object.keys(monthMap).map(k => ({ name: k, Income: monthMap[k].income, Expense: monthMap[k].expense }));

        return { totalIncome: income, totalExpense: expense, categoryData: pieData, monthlyData: barData };
    }, [transactions]);

    const COLORS = ['#38bdf8', '#a855f7', '#f472b6', '#fbbf24', '#34d399', '#94a3b8'];

    return (
        <div className="space-y-6 pb-20 animate-fade-in">
            <div className="grid grid-cols-2 gap-4">
                <GlassmorphicPanel className="!p-4 bg-gradient-to-br from-green-900/20 to-transparent border-green-500/20">
                    <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Total Income</p>
                    <p className="text-2xl font-bold text-green-400 mt-1">₹{totalIncome.toLocaleString('en-IN')}</p>
                </GlassmorphicPanel>
                <GlassmorphicPanel className="!p-4 bg-gradient-to-br from-red-900/20 to-transparent border-red-500/20">
                    <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Total Expense</p>
                    <p className="text-2xl font-bold text-red-400 mt-1">₹{totalExpense.toLocaleString('en-IN')}</p>
                </GlassmorphicPanel>
            </div>

            <GlassmorphicPanel className="!p-5">
                <h3 className="text-lg font-bold text-gray-200 mb-4">Spending by Category</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                                {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#1C1C1E', borderRadius: '12px', border: '1px solid #333' }} formatter={(val: number) => `₹${val.toLocaleString()}`} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                    {categoryData.map((entry, index) => (
                        <div key={index} className="flex items-center text-xs text-gray-400">
                            <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                            <span className="flex-1 truncate">{entry.name}</span>
                            <span className="font-bold text-gray-200">{Math.round((entry.value / totalExpense) * 100)}%</span>
                        </div>
                    ))}
                </div>
            </GlassmorphicPanel>

            <GlassmorphicPanel className="!p-5">
                <h3 className="text-lg font-bold text-gray-200 mb-4">Income vs Expense</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData}>
                            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                            <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1C1C1E', borderRadius: '12px', border: '1px solid #333' }} />
                            <Bar dataKey="Income" fill="#4ade80" radius={[4,4,0,0]} barSize={20} />
                            <Bar dataKey="Expense" fill="#f87171" radius={[4,4,0,0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </GlassmorphicPanel>
        </div>
    );
};

// --- MAIN SCREEN ---

const TransactionsScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { transactions, removeTransaction, addTransaction } = useContext(FinancialContext);
    const [viewMode, setViewMode] = useState<'List' | 'Analytics'>('List');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState<'All' | 'Income' | 'Expense' | 'Recurring' | 'Investment'>('All');
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isAIModalOpen, setIsAIModalOpen] = useState(false);
    const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);

    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const matchesSearch = 
                t.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.category.toLowerCase().includes(searchTerm.toLowerCase());
            
            if (!matchesSearch) return false;

            if (activeFilter === 'All') return true;
            if (activeFilter === 'Income') return t.type === 'income';
            if (activeFilter === 'Expense') return t.type === 'expense';
            if (activeFilter === 'Investment') return t.type === 'investment' || t.type === 'savings';
            if (activeFilter === 'Recurring') return t.isRecurring;
            
            return true;
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions, searchTerm, activeFilter]);

    const filters = ['All', 'Income', 'Expense', 'Investment', 'Recurring'];

    const handleEdit = (t: Transaction) => {
        setTransactionToEdit(t);
        setIsAddModalOpen(true);
    };

    const handleDuplicate = (t: Transaction) => {
        addTransaction({
            ...t,
            date: new Date().toISOString(),
            merchant: `${t.merchant} (Copy)`,
            transactionType: t.type === 'income' ? 'income' : 'expense'
        });
    };

    const handleCloseAddModal = () => {
        setIsAddModalOpen(false);
        setTransactionToEdit(null);
    };

    return (
        <>
            <div className="h-full flex flex-col bg-[#0D1117] text-gray-200 animate-slide-in-right-fade">
                {/* Header */}
                <header className="sticky top-0 z-20 p-4 pb-2 bg-[#0D1117]/90 backdrop-blur-xl border-b border-white/5">
                    <div className="flex items-center justify-between mb-4">
                        <button onClick={onBack} className="p-2.5 -ml-2 text-gray-300 rounded-full hover:bg-white/10 transition-colors">
                            <ChevronLeftIcon />
                        </button>
                        
                        {/* View Switcher */}
                        <div className="flex bg-black/40 p-1 rounded-full border border-white/5">
                            <button onClick={() => setViewMode('List')} className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all ${viewMode === 'List' ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-white'}`}>List</button>
                            <button onClick={() => setViewMode('Analytics')} className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all ${viewMode === 'Analytics' ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-white'}`}>Analytics</button>
                        </div>

                        <div className="w-8"></div>
                    </div>

                    {viewMode === 'List' && (
                        <>
                            <div className="flex gap-3 mb-4">
                                <button 
                                    onClick={() => setIsAIModalOpen(true)}
                                    className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-2 text-sm"
                                >
                                    <SparklesIcon className="w-4 h-4 text-purple-200" />
                                    <span>AI Add</span>
                                </button>
                                <button 
                                    onClick={() => { setTransactionToEdit(null); setIsAddModalOpen(true); }}
                                    className="flex-1 py-3 bg-white/10 border border-white/10 text-white font-bold rounded-xl hover:bg-white/20 active:scale-95 transition-all flex items-center justify-center space-x-2 text-sm"
                                >
                                    <PlusIcon className="w-4 h-4" />
                                    <span>Add Manual</span>
                                </button>
                            </div>

                            {/* Search & Filter Row */}
                            <div className="space-y-3">
                                <div className="relative">
                                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input 
                                        type="text" 
                                        placeholder="Search by name or category..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full bg-[#181C23] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all placeholder:text-gray-600"
                                    />
                                </div>
                                
                                <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-1">
                                    {filters.map(f => (
                                        <button 
                                            key={f} 
                                            onClick={() => setActiveFilter(f as any)} 
                                            className={`px-4 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition-colors border ${activeFilter === f ? 'bg-sky-600 text-white border-sky-500' : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'}`}
                                        >
                                            {f}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto no-scrollbar p-4">
                    {viewMode === 'List' ? (
                        <div className="space-y-3 pb-20">
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map((t, index) => (
                                    <div key={t.id} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                                        <TransactionCard 
                                            transaction={t} 
                                            onClick={() => setSelectedTransaction(t)} 
                                        />
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                        <SearchIcon className="w-8 h-8 opacity-50" />
                                    </div>
                                    <p className="text-sm">No transactions found.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <AnalyticsPanel transactions={transactions} />
                    )}
                </main>
            </div>

            <AddTransactionModal 
                isVisible={isAddModalOpen} 
                onClose={handleCloseAddModal} 
                onNavigate={() => {}} 
                transactionToEdit={transactionToEdit}
            />
            <AITransactionModal isVisible={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} />
            <TransactionDetailModal 
                transaction={selectedTransaction} 
                onClose={() => setSelectedTransaction(null)} 
                onDelete={removeTransaction}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
            />
        </>
    );
};

export default TransactionsScreen;
