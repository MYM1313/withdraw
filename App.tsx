import React, { useState, useMemo, createContext, FC, ReactNode, useEffect, useRef, useContext, useCallback } from 'react';
import { Tab, Transaction, DetailedSavingsGoal, Investment, InsurancePolicy, Debt, SuperCategory, TransactionType, DebtPlan, FinancialContextType, InvestmentGoal, Notification, AppSettings, User, LinkedAccount, LoginActivity, Asset, Liability, Strategy, RoadmapItem, DebtPaymentDetail, OnboardingData, InvestmentOnboardingData, InsuranceOnboardingData, RecurringFrequency, InvestmentCategory } from './types';
import TopNav from './components/layout/TopNav';
import BottomNav from './components/layout/BottomNav';
import HomeScreen from './screens/HomeScreen';
import ExpenseScreen from './screens/TrackScreen';
import SaveScreen from './screens/SaveScreen';
import InvestScreen from './screens/InvestScreen';
import ProfileScreen from './screens/ProfileScreen';

// Sub-screen imports for navigation
import ManageDebtScreen from './screens/ManageDebtScreen';
import InsuranceScreen from './screens/InsuranceScreen';
import NetWorthScreen from './screens/NetWorthScreen';
import ToolsAndCalculatorsScreen from './screens/ToolsAndCalculatorsScreen';
import AIChatScreen from './screens/AIChatScreen';
import LearningCenterScreen from './screens/LearningCenterScreen';
import BookExpertScreen from './screens/BookExpertScreen';
import TransactionsScreen from './screens/TransactionsScreen';
import AIAnalysisScreen from './screens/AIAnalysisScreen';
import NotificationScreen from './screens/NotificationScreen';
import SettingsScreen from './screens/SettingsScreen';
import PlaceholderScreen from './screens/settings/PlaceholderScreen';
import EditProfileScreen from './screens/settings/EditProfileScreen';
import LinkedAccountsScreen from './screens/settings/LinkedAccountsScreen';
import SecurityScreen from './screens/settings/SecurityScreen';
import SimpleOnboardingScreen, { OnboardingResult } from './screens/SimpleOnboardingScreen';
import SplashScreen from './components/onboarding/SplashScreen';
import PremiumIntroAnimation from './components/onboarding/PremiumIntroAnimation';


// --- FINANCIAL CONTEXT ---
const initialAppSettings: AppSettings = {
    notifications: {
        pushEnabled: true,
        aiAlerts: true,
        reminders: true,
        insights: true,
        learningUpdates: true,
        reminderFrequency: 'Weekly',
        alertTone: 'Default'
    },
    appearance: {
        theme: 'Dark',
        animationIntensity: 75,
        fontSize: 'Medium',
        accentColor: '#38bdf8' // sky-400
    },
    privacy: {
        appLock: 'None',
        analyticsConsent: true,
        is2FAEnabled: false,
        recoveryEmail: 'a.sharma.recovery@example.com',
    },
    system: {
        language: 'English',
        currency: 'INR'
    },
    labs: {
        betaFeatures: false,
        experimentalAITools: false,
    }
};

const defaultUser: User = {
    name: 'Guest',
    email: '',
};

// Currency Map
const CURRENCY_SYMBOLS: Record<string, string> = {
    INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥', 
    AUD: 'A$', CAD: 'C$', CHF: 'Fr', CNY: '¥', SGD: 'S$'
};

export const FinancialContext = createContext<FinancialContextType>({
    currencySymbol: '₹',
    transactions: [] as Transaction[],
    addTransaction: () => '',
    updateTransaction: () => {},
    removeTransaction: () => {},
    savingsGoals: [] as DetailedSavingsGoal[],
    addSavingsGoal: () => {},
    updateSavingsGoal: () => {},
    addFundsToGoal: () => {},
    investments: [] as Investment[],
    addInvestment: () => {},
    updateInvestment: () => {},
    deleteInvestment: () => {},
    insurancePolicies: [] as InsurancePolicy[],
    addInsurancePolicy: () => {},
    updateInsurancePolicy: () => {},
    deleteInsurancePolicy: () => {},
    debts: [] as Debt[],
    addDebt: () => {},
    deleteAllData: () => {},
    categorySplit: { essential: 50, investment: 30, wants: 20 },
    setCategorySplit: () => {},
    debtPlan: null,
    setDebtPlan: () => {},
    investmentGoals: [] as InvestmentGoal[],
    addInvestmentGoal: () => {},
    updateInvestmentGoal: () => {},
    deleteInvestmentGoal: () => {},
    addFundsToInvestmentGoal: () => {},
    notifications: [] as Notification[],
    addNotification: () => {},
    markNotificationAsRead: () => {},
    clearAllNotifications: () => {},
    deleteNotification: () => {},
    toggleNotificationReadStatus: () => {},
    appSettings: initialAppSettings,
    setAppSettings: () => {},
    resetAppSettings: () => {},
    user: defaultUser,
    updateUser: () => {},
    linkedAccounts: [] as LinkedAccount[],
    removeLinkedAccount: () => {},
    loginActivity: [] as LoginActivity[],
    logout: () => {},
    assets: [] as Asset[],
    addAsset: () => {},
    deleteAsset: () => {},
    liabilities: [] as Liability[],
    addLiability: () => {},
    deleteLiability: () => {},
    
    investmentOnboardingData: { hasInvestedBefore: null, assets: [], riskAppetite: null, investmentConfidence: null, investmentFrequency: null },
    setInvestmentOnboardingData: () => {},
    completeInvestingOnboarding: () => {},
    insuranceOnboardingData: { hasExistingInsurance: null, existingPolicies: [], fullName: '', age: null, maritalStatus: null, employmentType: null, lifestyleSmoker: null, income: null, monthlyExpenses: null, insuranceBudget: null, riskAppetite: null, hasMajorHealthConditions: null, majorHealthConditions: '', preferredCoverageType: null, willingnessForCheckup: null, mainGoal: null, desiredCoverage: null, priorityOfProtection: null, claimedInsurance: null, claimedInsuranceDetails: '', preferredPolicyDuration: null, tipsFrequency: null, guidanceStyle: null, preferredRecommendationSource: null, willingnessToAdjust: null },
    setInsuranceOnboardingData: () => {},
    completeInsuranceOnboarding: () => {},
    showToast: () => {},
});

// --- TOAST COMPONENT (GLOBAL) ---
const ToastNotification: React.FC<{ toast: { show: boolean; message: string; title?: string; icon?: React.ReactNode } }> = ({ toast }) => (
    <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[90vw] max-w-lg transition-all duration-500 ease-out ${toast.show ? 'animate-slide-in-from-top' : 'animate-slide-out-to-top pointer-events-none'}`}>
        <div className="bg-[#1C1C1E]/80 backdrop-blur-xl text-white font-semibold py-4 px-5 rounded-2xl shadow-2xl shadow-black/50 flex items-start space-x-4 border border-white/10">
            <div className="pt-1 text-2xl">{toast.icon || '🚀'}</div>
            <div className="flex-1">
                <p className="font-bold text-gray-100">{toast.title || "Notification"}</p>
                <p className="text-sm text-gray-400 font-normal">{toast.message}</p>
            </div>
        </div>
    </div>
);

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<{ view: string; params?: any }>({ view: 'Home' });
  const [isBottomNavVisible, setIsBottomNavVisible] = useState(true);
  const lastScrollY = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
  const { appSettings } = useContext(FinancialContext);

  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const handleScroll = () => {
        const currentScrollY = mainEl.scrollTop;
        if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
            if (isBottomNavVisible) setIsBottomNavVisible(false);
        } else {
            if (!isBottomNavVisible) setIsBottomNavVisible(true);
        }
        lastScrollY.current = currentScrollY <= 0 ? 0 : currentScrollY;
    };

    mainEl.addEventListener('scroll', handleScroll, { passive: true });
    return () => mainEl.removeEventListener('scroll', handleScroll);
  }, [isBottomNavVisible]);
  
  useEffect(() => {
    const root = document.documentElement;
    
    // Theme
    if (appSettings.appearance.theme === 'Light') {
        root.classList.add('light');
    } else {
        root.classList.remove('light');
    }
    
    // Font Size
    if (appSettings.appearance.fontSize === 'Small') {
        root.style.fontSize = '11px';
    } else if (appSettings.appearance.fontSize === 'Large') {
        root.style.fontSize = '15px';
    } else {
        root.style.fontSize = '13px'; // Medium
    }

  }, [appSettings.appearance.theme, appSettings.appearance.fontSize]);


  const handleNavigation = (view: string, params?: any) => {
    setCurrentView({ view, params });
  };

  const activeTab = useMemo(() => {
    const topLevelTabs: Tab[] = ['Home', 'Expense', 'Save', 'Invest', 'aiChat'];
    if (topLevelTabs.includes(currentView.view as Tab)) {
        return currentView.view as Tab;
    }
    if(currentView.view === 'Profile') return 'Home'; 
    const profileSubViews = ['debt', 'insurance', 'netWorth', 'tools', 'learning', 'bookExpert', 'transactions', 'aiAnalysis', 'notifications', 'settings', 'editProfile', 'linkedAccounts', 'security', 'language', 'terms', 'support', 'feedback', 'community', 'faq'];
    if (profileSubViews.includes(currentView.view)) {
         return 'Home';
    }
    return 'Home'; 
  }, [currentView.view]);

  const renderContent = () => {
    const handleBackToHome = () => handleNavigation('Home');
    const handleBackToProfile = () => handleNavigation('Profile');
    const handleBackToSettings = () => handleNavigation('settings');

    switch (currentView.view) {
      case 'Home':
        return <HomeScreen onNavigate={handleNavigation} />;
      case 'Expense':
        return <ExpenseScreen onNavigate={handleNavigation} />;
      case 'Save':
        return <SaveScreen onNavigate={handleNavigation} />;
      case 'Invest':
        return <InvestScreen onNavigate={handleNavigation} />;
      case 'Profile':
        return <ProfileScreen onNavigate={handleNavigation} />;
      case 'notifications':
        return <NotificationScreen onBack={() => handleNavigation(activeTab)} onNavigate={handleNavigation} />;
      case 'settings':
        return <SettingsScreen onBack={handleBackToProfile} onNavigate={handleNavigation} />;
      case 'tools':
        return <ToolsAndCalculatorsScreen onBack={activeTab === 'Home' ? handleBackToHome : handleBackToProfile} initialCategory={currentView.params?.category} />;
      case 'aiAnalysis':
        return <AIAnalysisScreen onBack={activeTab === 'Home' ? handleBackToHome : handleBackToProfile} />;
      case 'bookExpert':
        return <BookExpertScreen onBack={activeTab === 'Home' ? handleBackToHome : handleBackToProfile} />;
      case 'aiChat':
        return <AIChatScreen onBack={handleBackToHome} />;
      case 'debt':
        return <ManageDebtScreen onBack={handleBackToProfile} onNavigate={handleNavigation} />;
      case 'insurance':
        return <InsuranceScreen onBack={handleBackToProfile} onNavigate={handleNavigation} />;
      case 'netWorth':
        return <NetWorthScreen onBack={handleBackToHome} />;
      case 'learning':
        return <LearningCenterScreen onBack={handleBackToProfile} initialCategory={currentView.params?.category} />;
      case 'transactions':
        return <TransactionsScreen onBack={handleBackToProfile} />;
      // Functional settings screens
      case 'editProfile':
        return <EditProfileScreen onBack={handleBackToSettings} />;
      case 'linkedAccounts':
          return <LinkedAccountsScreen onBack={handleBackToSettings} />;
      case 'security':
          return <SecurityScreen onBack={handleBackToSettings} />;
      // Placeholder screens
      case 'language':
          return <PlaceholderScreen title="Language" onBack={handleBackToSettings} />;
      case 'terms':
          return <PlaceholderScreen title="Terms & Privacy" onBack={handleBackToProfile} />;
      case 'support':
          return <PlaceholderScreen title="Support" onBack={handleBackToProfile} />;
      case 'feedback':
          return <PlaceholderScreen title="Feedback & Suggestions" onBack={handleBackToProfile} />;
      case 'community':
          return <PlaceholderScreen title="Community" onBack={handleBackToProfile} />;
      case 'faq':
          return <PlaceholderScreen title="FAQs" onBack={handleBackToProfile} />;
      default:
        return <HomeScreen onNavigate={handleNavigation} />;
    }
  };
  
  const isProfileScreen = currentView.view === 'Profile';


  return (
    <div className="h-full w-full bg-[#0D1117] font-sans relative flex flex-col overflow-hidden">
        {!isProfileScreen && <TopNav setActiveTab={handleNavigation} />}
        <main ref={mainRef} className={`flex-1 overflow-y-auto no-scrollbar ${!isProfileScreen ? 'pb-24' : ''}`}>
          {renderContent()}
        </main>
        {!isProfileScreen && <BottomNav activeTab={activeTab} setActiveTab={handleNavigation} isVisible={isBottomNavVisible} />}
    </div>
  );
};

// --- STORAGE TYPE DEFINITION ---
interface StoredData {
    transactions: Transaction[];
    savingsGoals: DetailedSavingsGoal[];
    investments: Investment[];
    investmentGoals: InvestmentGoal[];
    insurancePolicies: InsurancePolicy[];
    debts: Debt[];
    assets: Asset[];
    liabilities: Liability[];
    categorySplit: { essential: number; investment: number; wants: number };
    debtPlan: DebtPlan | null;
    notifications: Notification[];
    appSettings: AppSettings;
    user: User;
    linkedAccounts: LinkedAccount[];
    loginActivity: LoginActivity[];
    lastUpdated: number;
    investmentOnboardingData?: InvestmentOnboardingData;
    insuranceOnboardingData?: InsuranceOnboardingData;
}

const STORAGE_KEY = 'mym_user_data';

// --- DUMMY DATA FOR FRESH START ---
const DUMMY_TRANSACTIONS: Transaction[] = [];
const DUMMY_SAVINGS_GOALS: DetailedSavingsGoal[] = [];
const DUMMY_INVESTMENT_GOALS: InvestmentGoal[] = [];
const DUMMY_INVESTMENTS: Investment[] = [];
const DUMMY_INSURANCE_POLICIES: InsurancePolicy[] = [];
const DUMMY_DEBTS: Debt[] = [];
const DUMMY_ASSETS: Asset[] = [];
const DUMMY_LIABILITIES: Liability[] = [];
const DUMMY_NOTIFICATIONS: Notification[] = [
    { id: 'n-welcome', category: 'Welcome', icon: '🎉', title: 'Welcome to MYM!', message: 'We\'re excited to help you on your journey to financial freedom. Explore the app to get started.', timestamp: new Date().toISOString(), isRead: false, action: { label: 'Explore Features', view: 'Home' }},
];
const DUMMY_LINKED_ACCOUNTS: LinkedAccount[] = [];
const DUMMY_LOGIN_ACTIVITY: LoginActivity[] = [
    { id: 'la1', device: 'Current Device', location: 'Unknown', timestamp: new Date().toISOString(), isCurrent: true },
];


// --- Main App Container with Context Provider ---
const AppContainer: FC<{ onboardingResult: OnboardingResult | null, restoredData?: StoredData, onLogout: () => void }> = ({ onboardingResult, restoredData, onLogout }) => {
    
    // --- GLOBAL TOAST STATE ---
    const [toast, setToast] = useState({ show: false, message: '', title: '', icon: null as React.ReactNode | null });
    const toastTimerRef = useRef<number | null>(null);

    const showToast = useCallback((message: string, title: string = "Notification", icon: React.ReactNode | null = null) => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }
        setToast({ show: true, message, title, icon });
        toastTimerRef.current = window.setTimeout(() => {
            setToast(prev => ({ ...prev, show: false }));
        }, 4000);
    }, []);

    // Initialize State either from Restored Data or Default/Onboarding Data
    const [transactions, setTransactions] = useState<Transaction[]>(restoredData?.transactions || DUMMY_TRANSACTIONS);
    const [savingsGoals, setSavingsGoals] = useState<DetailedSavingsGoal[]>(restoredData?.savingsGoals || DUMMY_SAVINGS_GOALS);
    const [investments, setInvestments] = useState<Investment[]>(restoredData?.investments || DUMMY_INVESTMENTS);
    const [investmentGoals, setInvestmentGoals] = useState<InvestmentGoal[]>(restoredData?.investmentGoals || DUMMY_INVESTMENT_GOALS);
    const [insurancePolicies, setInsurancePolicies] = useState<InsurancePolicy[]>(restoredData?.insurancePolicies || DUMMY_INSURANCE_POLICIES);
    const [debts, setDebts] = useState<Debt[]>(restoredData?.debts || DUMMY_DEBTS);
    const [assets, setAssets] = useState<Asset[]>(restoredData?.assets || DUMMY_ASSETS);
    const [liabilities, setLiabilities] = useState<Liability[]>(restoredData?.liabilities || DUMMY_LIABILITIES);
    const [categorySplit, setCategorySplit] = useState(restoredData?.categorySplit || { essential: 50, investment: 30, wants: 20 });
    const [debtPlan, setDebtPlan] = useState<DebtPlan | null>(restoredData?.debtPlan || null);
    
    const [notifications, setNotifications] = useState<Notification[]>(restoredData?.notifications || DUMMY_NOTIFICATIONS);
    const [appSettings, setAppSettings] = useState<AppSettings>(restoredData?.appSettings || initialAppSettings);
    const [user, setUser] = useState<User>(restoredData?.user || (onboardingResult?.user || defaultUser));
    const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>(restoredData?.linkedAccounts || DUMMY_LINKED_ACCOUNTS);
    const [loginActivity, setLoginActivity] = useState<LoginActivity[]>(restoredData?.loginActivity || DUMMY_LOGIN_ACTIVITY);

    const [investmentOnboardingData, setInvestmentOnboardingData] = useState<InvestmentOnboardingData>(restoredData?.investmentOnboardingData || {
        hasInvestedBefore: null, assets: [], riskAppetite: null, investmentConfidence: null, investmentFrequency: null
    });
    const [insuranceOnboardingData, setInsuranceOnboardingData] = useState<InsuranceOnboardingData>(restoredData?.insuranceOnboardingData || {
        hasExistingInsurance: null, existingPolicies: [], fullName: '', age: null, maritalStatus: null, employmentType: null, lifestyleSmoker: null, income: null, monthlyExpenses: null, insuranceBudget: null, riskAppetite: null, hasMajorHealthConditions: null, majorHealthConditions: '', preferredCoverageType: null, willingnessForCheckup: null, mainGoal: null, desiredCoverage: null, priorityOfProtection: null, claimedInsurance: null, claimedInsuranceDetails: '', preferredPolicyDuration: null, tipsFrequency: null, guidanceStyle: null, preferredRecommendationSource: null, willingnessToAdjust: null
    });

    const initialized = useRef(false);

    useEffect(() => {
        if (!initialized.current) return;

        const dataToSave: StoredData = {
            transactions,
            savingsGoals,
            investments,
            investmentGoals,
            insurancePolicies,
            debts,
            assets,
            liabilities,
            categorySplit,
            debtPlan,
            notifications,
            appSettings,
            user,
            linkedAccounts,
            loginActivity,
            lastUpdated: Date.now(),
            investmentOnboardingData,
            insuranceOnboardingData,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }, [transactions, savingsGoals, investments, investmentGoals, insurancePolicies, debts, assets, liabilities, categorySplit, debtPlan, notifications, appSettings, user, linkedAccounts, loginActivity, investmentOnboardingData, insuranceOnboardingData]);


    const categoryToSuperCategoryMap: Record<string, SuperCategory> = { 'Groceries': 'Essential', 'Bills': 'Essential', 'EMI': 'Essential', 'Loan Payment': 'Essential', 'Rent': 'Essential', 'Transport': 'Essential', 'Health': 'Essential', 'Utilities': 'Essential', 'Education': 'Essential', 'Household': 'Essential', 'Investment': 'Investment', 'SIP': 'Investment', 'Savings': 'Savings', 'Insurance Premium': 'Essential', 'Goal Contribution': 'Savings', 'Food': 'Entertainment', 'Shopping': 'Entertainment', 'Entertainment': 'Entertainment', 'Travel': 'Entertainment', 'Gifts': 'Entertainment', 'Personal Care': 'Entertainment', 'Subscriptions': 'Entertainment', 'Other': 'Entertainment', 'Salary': 'Income', 'Business': 'Income', 'Freelance': 'Income', 'Investment Returns': 'Income', 'Rental Income': 'Income', };

    const addTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'type' | 'paymentMode' | 'tags' | 'superCategory'> & { transactionType: 'income' | 'expense'; notes?: string; recurringFrequency?: RecurringFrequency, recurringDay?: number }): string => {
        let superCategory: SuperCategory;
        if (transaction.transactionType === 'income') {
            superCategory = 'Income';
        } else {
            superCategory = categoryToSuperCategoryMap[transaction.category] || 'Entertainment';
        }

        const typeMap: Record<SuperCategory, TransactionType> = { 'Income': 'income', 'Essential': 'expense', 'Entertainment': 'expense', 'Savings': 'savings', 'Investment': 'investment' };
        
        const newTransactionId = Date.now().toString();
        const newTransaction: Transaction = {
            ...transaction,
            id: newTransactionId,
            superCategory,
            type: typeMap[superCategory],
            paymentMode: 'UPI',
            tags: [transaction.category.toLowerCase()]
        };

        setTransactions(prev => [...prev, newTransaction].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        return newTransactionId;
    }, []);

    const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
        setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    }, []);

    const addDebt = useCallback((debt: Omit<Debt, 'id'>) => {
        setDebts(prev => [...prev, { ...debt, id: Date.now().toString() }]);
    }, []);

    const addInvestment = useCallback((investment: Omit<Investment, 'id'>) => {
        const newInv: Investment = { 
            ...investment, 
            id: Date.now().toString(), 
            change: investment.change !== undefined ? investment.change : 0, 
            changeType: investment.changeType || 'increase' 
        };
        setInvestments(prev => [...prev, newInv]);
        if (investment.goalId) {
             setInvestmentGoals(prevGoals => prevGoals.map(g => g.id === investment.goalId ? { ...g, currentAmount: g.currentAmount + investment.value } : g));
        }
    }, []);
    
    const addInsurancePolicy = useCallback((policy: Omit<InsurancePolicy, 'id'>) => {
        setInsurancePolicies(prev => [...prev, { ...policy, id: Date.now().toString() }]);
    }, []);
    
    const addSavingsGoal = useCallback((goal: Omit<DetailedSavingsGoal, 'id'>) => { 
        setSavingsGoals(prev => [...prev, { ...goal, id: Date.now().toString() }]); 
    }, []);
    
    const addAsset = useCallback((asset: Omit<Asset, 'id'>) => { 
        setAssets(prev => [...prev, { ...asset, id: Date.now().toString() }]); 
    }, []);

    useEffect(() => {
        if (initialized.current || restoredData || !onboardingResult) {
            initialized.current = true;
            return;
        }

        const { data: onboardingData } = onboardingResult;

        if (onboardingData.currency) {
            setAppSettings(prev => ({ ...prev, system: { ...prev.system, currency: onboardingData.currency! } }));
        }

        if (onboardingData.monthlyIncome > 0) {
            addTransaction({
                merchant: 'Monthly Income',
                amount: onboardingData.monthlyIncome,
                category: 'Salary',
                date: new Date().toISOString(),
                isRecurring: true,
                transactionType: 'income',
                notes: 'Initial income from onboarding'
            });
        }
        
        if (onboardingData.monthlyExpense > 0) {
            addTransaction({
                merchant: 'Monthly Expenses (Estimated)',
                amount: onboardingData.monthlyExpense,
                category: 'Other',
                date: new Date().toISOString(),
                isRecurring: true,
                transactionType: 'expense',
                notes: 'Estimated monthly expense from onboarding'
            });
        }
        
        if (onboardingData.hasDebts === 'Yes' && onboardingData.debts) {
            onboardingData.debts.forEach(d => {
                if(d.outstandingAmount > 0) {
                    addDebt({ name: d.type, amount: d.outstandingAmount, apr: d.interestRate, minPayment: d.emi || 0, paymentDate: 1 });
                }
            });
        }
        
        if (onboardingData.invests === 'Yes' && onboardingData.totalInvestmentAmount > 0) {
             const category = (onboardingData.investmentAssets && onboardingData.investmentAssets.length > 0)
                ? onboardingData.investmentAssets[0] as InvestmentCategory
                : 'Mutual Funds';

             addInvestment({
                name: 'Portfolio (Imported)',
                value: onboardingData.totalInvestmentAmount,
                category: category,
                change: 0,
                changeType: 'increase'
            });
        }

        if (onboardingData.hasEmergencyFund === 'Yes' && onboardingData.emergencyFundAmount && onboardingData.emergencyFundAmount > 0) {
            addSavingsGoal({
                name: 'Emergency Fund',
                target: (onboardingData.monthlyExpense || 0) * 6 || onboardingData.emergencyFundAmount * 2,
                saved: onboardingData.emergencyFundAmount,
                emoji: '🛡️',
                color: 'from-emerald-500 to-teal-600',
                isEmergency: true,
                targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
                growthRate: onboardingData.emergencyFundGrowthRate || 4
            });
            
            addAsset({
                name: 'Emergency Fund',
                value: onboardingData.emergencyFundAmount,
                type: 'Cash',
                interestRate: onboardingData.emergencyFundGrowthRate || 4,
                notes: 'Auto-created from onboarding'
            });
        }

        if(onboardingData.hasInsurance === 'Yes' && onboardingData.insurancePolicies) {
            onboardingData.insurancePolicies.forEach(p => {
                if (p.coverage > 0) {
                    addInsurancePolicy({
                        type: p.type,
                        provider: p.type + ' Policy',
                        coverage: p.coverage,
                        premium: p.premium || 0, 
                        premiumFrequency: 'Annually',
                        premiumDueDate: p.renewalDate || new Date().toISOString(),
                        expiryDate: p.renewalDate || new Date().toISOString(),
                    });
                }
            });
        }

        initialized.current = true;
    }, [onboardingResult, restoredData, addTransaction, addDebt, addInvestment, addInsurancePolicy, addSavingsGoal, addAsset]);

    const removeTransaction = (transactionId: string) => { setTransactions(prev => prev.filter(t => t.id !== transactionId)); };
    const updateSavingsGoal = (goalId: string, updates: Partial<Omit<DetailedSavingsGoal, 'id'>>) => { setSavingsGoals(prev => prev.map(goal => goal.id === goalId ? { ...goal, ...updates } : goal)); };
    const addFundsToGoal = (goalId: string, goalName: string, amount: number, notes?: string) => {
        setSavingsGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId) {
                const newSavedAmount = Math.min(goal.saved + amount, goal.target);
                return { ...goal, saved: newSavedAmount };
            }
            return goal;
        }));
        addTransaction({ merchant: `Fund: ${goalName}`, amount, category: 'Savings', date: new Date().toISOString(), isRecurring: false, notes, transactionType: 'expense' });
    };

    const updateInvestment = (investmentId: string, updates: Partial<Omit<Investment, 'id'>>) => {
        setInvestments(prev => prev.map(inv => inv.id === investmentId ? { ...inv, ...updates } : inv));
    };

    const deleteInvestment = (investmentId: string) => { setInvestments(prev => prev.filter(inv => inv.id !== investmentId)); };
    
    const updateInsurancePolicy = (policyId: string, updates: Partial<InsurancePolicy>) => { setInsurancePolicies(prev => prev.map(p => p.id === policyId ? { ...p, ...updates } : p)); };
    const deleteInsurancePolicy = (policyId: string) => { setInsurancePolicies(prev => prev.filter(p => p.id !== policyId)); };
    
    const deleteAllData = () => {
        setTransactions([]); setSavingsGoals([]); setInvestments([]); setInvestmentGoals([]); setInsurancePolicies([]); setDebts([]); setDebtPlan(null); setAssets([]); setLiabilities([]);
        setInvestmentOnboardingData({ hasInvestedBefore: null, assets: [], riskAppetite: null, investmentConfidence: null, investmentFrequency: null });
        setInsuranceOnboardingData({ hasExistingInsurance: null, existingPolicies: [], fullName: '', age: null, maritalStatus: null, employmentType: null, lifestyleSmoker: null, income: null, monthlyExpenses: null, insuranceBudget: null, riskAppetite: null, hasMajorHealthConditions: null, majorHealthConditions: '', preferredCoverageType: null, willingnessForCheckup: null, mainGoal: null, desiredCoverage: null, priorityOfProtection: null, claimedInsurance: null, claimedInsuranceDetails: '', preferredPolicyDuration: null, tipsFrequency: null, guidanceStyle: null, preferredRecommendationSource: null, willingnessToAdjust: null });
        localStorage.removeItem(STORAGE_KEY);
    };
        
    const addInvestmentGoal = (goal: Omit<InvestmentGoal, 'id' | 'currentAmount' | 'status' | 'createdAt'>) => {
        const newGoal: InvestmentGoal = { ...goal, id: Date.now().toString(), currentAmount: 0, status: 'active', createdAt: new Date().toISOString() };
        setInvestmentGoals(prev => [...prev, newGoal]);
    };

    const updateInvestmentGoal = (goalId: string, updates: Partial<Omit<InvestmentGoal, 'id'>>) => {
        setInvestmentGoals(prev => prev.map(g => g.id === goalId ? { ...g, ...updates } : g));
    };

    const deleteInvestmentGoal = (goalId: string) => { setInvestmentGoals(prev => prev.filter(g => g.id !== goalId)); };
    
    const addFundsToInvestmentGoal = (goalId: string, amount: number, isRecurring: boolean, recurringFrequency?: RecurringFrequency, recurringDay?: number) => {
        const goal = investmentGoals.find(g => g.id === goalId);
        if (!goal) return;

        addInvestment({
            name: `Contribution to ${goal.name}`,
            value: amount,
            category: goal.assetType as InvestmentCategory,
            goalId: goal.id,
            change: 0,
            changeType: 'increase',
        });
        
        addTransaction({
            merchant: `Invest: ${goal.name}`,
            amount: amount,
            category: 'Investment',
            date: new Date().toISOString(),
            isRecurring,
            recurringFrequency,
            recurringDay,
            transactionType: 'expense',
        });
    };

    const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
        const newNotif = { ...notification, id: Date.now().toString(), timestamp: new Date().toISOString(), isRead: false };
        setNotifications(prev => [newNotif, ...prev]);
    };
    const markNotificationAsRead = (id: string | 'all') => { setNotifications(prev => prev.map(n => (id === 'all' || n.id === id) ? { ...n, isRead: true } : n)); };
    const clearAllNotifications = () => { setNotifications([]); };
    const deleteNotification = (id: string) => { setNotifications(prev => prev.filter(n => n.id !== id)); };
    const toggleNotificationReadStatus = (id: string) => { setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n)); };
    
    const resetAppSettings = () => { setAppSettings(initialAppSettings); };
    const updateUser = (updates: Partial<User>) => { setUser(prev => ({ ...prev, ...updates })); };
    const removeLinkedAccount = (id: string) => { setLinkedAccounts(prev => prev.filter(acc => acc.id !== id)); };

    const deleteAsset = (assetId: string) => { setAssets(prev => prev.filter(a => a.id !== assetId)); };
    const addLiability = (liability: Omit<Liability, 'id'>) => { setLiabilities(prev => [...prev, { ...liability, id: Date.now().toString() }]); };
    const deleteLiability = (liabilityId: string) => { setLiabilities(prev => prev.filter(l => l.id !== liabilityId)); };

    const completeInvestingOnboarding = (investmentsFromOnboarding: Investment[]) => {
        setInvestments(prev => [...prev, ...investmentsFromOnboarding]);
        addNotification({
            category: 'Welcome',
            icon: '📈',
            title: 'Investment Profile Ready',
            message: 'We have tailored your investment dashboard based on your preferences.',
            action: { label: 'View Investments', view: 'Invest' }
        });
    };

    const completeInsuranceOnboarding = () => {
        insuranceOnboardingData.existingPolicies.forEach(p => {
             addInsurancePolicy({
                type: p.type as any,
                provider: p.provider,
                coverage: p.coverage,
                premium: p.premium,
                premiumFrequency: 'Annually',
                premiumDueDate: p.renewalDate,
                expiryDate: p.renewalDate,
            });
        });

        addNotification({
            category: 'Welcome',
            icon: '🛡️',
            title: 'Insurance Vault Created',
            message: 'Your policies are now tracked. Check recommendations to close gaps.',
            action: { label: 'View Vault', view: 'insurance' }
        });
    };

    const currencySymbol = CURRENCY_SYMBOLS[appSettings.system.currency] || '₹';

    const value: FinancialContextType = {
        currencySymbol,
        transactions, addTransaction, removeTransaction, updateTransaction,
        savingsGoals, addSavingsGoal, updateSavingsGoal, addFundsToGoal,
        investments, addInvestment, updateInvestment, deleteInvestment,
        insurancePolicies, addInsurancePolicy, updateInsurancePolicy, deleteInsurancePolicy,
        debts, addDebt,
        deleteAllData,
        categorySplit, setCategorySplit,
        debtPlan, setDebtPlan,
        investmentGoals, addInvestmentGoal, updateInvestmentGoal, deleteInvestmentGoal,
        addFundsToInvestmentGoal,
        notifications, addNotification, markNotificationAsRead, clearAllNotifications, deleteNotification, toggleNotificationReadStatus,
        appSettings, setAppSettings, resetAppSettings,
        user, updateUser,
        linkedAccounts, removeLinkedAccount,
        loginActivity, logout: onLogout,
        assets, addAsset, deleteAsset,
        liabilities, addLiability, deleteLiability,
        
        investmentOnboardingData, setInvestmentOnboardingData, completeInvestingOnboarding,
        insuranceOnboardingData, setInsuranceOnboardingData, completeInsuranceOnboarding,
        
        showToast,
    };

    return (
        <FinancialContext.Provider value={value}>
            <ToastNotification toast={toast} />
            <AppContent />
        </FinancialContext.Provider>
    );
};

const App: FC = () => {
    const [appKey, setAppKey] = useState(0);
    const [onboardingResult, setOnboardingResult] = useState<OnboardingResult | null>(null);
    const [restoredData, setRestoredData] = useState<StoredData | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [showSplash, setShowSplash] = useState(false);
    const [showIntro, setShowIntro] = useState(false);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem(STORAGE_KEY);
            if (savedData) {
                const parsedData = JSON.parse(savedData) as StoredData;
                if (parsedData.user) {
                    setRestoredData(parsedData);
                    setShowSplash(true);
                }
            }
        } catch (error) {
            console.error("Failed to load storage", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem(STORAGE_KEY);
        setRestoredData(undefined);
        setOnboardingResult(null);
        setShowSplash(false);
        setShowIntro(false);
        setAppKey(prev => prev + 1);
    };

    const handleOnboardingComplete = (result: OnboardingResult) => {
        setOnboardingResult(result);
        setShowIntro(true);
    }

    if (isLoading) {
        return <div className="h-full w-full bg-[#0D1117] flex items-center justify-center text-gray-400">Loading...</div>;
    }
    
    if (showSplash) {
        return <SplashScreen onFinish={() => setShowSplash(false)} />;
    }

    if (showIntro) {
        return <PremiumIntroAnimation onFinish={() => setShowIntro(false)} />;
    }
    
    if (restoredData) {
         return <AppContainer key={`restored-${appKey}`} onboardingResult={null} restoredData={restoredData} onLogout={handleLogout} />;
    }

    if (!onboardingResult) {
        return <SimpleOnboardingScreen onComplete={handleOnboardingComplete} />;
    }
    
    return <AppContainer key={`fresh-${appKey}`} onboardingResult={onboardingResult} onLogout={handleLogout} />;
};

export default App;