
import React, { useState, FC, useMemo, useEffect } from 'react';
import OnboardingQuestion from '../components/onboarding/OnboardingQuestion';
import OnboardingNavigation from '../components/onboarding/OnboardingNavigation';
import PremiumInput from '../components/onboarding/PremiumInput';
import PremiumSelect from '../components/onboarding/PremiumSelect';
import PremiumToggle from '../components/onboarding/PremiumToggle';
import PremiumSlider from '../components/onboarding/PremiumSlider';
import ProgressRing from '../components/onboarding/ProgressRing';
import { User, OnboardingData, InvestmentCategory, DebtType, InsuranceType } from '../types';
import { AppLogoIcon } from '../components/icons/AppLogoIcon';
import { GrowwIcon } from '../components/icons/GrowwIcon';
import { UserWithGraphIcon } from '../components/icons/UserWithGraphIcon';

export interface OnboardingResult {
    user: User;
    data: OnboardingData;
}

interface SimpleOnboardingScreenProps {
    onComplete: (result: OnboardingResult) => void;
}

// --- LOCAL REUSABLE COMPONENTS ---

const MultiSelect: FC<{ options: string[], selected: string[], onSelect: (val: string) => void, columns?: number }> = ({ options, selected, onSelect, columns = 2 }) => {
    const columnClass = columns === 3 ? 'grid-cols-3' : 'grid-cols-2';
    return (
        <div className={`grid gap-2 ${columnClass}`}>
            {options.map(opt => (
                <button type="button" key={opt} onClick={() => onSelect(opt)} className={`p-3 text-sm rounded-xl font-semibold transition-all duration-300 ${selected.includes(opt) ? 'bg-slate-800/80 border border-slate-500 text-white shadow-[0_0_15px_rgba(100,116,139,0.4)]' : 'bg-black/40 border border-white/5 text-gray-400 hover:bg-white/10'}`}>{opt}</button>
            ))}
        </div>
    );
};

const SavingsSummaryCard: FC<{ amount: number, returnRate: number | 'DontKnow' | null }> = ({ amount, returnRate }) => (
    <div className="bg-black/40 p-4 rounded-xl border border-white/10 mt-4 animate-fade-in">
        <h3 className="text-center font-semibold text-gray-300 mb-2">Your Savings Snapshot</h3>
        <div className="flex justify-around text-center">
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Total Amount</p>
                <p className="text-xl font-bold text-sky-400">₹{amount.toLocaleString('en-IN')}</p>
            </div>
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Avg. Return</p>
                <p className="text-xl font-bold text-emerald-400">{returnRate === 'DontKnow' || returnRate === null ? 'N/A' : `${returnRate}%`}</p>
            </div>
        </div>
    </div>
);

const DebtItemForm: FC<{ debt: OnboardingData['debts'][0], onUpdate: (updates: Partial<OnboardingData['debts'][0]>) => void }> = ({ debt, onUpdate }) => {
    const [calcMode, setCalcMode] = useState<'manual' | 'auto'>('manual');
    const [tenure, setTenure] = useState<string>('');
    const [frequency, setFrequency] = useState<'Monthly' | 'Quarterly' | 'Yearly'>('Monthly');
    
    // Auto Calculate EMI effect
    useEffect(() => {
        if (calcMode === 'auto' && debt.outstandingAmount > 0 && debt.interestRate > 0 && tenure) {
            const P = debt.outstandingAmount;
            const periodsPerYear = frequency === 'Monthly' ? 12 : frequency === 'Quarterly' ? 4 : 1;
            const r = debt.interestRate / 100 / periodsPerYear;
            const n = parseFloat(tenure) * periodsPerYear;
            
            if (r > 0 && n > 0) {
                const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
                onUpdate({ emi: parseFloat(emi.toFixed(0)), tenure: n }); // tenure usually stored in months or periods, keeping consistent
            }
        }
    }, [calcMode, debt.outstandingAmount, debt.interestRate, tenure, frequency, onUpdate]);

    return (
        <div className="space-y-4 bg-white/5 p-5 rounded-2xl border border-white/10 animate-fade-in mt-4">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Debt Details</h3>
            </div>
            
            <PremiumSelect label="Type of Debt" value={debt.type || ''} onChange={e => onUpdate({ type: e.target.value as DebtType })}>
                <option value="">Select Type...</option>
                <option>Credit Card</option><option>Personal Loan</option><option>Home Loan</option><option>Car Loan</option><option>Education Loan</option><option>Other</option>
            </PremiumSelect>
            
            <div className="grid grid-cols-2 gap-4">
                <PremiumInput label="Outstanding (₹)" type="number" value={debt.outstandingAmount || ''} onChange={e => onUpdate({ outstandingAmount: parseFloat(e.target.value) || 0 })} />
                <PremiumInput label="Interest Rate (%)" type="number" value={debt.interestRate || ''} onChange={e => onUpdate({ interestRate: parseFloat(e.target.value) || 0 })} />
            </div>

            <div className="pt-2">
                <div className="flex gap-2 bg-black/40 p-1 rounded-xl mb-3 border border-white/5">
                    <button type="button" onClick={() => setCalcMode('manual')} className={`flex-1 p-2.5 rounded-lg text-xs font-bold transition-all ${calcMode === 'manual' ? 'bg-slate-700 text-white shadow-md' : 'text-gray-500 hover:text-gray-300'}`}>I know EMI</button>
                    <button type="button" onClick={() => setCalcMode('auto')} className={`flex-1 p-2.5 rounded-lg text-xs font-bold transition-all ${calcMode === 'auto' ? 'bg-slate-700 text-white shadow-md' : 'text-gray-500 hover:text-gray-300'}`}>Calculate from Tenure</button>
                </div>

                {calcMode === 'auto' ? (
                    <div className="space-y-3 animate-fade-in">
                        <div className="grid grid-cols-2 gap-4">
                            <PremiumInput label="Years" type="number" value={tenure} onChange={e => setTenure(e.target.value)} placeholder="e.g. 5" />
                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-400 mb-1">Frequency</label>
                                <select value={frequency} onChange={(e) => setFrequency(e.target.value as any)} className="w-full bg-black/50 border border-gray-700 rounded-xl p-3 text-base text-gray-200 focus:ring-2 focus:ring-sky-500 transition outline-none">
                                    <option>Monthly</option>
                                    <option>Quarterly</option>
                                    <option>Yearly</option>
                                </select>
                            </div>
                        </div>
                        <div className="bg-black/40 border border-slate-700/50 rounded-xl p-3 flex justify-between items-center">
                            <span className="text-sm text-gray-400">Calculated EMI</span>
                            <span className="text-lg font-bold text-sky-400">₹{debt.emi ? debt.emi.toLocaleString('en-IN') : '0'}</span>
                        </div>
                    </div>
                ) : (
                    <PremiumInput label="Monthly EMI (₹)" type="number" value={debt.emi || ''} onChange={e => onUpdate({ emi: parseFloat(e.target.value) || 0 })} />
                )}
            </div>
        </div>
    )
}

const CURRENCIES = [
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
    { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
];

const SimpleOnboardingScreen: React.FC<SimpleOnboardingScreenProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0); 
    const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
    const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
    
    const [user, setUser] = useState<Partial<User> & { password?: string }>({ name: '', email: '', age: undefined, password: '' });
    const [data, setData] = useState<OnboardingData>({
        name: '', age: 0, currency: 'INR', monthlyIncome: 0, monthlyExpense: 0,
        hasEmergencyFund: null, emergencyFundAmount: 0, emergencyFundGrowthRate: 6,
        invests: null, investmentAssets: [], monthlyInvestment: 0, investmentPlatform: null, riskLevel: null, totalInvestmentAmount: 0,
        savesRegularly: null, monthlySavings: 0, savingGoals: [], expectedReturn: null,
        hasDebts: null, debts: [],
        hasInsurance: null, insurancePolicies: [],
    });

    // Updated Total Steps to include Currency Step
    const TOTAL_STEPS = 12;

    const updateUserData = (field: keyof typeof user, value: any) => setUser(prev => ({ ...prev, [field]: value }));
    const updateData = (field: keyof OnboardingData, value: any) => setData(prev => ({ ...prev, [field]: value }));

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleNext();
    };

    const handleNext = () => {
        setDirection('forward');
        let nextStep = step + 1;

        if (step === 4 && data.hasEmergencyFund === 'No') nextStep++; // Skips step 5
        if (step === 6 && data.invests === 'No') nextStep++; // Skips step 7
        if (step === 8 && data.hasDebts === 'No') nextStep++; // Skips step 9
        if (step === 10 && data.hasInsurance === 'No') nextStep++; // Skips step 11

        if (nextStep >= TOTAL_STEPS) handleComplete();
        else setStep(nextStep);
    };

    const handleBack = () => {
        setDirection('backward');
        let prevStep = step - 1;

        if (step === 6 && data.hasEmergencyFund === 'No') prevStep--; // from 6 to 4, skip 5
        if (step === 8 && data.invests === 'No') prevStep--; // from 8 to 6, skip 7
        if (step === 10 && data.hasDebts === 'No') prevStep--; // from 10 to 8, skip 9
        if (step === 12 && data.hasInsurance === 'No') prevStep--; // from 12 to 10, skip 11
        
        setStep(Math.max(0, prevStep));
    };
    
    const handleComplete = () => {
        onComplete({
            user: {
                name: user.name || 'Guest',
                email: user.email || '',
                age: Number(user.age) || 25,
                profilePictureUrl: `https://ui-avatars.com/api/?name=${user.name || 'User'}&background=0ea5e9&color=fff`,
            },
            data: { ...data, name: user.name || 'Guest', age: Number(user.age) || 25 },
        });
    };
    
    const handleSkip = () => {
        onComplete({
            user: { name: 'Guest', email: '', age: 25, profilePictureUrl: `https://ui-avatars.com/api/?name=Guest&background=0ea5e9&color=fff` },
            data: { name: 'Guest', age: 25, currency: 'INR', monthlyIncome: 0, monthlyExpense: 0, hasEmergencyFund: null, emergencyFundAmount: 0, emergencyFundGrowthRate: 6, invests: null, investmentAssets: [], monthlyInvestment: 0, investmentPlatform: null, riskLevel: null, totalInvestmentAmount: 0, savesRegularly: null, monthlySavings: 0, savingGoals: [], expectedReturn: null, hasDebts: null, debts: [], hasInsurance: null, insurancePolicies: [] },
        });
    };
    
    const isNumInvalid = (num: number | undefined | null) => num === undefined || num === null || isNaN(num) || num < 0;

    const isNextDisabled = (currentStep: number): boolean => {
        switch (currentStep) {
            case 0:
                if (authMode === 'signin') return !user.email?.trim() || !user.password || user.password.length < 6;
                return !user.name?.trim() || !user.email?.trim() || !/^\S+@\S+\.\S+$/.test(user.email || '') || !user.password || user.password.length < 6;
            case 1: return !data.currency;
            case 2: return !user.age || user.age <= 0 || user.age > 120;
            case 3: return isNumInvalid(data.monthlyIncome);
            case 4: return isNumInvalid(data.monthlyExpense);
            case 5: return data.hasEmergencyFund === null;
            case 6: return data.hasEmergencyFund === 'Yes' && isNumInvalid(data.emergencyFundAmount);
            case 7: return data.invests === null;
            case 8: return data.invests === 'Yes' && (isNumInvalid(data.totalInvestmentAmount) || data.investmentAssets?.length === 0 || !data.riskLevel);
            case 9: return data.hasDebts === null;
            case 10: return data.hasDebts === 'Yes' && (data.debts.length === 0 || !data.debts[0].type || isNumInvalid(data.debts[0].outstandingAmount) || isNumInvalid(data.debts[0].interestRate) || (isNumInvalid(data.debts[0].emi) && isNumInvalid(data.debts[0].tenure)) );
            case 11: return data.hasInsurance === null;
            case 12: return data.hasInsurance === 'Yes' && (data.insurancePolicies.length === 0 || !data.insurancePolicies[0].type || isNumInvalid(data.insurancePolicies[0].coverage));
            case 13: return false; // "Almost there" step
            default: return false;
        }
    };
    
    const emergencyFundProgress = useMemo(() => {
        if (!data.monthlyExpense || data.monthlyExpense === 0) return 0;
        const target = data.monthlyExpense * 6;
        if (target === 0) return 0;
        const amount = data.emergencyFundAmount || 0;
        return (amount / target) * 100;
    }, [data.emergencyFundAmount, data.monthlyExpense]);
    
    return (
        <div className="h-full flex flex-col bg-gradient-to-br from-[#050505] to-[#0F0F12] text-gray-200 relative overflow-hidden">
            {step > 0 && (
                <div className="absolute top-6 left-6 right-6 z-10 animate-fade-in">
                    <p className="text-sm font-semibold text-white">Step {step} of {TOTAL_STEPS - 2}</p>
                    <div className="w-full bg-white/10 rounded-full h-1 mt-1.5">
                        <div className="bg-white h-1 rounded-full transition-all duration-500" style={{ width: `${(step / (TOTAL_STEPS - 2)) * 100}%` }}></div>
                    </div>
                </div>
            )}
            
            <form onSubmit={handleFormSubmit} className="flex-1 relative mt-12 z-10 p-6">
                {step === 0 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <div className="text-center mb-8">
                        <div className="inline-block p-4 bg-black/40 rounded-full border border-white/5">
                            <AppLogoIcon className="w-24 h-24" />
                        </div>
                        <h1 className="text-3xl font-bold mt-4 font-montserrat">{authMode === 'signup' ? "Create Account" : "Welcome Back"}</h1>
                        <p className="text-gray-400 mt-1 text-sm">{authMode === 'signup' ? "Start your journey to financial freedom." : "Sign in to continue."}</p>
                    </div>
                    <div className="space-y-4">
                        {authMode === 'signup' && <PremiumInput label="Name" value={user.name || ''} onChange={e => updateUserData('name', e.target.value)} placeholder="" />}
                        <PremiumInput label="Email" type="email" value={user.email || ''} onChange={e => updateUserData('email', e.target.value)} placeholder="" />
                        <PremiumInput label="Password" type="password" value={user.password || ''} onChange={e => updateUserData('password', e.target.value)} placeholder="••••••••" />
                    </div>
                    <div className="mt-8">
                        <button type="submit" disabled={isNextDisabled(step)} className="w-full py-4 bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:scale-105 transition-transform">{authMode === 'signup' ? "Sign Up" : "Sign In"}</button>
                    </div>
                    <div className="text-center mt-6 text-sm">
                        <button type="button" onClick={() => setAuthMode(authMode === 'signup' ? 'signin' : 'signup')} className="text-gray-400 hover:text-white">
                            {authMode === 'signup' ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
                        </button>
                    </div>
                    <div className="text-center mt-2 text-sm">
                        <button type="button" onClick={handleSkip} className="text-gray-500 hover:text-gray-300 transition-colors">
                            Skip setup & explore
                        </button>
                    </div>
                </OnboardingQuestion>}

                {step === 1 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold text-center mb-6">Select your currency</h2>
                    <div className="grid grid-cols-2 gap-3 overflow-y-auto max-h-[60vh] no-scrollbar px-1">
                        {CURRENCIES.map(curr => (
                            <button
                                key={curr.code}
                                type="button"
                                onClick={() => updateData('currency', curr.code)}
                                className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center space-y-1 ${
                                    data.currency === curr.code
                                        ? 'bg-sky-900/30 border-sky-500 text-white shadow-lg shadow-sky-500/20 scale-105'
                                        : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/10'
                                }`}
                            >
                                <span className="text-2xl font-bold">{curr.symbol}</span>
                                <span className="text-xs font-semibold">{curr.code}</span>
                                <span className="text-[10px] opacity-60">{curr.name}</span>
                            </button>
                        ))}
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}
                
                {step === 2 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">How old are you?</h2>
                    <div className="space-y-4 mt-6">
                         <PremiumInput label="Your age" type="number" value={user.age || ''} onChange={e => updateUserData('age', parseInt(e.target.value) || 0)} placeholder="e.g., 25" />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 3 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">What’s your monthly income?</h2>
                    <div className="space-y-4 mt-6">
                        <PremiumInput label="Income after tax" type="number" value={data.monthlyIncome || ''} onChange={e => updateData('monthlyIncome', parseFloat(e.target.value) || 0)} placeholder="e.g., 80000" />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 4 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">...and your average monthly expense?</h2>
                    <div className="space-y-4 mt-6">
                        <PremiumInput label="Expenses" type="number" value={data.monthlyExpense || ''} onChange={e => updateData('monthlyExpense', parseFloat(e.target.value) || 0)} placeholder="e.g., 45000" />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 5 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">Do you have an emergency fund?</h2>
                    <p className="text-gray-400 mt-1">This is a crucial first step for financial security.</p>
                    <div className="space-y-4 mt-8">
                        <PremiumToggle options={['Yes', 'No']} value={data.hasEmergencyFund} onSelect={val => updateData('hasEmergencyFund', val as 'Yes' | 'No')} label="" />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 6 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">Your Emergency Fund Status</h2>
                     <div className="flex flex-col items-center mt-6 space-y-4">
                        <div className="relative w-40 h-40">
                           <ProgressRing progress={emergencyFundProgress} size={160} strokeWidth={12} />
                           <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold">{Math.round(emergencyFundProgress)}%</div>
                        </div>
                        <div className="w-full">
                            <PremiumInput label="Current Amount" type="number" value={data.emergencyFundAmount || ''} onChange={e => updateData('emergencyFundAmount', parseFloat(e.target.value))} placeholder="e.g., 100000" />
                            <p className="text-xs text-gray-500 mt-1">Recommended: ₹{(data.monthlyExpense * 6).toLocaleString()}</p>
                        </div>
                        <div className="w-full">
                            <PremiumSlider label="Growth Rate p.a." value={data.emergencyFundGrowthRate || 6} onUpdate={val => updateData('emergencyFundGrowthRate', val)} min={0} max={15} suffix="%" />
                        </div>
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}
                
                {step === 7 && <OnboardingQuestion animationKey={step} direction={direction}>
                     <h2 className="text-2xl font-bold">Do you have any investments?</h2>
                     <p className="text-gray-400 mt-1">(Other than your emergency fund)</p>
                     <div className="space-y-4 mt-6">
                         <PremiumToggle options={['Yes', 'No']} value={data.invests} onSelect={val => updateData('invests', val as 'Yes' | 'No')} label="" />
                         {data.invests === 'No' && (
                             <div className="mt-6 p-4 rounded-2xl bg-black/30 border border-green-500/30 animate-fade-in flex items-center gap-4">
                                <GrowwIcon className="w-12 h-12 flex-shrink-0" />
                                <div>
                                     <h3 className="font-bold text-green-300">Start with Groww</h3>
                                     <p className="text-sm text-gray-300">Simple, trusted, and fast. Zero commission investing.</p>
                                </div>
                            </div>
                         )}
                     </div>
                     <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 8 && <OnboardingQuestion animationKey={step} direction={direction}>
                     <h2 className="text-2xl font-bold">Tell us about your investments.</h2>
                     <div className="space-y-4 animate-fade-in max-h-[55vh] overflow-y-auto no-scrollbar pr-2 mt-4">
                        <PremiumInput label="Total invested/saved amount (approx.)" type="number" value={data.totalInvestmentAmount || ''} onChange={e => updateData('totalInvestmentAmount', parseFloat(e.target.value) || 0)} placeholder="e.g., 500000"/>
                        <MultiSelect options={['Stocks', 'Mutual Funds', 'Gold', 'Crypto', 'Bonds', 'Other']} selected={data.investmentAssets || []} onSelect={val => {
                            const assets = data.investmentAssets?.includes(val as InvestmentCategory) ? data.investmentAssets?.filter(a => a !== val) : [...(data.investmentAssets || []), val as InvestmentCategory];
                            updateData('investmentAssets', assets);
                        }}/>
                        <PremiumInput label="Average annual return (optional)" type="number" value={data.expectedReturn as number || ''} onChange={e => updateData('expectedReturn', parseFloat(e.target.value) || null)} placeholder="e.g., 12%"/>
                        <PremiumSelect label="Your Risk Level" value={data.riskLevel || ''} onChange={e => updateData('riskLevel', e.target.value as any)}><option value="">Select...</option><option>Low</option><option>Medium</option><option>High</option></PremiumSelect>
                        {((data.totalInvestmentAmount ?? 0) > 0) && <SavingsSummaryCard amount={data.totalInvestmentAmount ?? 0} returnRate={data.expectedReturn} />}
                    </div>
                     <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 9 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">Do you have any loans or debts?</h2>
                    <div className="space-y-4 mt-6">
                        <PremiumToggle options={['Yes', 'No']} value={data.hasDebts} onSelect={(val) => {
                           if (val === 'Yes' && data.debts.length === 0) {
                               setData(prev => ({...prev, hasDebts: 'Yes', debts: [{type: '' as any, outstandingAmount: 0, interestRate: 0, emi: 0, tenure: 0}]}));
                           } else {
                               updateData('hasDebts', val as 'Yes' | 'No');
                           }
                       }} label="" />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 10 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">Tell us about your primary debt.</h2>
                    <p className="text-gray-400 mt-1">You can add more later.</p>
                    <div className="animate-fade-in max-h-[60vh] overflow-y-auto no-scrollbar pr-2 mt-4">
                       <DebtItemForm debt={data.debts[0] || {type: '' as any, outstandingAmount: 0, interestRate: 0, emi: 0, tenure: 0}} onUpdate={updates => updateData('debts', [{...(data.debts[0] || {type: '' as any, outstandingAmount: 0, interestRate: 0, emi: 0, tenure: 0}), ...updates}])} />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 11 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">Do you have insurance?</h2>
                    <div className="space-y-4 mt-6">
                       <PremiumToggle options={['Yes', 'No']} value={data.hasInsurance} onSelect={(val) => {
                           if (val === 'Yes' && data.insurancePolicies.length === 0) {
                               setData(prev => ({...prev, hasInsurance: 'Yes', insurancePolicies: [{type: '' as any, coverage: 0, premium: 0, renewalDate: ''}]}));
                           } else {
                               updateData('hasInsurance', val as 'Yes' | 'No');
                           }
                       }} label="" />
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}
                
                {step === 12 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <h2 className="text-2xl font-bold">Tell us about your primary policy.</h2>
                    <p className="text-gray-400 mt-1">You can add more later.</p>
                    <div className="space-y-4 animate-fade-in max-h-[50vh] overflow-y-auto no-scrollbar pr-2 bg-white/5 p-4 rounded-2xl border border-white/10 mt-4">
                       <PremiumSelect label="Type" value={data.insurancePolicies[0]?.type || ''} onChange={e => updateData('insurancePolicies', [{...data.insurancePolicies[0], type: e.target.value as InsuranceType}])}><option value="">Select...</option><option>Term</option><option>Life</option><option>Health</option><option>Critical Illness</option><option>Other</option></PremiumSelect>
                       <PremiumInput label="Coverage Amount (approx.)" type="number" value={data.insurancePolicies[0]?.coverage || ''} onChange={e => updateData('insurancePolicies', [{...data.insurancePolicies[0], coverage: parseFloat(e.target.value) || 0}])} />
                       <PremiumInput label="Annual Premium (approx.)" type="number" value={data.insurancePolicies[0]?.premium || ''} onChange={e => updateData('insurancePolicies', [{...data.insurancePolicies[0], premium: parseFloat(e.target.value) || 0}])} />
                       <PremiumInput label="Renewal Date" type="date" value={data.insurancePolicies[0]?.renewalDate || ''} onChange={e => updateData('insurancePolicies', [{...data.insurancePolicies[0], renewalDate: e.target.value}])} />
                   </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleNext} nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}

                {step === 13 && <OnboardingQuestion animationKey={step} direction={direction}>
                    <div className="text-center flex flex-col items-center justify-center h-full animate-scale-in">
                        <UserWithGraphIcon />
                        <h2 className="text-3xl font-bold mt-6">You're all set, {user.name}!</h2>
                        <p className="text-gray-400 mt-2 max-w-xs mx-auto">We've built your personalized financial dashboard. Let's grow your wealth.</p>
                    </div>
                    <OnboardingNavigation onBack={handleBack} onNext={handleComplete} isLastStep nextDisabled={isNextDisabled(step)} />
                </OnboardingQuestion>}
                
            </form>
        </div>
    );
};

export default SimpleOnboardingScreen;
