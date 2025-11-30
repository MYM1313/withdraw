
import React, { useState, useContext, FC, useEffect } from 'react';
import { FinancialContext } from '../../App';
import { parseTransactionsFromText, ParsedTransaction } from '../../services/geminiService';
import { ChatIcon as SparklesIcon } from '../icons/ChatIcon';
import { XIcon } from '../icons/XIcon';
import { PlusIcon } from '../icons/PlusIcon';
import { InvestmentCategory, TransactionType } from '../../types';

interface AITransactionModalProps {
    isVisible: boolean;
    onClose: () => void;
}

const categoryIcons: { [key: string]: string } = {
    'Food': '🍔', 'Shopping': '🛍️', 'Transport': '🚗', 'Housing': '🏠', 'Utilities': '💡',
    'Health': '❤️', 'Entertainment': '🎬', 'Groceries': '🛒', 'Salary': '💼',
    'Freelance': '🖋️', 'Investment': '📈', 'Savings': '🎯', 'EMI': '🏦', 'Loan Payment': '🏦', 'Insurance Premium': '🛡️',
    'Rent': '🏠', 'Bills': '🧾', 'EMI / Loans': '🏦',
    'Default': '💰', 'Other': '💰'
};

const expenseCategories = [
    'Food', 'Shopping', 'Transport', 'Rent', 'Utilities', 'Groceries', 
    'Health', 'EMI', 'Investment', 'Savings', 'Education', 
    'Insurance', 'Travel', 'Entertainment', 'Other'
];
const incomeCategories = ['Salary', 'Business', 'Freelance', 'Investment Returns', 'Rental Income', 'Other'];

const AITransactionModal: FC<AITransactionModalProps> = ({ isVisible, onClose }) => {
    const { addTransaction, addInvestment } = useContext(FinancialContext);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [parsedTransactions, setParsedTransactions] = useState<ParsedTransaction[]>([]);
    const [step, setStep] = useState<'input' | 'confirm'>('input');

    // Reset state when modal opens/closes
    useEffect(() => {
        if (!isVisible) {
            setInputText('');
            setIsLoading(false);
            setError(null);
            setParsedTransactions([]);
            setStep('input');
        }
    }, [isVisible]);

    const handleAnalyze = async () => {
        if (!inputText.trim()) return;
        setIsLoading(true);
        setError(null);
        try {
            const result = await parseTransactionsFromText(inputText);
            if (result && result.length > 0) {
                setParsedTransactions(result);
                setStep('confirm');
            } else {
                setError("Couldn't identify any transactions. Try 'Spent 500 on Food' or 'Paid 200 for cab'.");
            }
        } catch (e) {
            setError("An error occurred while parsing. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateTransaction = (index: number, field: keyof ParsedTransaction, value: any) => {
        const updated = [...parsedTransactions];
        updated[index] = { ...updated[index], [field]: value };
        setParsedTransactions(updated);
    };

    const handleRemoveTransaction = (index: number) => {
        const updated = parsedTransactions.filter((_, i) => i !== index);
        setParsedTransactions(updated);
        if (updated.length === 0) {
            setStep('input');
        }
    };

    const handleAddManualTransaction = () => {
        setParsedTransactions([
            ...parsedTransactions,
            { merchant: 'New Expense', amount: 0, category: 'Other', type: 'expense' }
        ]);
    };

    const handleConfirmAndAdd = () => {
        parsedTransactions.forEach(parsed => {
            if (!parsed.amount || parsed.amount <= 0) return;

            // 1. Add to Transaction History
            addTransaction({
                merchant: parsed.merchant,
                amount: parsed.amount,
                category: parsed.category,
                date: new Date().toISOString(),
                isRecurring: false,
                transactionType: parsed.type as 'income' | 'expense',
            });

            // 2. Smart Integration: Update Investment Portfolio if applicable
            const investmentKeywords = ['Investment', 'SIP', 'Mutual Fund', 'Stock', 'Equity', 'Gold', 'Crypto', 'ETF'];
            const isInvestment = investmentKeywords.some(k => parsed.category.includes(k)) || parsed.type === 'investment';

            if (isInvestment) {
                let category: InvestmentCategory = 'Other';
                if (parsed.category.includes('Stock')) category = 'Stocks';
                else if (parsed.category.includes('Gold')) category = 'Gold';
                else if (parsed.category.includes('Crypto')) category = 'Crypto';
                else if (parsed.category.includes('Mutual')) category = 'Mutual Funds';
                else if (parsed.category.includes('ETF')) category = 'ETFs';

                addInvestment({
                    name: parsed.merchant || 'Smart Add Investment',
                    value: parsed.amount,
                    category: category,
                    change: 0,
                    changeType: 'increase',
                });
            }
        });
        onClose();
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-end justify-center z-[100]" onClick={onClose}>
            <div 
                className="w-full bg-gradient-to-b from-[#13131a] to-[#000000] border-t border-purple-500/30 rounded-t-[32px] flex flex-col max-h-[90vh] animate-slide-up shadow-2xl shadow-purple-900/20" 
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 pb-4 flex-shrink-0 relative">
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-800 rounded-full"></div>
                    
                    <div className="flex items-center space-x-4 mt-2">
                        <div className="p-3 bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-2xl border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
                            <SparklesIcon className="h-7 w-7 text-purple-300 animate-pulse"/>
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-white to-purple-200 tracking-tight font-montserrat">SMART ADD</h2>
                            <p className="text-xs text-purple-300/80 font-medium tracking-wide uppercase">AI-Powered • Multi-Entry</p>
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto no-scrollbar px-6 space-y-5 pb-6">
                    {step === 'input' && (
                        <div className="space-y-4 animate-fade-in">
                            <p className="text-gray-400 text-sm leading-relaxed">
                                Describe your spending or income naturally. You can enter multiple items at once.
                            </p>
                            <div className="relative group">
                                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
                                <textarea 
                                    value={inputText}
                                    onChange={e => setInputText(e.target.value)}
                                    placeholder="Try: &#10;'Spent 500 on Zomato and 200 on Uber'&#10;'Paid 15k Rent, 2k Electricity'&#10;'Received 50k Salary'"
                                    className="relative w-full h-40 bg-[#0A0A0C] border border-white/10 rounded-xl p-4 text-gray-100 text-lg placeholder:text-gray-600 focus:ring-0 focus:border-purple-500/50 transition-all resize-none leading-relaxed"
                                    autoFocus
                                />
                            </div>
                            
                            {error && (
                                <div className="bg-red-900/20 border border-red-500/30 p-3 rounded-xl text-red-300 text-sm text-center animate-shake">
                                    {error}
                                </div>
                            )}
                            
                            {/* Quick Chips */}
                            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                                {['Lunch 300', 'Cab 150', 'Groceries 1k', 'Salary 50k'].map(chip => (
                                    <button key={chip} onClick={() => setInputText(prev => prev ? `${prev}, ${chip}` : chip)} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-400 whitespace-nowrap transition-colors border border-white/5">
                                        + {chip}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 'confirm' && (
                        <div className="space-y-4 animate-slide-up-fade-in">
                             <div className="flex justify-between items-center">
                                <h3 className="font-bold text-gray-200 text-lg">Review & Edit</h3>
                                <span className="text-xs bg-purple-900/30 text-purple-300 px-2 py-1 rounded-lg border border-purple-500/20">{parsedTransactions.length} Items</span>
                             </div>
                             
                             <div className="space-y-3">
                                 {parsedTransactions.map((t, index) => (
                                    <div key={index} className="relative bg-[#18181b] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 group hover:border-purple-500/30 transition-all">
                                        {/* Row 1: Merchant & Amount */}
                                        <div className="flex items-center gap-3">
                                            <div className="text-2xl p-2 bg-black/30 rounded-xl">
                                                {categoryIcons[t.category] || categoryIcons['Default']}
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-[10px] text-gray-500 uppercase font-bold">Merchant / Title</label>
                                                <input 
                                                    type="text" 
                                                    value={t.merchant} 
                                                    onChange={(e) => handleUpdateTransaction(index, 'merchant', e.target.value)}
                                                    className="w-full bg-transparent border-none p-0 text-white font-bold focus:ring-0 placeholder:text-gray-600"
                                                    placeholder="Name"
                                                />
                                            </div>
                                            <div className="text-right w-24">
                                                <label className="text-[10px] text-gray-500 uppercase font-bold">Amount</label>
                                                <input 
                                                    type="number" 
                                                    value={t.amount || ''} 
                                                    onChange={(e) => handleUpdateTransaction(index, 'amount', parseFloat(e.target.value))}
                                                    className={`w-full bg-transparent border-none p-0 text-right font-bold focus:ring-0 text-lg ${t.type === 'income' ? 'text-emerald-400' : 'text-white'}`}
                                                    placeholder="0"
                                                />
                                            </div>
                                        </div>

                                        {/* Row 2: Category & Type */}
                                        <div className="flex gap-2 pt-2 border-t border-white/5">
                                            <div className="flex-1">
                                                <select 
                                                    value={t.category} 
                                                    onChange={(e) => handleUpdateTransaction(index, 'category', e.target.value)}
                                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-1.5 text-xs text-gray-300 focus:outline-none"
                                                >
                                                    {(t.type === 'income' ? incomeCategories : expenseCategories).map(cat => (
                                                        <option key={cat} value={cat}>{cat}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="flex bg-black/20 rounded-lg p-0.5 border border-white/10">
                                                <button onClick={() => handleUpdateTransaction(index, 'type', 'expense')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${t.type === 'expense' ? 'bg-red-500/20 text-red-400' : 'text-gray-500'}`}>EXP</button>
                                                <button onClick={() => handleUpdateTransaction(index, 'type', 'income')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${t.type === 'income' ? 'bg-green-500/20 text-green-400' : 'text-gray-500'}`}>INC</button>
                                                <button onClick={() => handleUpdateTransaction(index, 'type', 'investment')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${t.type === 'investment' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-500'}`}>INV</button>
                                            </div>
                                        </div>

                                        <button onClick={() => handleRemoveTransaction(index)} className="absolute -top-2 -right-2 p-1.5 bg-[#2a2a2e] rounded-full text-gray-400 border border-white/10 hover:text-red-400 hover:border-red-500/50 transition-all shadow-lg">
                                            <XIcon className="w-3 h-3" />
                                        </button>
                                    </div>
                                 ))}
                             </div>

                             <button onClick={handleAddManualTransaction} className="w-full py-3 border border-dashed border-gray-700 text-gray-400 rounded-xl text-sm font-semibold hover:bg-white/5 hover:border-gray-500 hover:text-gray-200 transition-all flex items-center justify-center gap-2">
                                <PlusIcon className="w-4 h-4" /> Add Another Item
                             </button>
                        </div>
                    )}
                </div>
                
                {/* Footer Actions */}
                <div className="p-6 pt-2 flex-shrink-0 bg-gradient-to-t from-[#000000] to-transparent">
                    {step === 'input' && (
                        <button 
                            onClick={handleAnalyze} 
                            disabled={isLoading || !inputText.trim()} 
                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-purple-500/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center space-x-2 group"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Processing...</span>
                                </>
                            ) : (
                                <>
                                    <SparklesIcon className="w-5 h-5 text-purple-200 group-hover:text-white transition-colors"/>
                                    <span>Analyze & Preview</span>
                                </>
                            )}
                        </button>
                    )}
                    {step === 'confirm' && (
                        <div className="flex gap-3">
                            <button onClick={() => setStep('input')} className="flex-1 py-4 bg-white/5 border border-white/10 text-gray-300 font-bold rounded-2xl hover:bg-white/10 hover:text-white transition-colors">
                                Back
                            </button>
                            <button onClick={handleConfirmAndAdd} className="flex-[2] py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all">
                                Confirm All ({parsedTransactions.length})
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AITransactionModal;
