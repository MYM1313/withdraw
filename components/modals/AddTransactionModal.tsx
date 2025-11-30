
import React, { useState, useContext, useMemo, useEffect } from 'react';
import { FinancialContext } from '../../App';
import { RecurringFrequency, Transaction } from '../../types';

interface AddTransactionModalProps {
    isVisible: boolean;
    onClose: () => void;
    onNavigate: (view: string, params?: any) => void;
    transactionToEdit?: Transaction | null;
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isVisible, onClose, onNavigate, transactionToEdit }) => {
    const { addTransaction, updateTransaction, savingsGoals, addFundsToGoal, investmentGoals, addInvestment } = useContext(FinancialContext);

    const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
    const [merchant, setMerchant] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [isRecurring, setIsRecurring] = useState(false);
    const [frequency, setFrequency] = useState<RecurringFrequency>('Monthly');
    const [notes, setNotes] = useState('');
    const [microCopy, setMicroCopy] = useState('');
    
    // Goal-specific states
    const [selectedGoalId, setSelectedGoalId] = useState('');

    const orderedSavingsGoals = useMemo(() => {
        return [...savingsGoals].sort((a, b) => {
            if (a.isEmergency) return -1;
            if (b.isEmergency) return 1;
            return 0;
        });
    }, [savingsGoals]);

    useEffect(() => {
        if (orderedSavingsGoals.length > 0) {
            setSelectedGoalId(orderedSavingsGoals[0].id);
        }
    }, [orderedSavingsGoals]);
    
    useEffect(() => {
      if (isVisible) {
          if (transactionToEdit) {
              setActiveTab(transactionToEdit.type === 'income' ? 'income' : 'expense');
              setMerchant(transactionToEdit.merchant);
              setAmount(transactionToEdit.amount.toString());
              setCategory(transactionToEdit.category);
              setDate(transactionToEdit.date.split('T')[0]);
              setIsRecurring(transactionToEdit.isRecurring);
              setFrequency(transactionToEdit.recurringFrequency || 'Monthly');
              setNotes(transactionToEdit.notes || '');
          } else {
              // Reset form when adding new
              setActiveTab('expense');
              setMerchant('');
              setAmount('');
              setCategory('');
              setDate(new Date().toISOString().split('T')[0]);
              setIsRecurring(false);
              setFrequency('Monthly');
              setNotes('');
              setMicroCopy('');
              if (orderedSavingsGoals.length > 0) setSelectedGoalId(orderedSavingsGoals[0].id);
              if (investmentGoals.length > 0) setSelectedGoalId(investmentGoals[0].id);
          }
      }
    }, [isVisible, transactionToEdit, orderedSavingsGoals, investmentGoals]);

    const handleCategorySelect = (selectedCategory: string) => {
        setCategory(selectedCategory);
        switch (selectedCategory) {
            case 'Investment':
            case 'SIP':
                setMicroCopy("Investing is paying your future self first. Great choice.");
                break;
            case 'Savings':
                setMicroCopy("Smart savings today leads to freedom tomorrow.");
                break;
            case 'EMI':
            case 'Loans':
                setMicroCopy("Organize debt — it makes your finances breathe easier.");
                break;
            default:
                setMicroCopy('');
        }
    };
    
    const handleSubmit = () => {
        if (!amount || parseFloat(amount) <= 0 || (activeTab === 'expense' && !category)) return;

        const finalMerchant = merchant || category; // Default name to category if empty

        if (transactionToEdit) {
            updateTransaction(transactionToEdit.id, {
                merchant: finalMerchant,
                amount: parseFloat(amount),
                category: category,
                date: date,
                isRecurring,
                recurringFrequency: isRecurring ? frequency : undefined,
                notes,
                type: activeTab === 'expense' ? 'expense' : 'income'
            });
        } else {
            if (activeTab === 'expense') {
                if (category === 'Savings') {
                    const goal = savingsGoals.find(g => g.id === selectedGoalId);
                    if (goal) addFundsToGoal(goal.id, goal.name, parseFloat(amount), notes);
                } else if (category === 'Investment') {
                    const goal = investmentGoals.find(g => g.id === selectedGoalId);
                    addInvestment({
                        name: finalMerchant,
                        value: parseFloat(amount),
                        category: 'Mutual Funds', // Default category fallback
                        change: 0,
                        changeType: 'increase',
                        goalId: goal?.id,
                    });
                } else {
                     addTransaction({
                        merchant: finalMerchant,
                        amount: parseFloat(amount),
                        category: category,
                        date,
                        isRecurring,
                        recurringFrequency: isRecurring ? frequency : undefined,
                        notes,
                        transactionType: 'expense'
                    });
                }
            } else { // Income
                 addTransaction({
                    merchant: finalMerchant,
                    amount: parseFloat(amount),
                    category: category || 'Salary',
                    date,
                    isRecurring,
                    recurringFrequency: isRecurring ? frequency : undefined,
                    notes,
                    transactionType: 'income'
                });
            }
        }
        
        onClose();
    };
    
    if(!isVisible) return null;

    const expenseCategories = [
        'Food', 'Shopping', 'Transport', 'Rent', 'Utilities', 'Grocery', 
        'Health', 'EMI', 'Loans', 'Investment', 'Savings', 'Education', 
        'Insurance', 'Travel', 'Entertainment', 'Gifts', 'Personal Care', 
        'Subscriptions', 'Other'
    ];
    const incomeCategories = ['Salary', 'Business', 'Freelance', 'Investment Returns', 'Rental Income', 'Gifts', 'Other'];
    const categoriesToShow = activeTab === 'expense' ? expenseCategories : incomeCategories;

    // Disable complex logic when editing to keep it simple
    const isComplexCategory = !transactionToEdit && ['Savings', 'Investment'].includes(category);
    
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end justify-center z-[60]" onClick={onClose}>
            <div 
                className="w-full bg-gradient-to-t from-[#0F0F1F] to-[#1e1e1e] border-t-2 border-sky-500/50 rounded-t-3xl flex flex-col max-h-[90vh] animate-slide-up shadow-2xl shadow-sky-900/20" 
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 pb-4 flex-shrink-0">
                    <div className="flex justify-center mb-4"><div className="w-16 h-1.5 bg-gray-700 rounded-full"></div></div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-100">{transactionToEdit ? 'Edit Transaction' : 'New Transaction'}</h2>
                    </div>
                    <div className="flex bg-gray-900/50 p-1 rounded-full border border-white/5">
                        <button onClick={() => { setActiveTab('expense'); if(!transactionToEdit) setCategory(''); }} className={`flex-1 py-2.5 rounded-full text-center font-bold text-sm transition-all ${activeTab === 'expense' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-gray-400 hover:text-white'}`}>Expense</button>
                        <button onClick={() => { setActiveTab('income'); if(!transactionToEdit) setCategory(''); }} className={`flex-1 py-2.5 rounded-full text-center font-bold text-sm transition-all ${activeTab === 'income' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-400 hover:text-white'}`}>Income</button>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto no-scrollbar px-6 space-y-5 pb-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                            <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="0" className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pl-7 text-xl font-bold text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder:text-gray-600" />
                        </div>
                        <input value={date} onChange={e => setDate(e.target.value)} type="date" className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all" />
                    </div>
                    
                    <input value={merchant} onChange={e => setMerchant(e.target.value)} type="text" placeholder={activeTab === 'expense' ? "Paid to (Optional)" : "Source (Optional)"} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder:text-gray-600" />
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Category</label>
                        <div className="relative">
                            <select 
                                value={category} 
                                onChange={(e) => handleCategorySelect(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent appearance-none transition-all font-medium"
                            >
                                <option value="" disabled>Select Category</option>
                                {categoriesToShow.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                        {microCopy && <p className="text-xs text-sky-300 mt-2 ml-1 animate-fade-in">{microCopy}</p>}
                    </div>

                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-200 font-medium flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                Recurring Payment
                            </span>
                            <button 
                                onClick={() => setIsRecurring(!isRecurring)} 
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${isRecurring ? 'bg-sky-500' : 'bg-gray-700'}`}
                            >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${isRecurring ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        
                        {isRecurring && (
                            <div className="animate-slide-up-fade-in mt-4 pt-4 border-t border-white/10">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Frequency</label>
                                <div className="flex gap-2">
                                    {['Weekly', 'Monthly', 'Quarterly'].map((freq) => (
                                        <button
                                            key={freq}
                                            onClick={() => setFrequency(freq as RecurringFrequency)}
                                            className={`flex-1 py-2 px-3 rounded-xl text-sm font-semibold transition-all ${frequency === freq ? 'bg-sky-500 text-white shadow-lg' : 'bg-black/30 text-gray-400 hover:bg-white/10'}`}
                                        >
                                            {freq}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <textarea 
                        value={notes} 
                        onChange={e => setNotes(e.target.value)} 
                        placeholder="Add notes..." 
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-gray-200 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder:text-gray-600 resize-none h-24"
                    />

                    {/* Dynamic Logic for Goals/Investments - Only show on Add New, not Edit */}
                    {activeTab === 'expense' && isComplexCategory && (
                        <div className="space-y-4 bg-blue-900/10 p-4 rounded-2xl border border-blue-500/20 animate-slide-up-fade-in">
                            <h3 className="font-bold text-blue-300 text-sm">Allocate to Goal</h3>
                            {(category === 'Savings' && savingsGoals.length === 0) || (category === 'Investment' && investmentGoals.length === 0) ? (
                                <div className="text-center p-4 bg-black/20 rounded-xl">
                                    <p className="text-gray-400 text-sm">No active goals found. This will be tracked as a general {category.toLowerCase()}.</p>
                                </div>
                            ) : (
                                <div className="relative">
                                    <select 
                                        value={selectedGoalId} 
                                        onChange={e => setSelectedGoalId(e.target.value)}
                                        className="w-full bg-black/40 border border-blue-500/30 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500 appearance-none"
                                    >
                                        {category === 'Savings' 
                                            ? savingsGoals.map(g => <option key={g.id} value={g.id}>{g.name} {g.isEmergency ? '(Emergency)' : ''}</option>)
                                            : investmentGoals.map(g => <option key={g.id} value={g.id}>{g.name}</option>)
                                        }
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-blue-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 pt-2 flex-shrink-0">
                    <button 
                        onClick={handleSubmit} 
                        className="w-full py-4 bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-sky-500/20 hover:scale-[1.02] active:scale-95 transition-transform transform text-lg flex items-center justify-center gap-2"
                    >
                        <span>{transactionToEdit ? 'Update Transaction' : 'Save Transaction'}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddTransactionModal;
