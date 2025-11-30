import { Transaction } from '../types';

export type AIActionType = 'CREATE_SAVINGS_GOAL' | 'ADD_TRANSACTION' | 'ADD_INVESTMENT' | 'NAVIGATE';

export interface AIAction {
    type: AIActionType;
    data: any;
}

export interface ChatResponse {
    text: string;
    action?: AIAction;
}

// --- LOCAL KNOWLEDGE BASE ---
const KNOWLEDGE_BASE = [
    {
        keywords: ['sip', 'systematic', 'mutual fund'],
        response: "A Systematic Investment Plan (SIP) allows you to invest small amounts regularly. It helps in rupee-cost averaging and compounding wealth over the long term."
    },
    {
        keywords: ['debt', 'loan', 'repay', 'emi'],
        response: "To clear debt faster, consider the Avalanche method (highest interest first) to save money, or the Snowball method (smallest balance first) for psychological wins."
    },
    {
        keywords: ['emergency', 'fund', 'safety'],
        response: "An emergency fund should cover 3-6 months of essential expenses. Keep it in a high-yield savings account or liquid fund for instant access."
    },
    {
        keywords: ['50/30/20', 'rule', 'budget'],
        response: "The 50/30/20 rule suggests allocating 50% of income to needs, 30% to wants, and 20% to savings and debt repayment."
    },
    {
        keywords: ['fd', 'fixed deposit', 'safe'],
        response: "Fixed Deposits offer guaranteed returns but may not beat inflation in the long run. They are good for short-term goals."
    },
    {
        keywords: ['tax', 'save tax', '80c'],
        response: "You can save tax under Section 80C up to ₹1.5L using ELSS, PPF, or Life Insurance. Section 80D covers health insurance premiums."
    },
    {
        keywords: ['inflation', 'rising', 'cost'],
        response: "Inflation reduces your purchasing power over time. Investing in assets like Equity or Gold can help beat inflation, whereas keeping cash idle causes it to lose value."
    }
];

const GREETINGS = [
    "Hello! I'm your Local Finance Assistant. I work offline to keep your data safe.",
    "Hi there! Ask me to 'Track 500 for Lunch' or 'Create a Goal for Car'.",
    "Ready to manage your money? I'm running locally on your device.",
    "Hey! I can help you log expenses or explain financial terms."
];

// --- LOGIC ENGINE (LOCAL ONLY) ---

export const getChatResponse = async (prompt: string): Promise<ChatResponse> => {
    // Simulate processing delay for better UX
    await new Promise(resolve => setTimeout(resolve, 600));

    const lowerPrompt = prompt.toLowerCase();
    
    // 1. Greetings
    if (lowerPrompt.match(/^(hi|hello|hey|greetings|start)/)) {
        return { text: GREETINGS[Math.floor(Math.random() * GREETINGS.length)] };
    }

    // 2. ACTION: Create Savings Goal
    // Regex matches: "save for vacation 50000", "goal car 100000", "save 50k for bike"
    const goalMatch = lowerPrompt.match(/(?:save|goal|fund).*?for\s+(.*?)(?:\s+(\d[\d,]*k?))?$/i) || 
                      lowerPrompt.match(/(?:save|goal|fund)\s+(\d[\d,]*k?)\s+for\s+(.*)/i) ||
                      lowerPrompt.match(/(?:save|goal|fund)\s+(.*?)\s+(\d[\d,]*)/i);

    if (goalMatch) {
        let name = "My Goal";
        let amount = 0;

        // Helper to parse "50k" or "50000"
        const parseAmount = (str: string) => {
            if (!str) return 0;
            let val = parseFloat(str.replace(/,/g, ''));
            if (str.toLowerCase().includes('k')) val *= 1000;
            if (str.toLowerCase().includes('l')) val *= 100000;
            return val;
        };

        // Heuristics to decide which group is name vs amount
        const g1 = goalMatch[1];
        const g2 = goalMatch[2];

        if (g1 && /^\d/.test(g1)) { amount = parseAmount(g1); name = g2 || "Goal"; }
        else if (g2 && /^\d/.test(g2)) { amount = parseAmount(g2); name = g1 || "Goal"; }
        else if (g1) { name = g1; }

        // Clean up name
        name = name.replace(/\b(a|an|the)\b/g, '').trim();
        name = name.charAt(0).toUpperCase() + name.slice(1);

        if (amount > 0) {
            return {
                text: `I've prepared a new savings goal for **${name}** with a target of **₹${amount.toLocaleString()}**.`,
                action: {
                    type: 'CREATE_SAVINGS_GOAL',
                    data: {
                        name: name,
                        target: amount,
                        saved: 0,
                        emoji: '🎯',
                        color: 'from-sky-400 to-blue-500',
                        targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
                        growthRate: 7.0
                    }
                }
            };
        }
    }

    // 3. ACTION: Add Transaction (Expense/Income)
    // Regex for: "spent 500 on food", "paid 200 for cab", "salary 50000", "food 500"
    const amountRegex = /(?:rs\.?|₹)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(k|l|lakh)?/i;
    const expenseMatch = lowerPrompt.match(amountRegex);

    if (expenseMatch) {
        let amount = parseFloat(expenseMatch[1].replace(/,/g, ''));
        const multiplier = expenseMatch[2]?.toLowerCase();
        if (multiplier === 'k') amount *= 1000;
        if (multiplier === 'l' || multiplier === 'lakh') amount *= 100000;

        let category = 'Other';
        let merchant = 'Expense';
        let type: 'income' | 'expense' = 'expense';

        if (lowerPrompt.includes('salary') || lowerPrompt.includes('income') || lowerPrompt.includes('received')) { 
            type = 'income'; category = 'Salary'; merchant = 'Salary'; 
        }
        else if (lowerPrompt.includes('food') || lowerPrompt.includes('lunch') || lowerPrompt.includes('dinner') || lowerPrompt.includes('burger') || lowerPrompt.includes('pizza')) { category = 'Food'; merchant = 'Food'; }
        else if (lowerPrompt.includes('cab') || lowerPrompt.includes('uber') || lowerPrompt.includes('ola') || lowerPrompt.includes('fuel') || lowerPrompt.includes('petrol')) { category = 'Transport'; merchant = 'Travel'; }
        else if (lowerPrompt.includes('shopping') || lowerPrompt.includes('clothes') || lowerPrompt.includes('bought')) { category = 'Shopping'; merchant = 'Shopping'; }
        else if (lowerPrompt.includes('bill') || lowerPrompt.includes('electricity') || lowerPrompt.includes('wifi')) { category = 'Utilities'; merchant = 'Bill'; }
        else if (lowerPrompt.includes('rent')) { category = 'Rent'; merchant = 'Rent'; }
        else if (lowerPrompt.includes('movie') || lowerPrompt.includes('party')) { category = 'Entertainment'; merchant = 'Entertainment'; }

        return {
            text: `Recorded ${type} of **₹${amount.toLocaleString()}** under **${category}**.`,
            action: {
                type: 'ADD_TRANSACTION',
                data: {
                    merchant: merchant,
                    amount: amount,
                    category: category,
                    transactionType: type,
                    date: new Date().toISOString(),
                    isRecurring: false
                }
            }
        };
    }

    // 4. Navigation
    if (lowerPrompt.includes('go to') || lowerPrompt.includes('open') || lowerPrompt.includes('show') || lowerPrompt.includes('view')) {
        if (lowerPrompt.includes('invest')) return { text: "Opening Investment Dashboard.", action: { type: 'NAVIGATE', data: 'Invest' } };
        if (lowerPrompt.includes('save') || lowerPrompt.includes('savings')) return { text: "Opening Savings Dashboard.", action: { type: 'NAVIGATE', data: 'Save' } };
        if (lowerPrompt.includes('expense') || lowerPrompt.includes('track')) return { text: "Opening Expense Tracker.", action: { type: 'NAVIGATE', data: 'Expense' } };
        if (lowerPrompt.includes('debt') || lowerPrompt.includes('loan')) return { text: "Opening Debt Manager.", action: { type: 'NAVIGATE', data: 'debt' } };
        if (lowerPrompt.includes('tool') || lowerPrompt.includes('calc')) return { text: "Opening Calculators.", action: { type: 'NAVIGATE', data: 'tools' } };
    }

    // 5. SIP Calculation
    const sipMatch = lowerPrompt.match(/sip.*(\d{3,})/);
    if (sipMatch) {
        const amount = parseInt(sipMatch[1].replace(/,/g, ''));
        const years = 10;
        const rate = 0.12;
        const fv = amount * ((((1 + rate / 12) ** (years * 12)) - 1) / (rate / 12)) * (1 + rate / 12);
        return {
            text: `Invest **₹${amount.toLocaleString()}** monthly? In 10 years at 12%, that could be **~₹${Math.round(fv).toLocaleString()}**.`
        };
    }

    // 6. Knowledge Base
    for (const entry of KNOWLEDGE_BASE) {
        if (entry.keywords.some(k => lowerPrompt.includes(k))) {
            return { text: entry.response };
        }
    }

    // Default
    return {
        text: "I'm running locally. Try telling me to 'Spent 500 on Food', 'Salary 50k', or 'Create a goal for Bike'.",
    };
};

// --- TRANSACTION PARSER (REGEX ONLY) ---
export interface ParsedTransaction {
    merchant: string;
    amount: number;
    category: string;
    type: 'income' | 'expense' | 'investment';
}

export const parseTransactionsFromText = async (prompt: string): Promise<ParsedTransaction[]> => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));
    const transactions: ParsedTransaction[] = [];
    const segments = prompt.split(/,|\n|\s+and\s+/i);

    for (const segment of segments) {
        const cleanSegment = segment.trim();
        if (!cleanSegment) continue;
        const lower = cleanSegment.toLowerCase();

        // Extract amount
        const amountRegex = /(?:rs\.?|₹)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(k|l)?/i;
        const amountMatch = cleanSegment.match(amountRegex);

        if (amountMatch) {
            let amount = parseFloat(amountMatch[1].replace(/,/g, ''));
            const multiplier = amountMatch[2]?.toLowerCase();
            if (multiplier === 'k') amount *= 1000;
            if (multiplier === 'l') amount *= 100000;

            if (isNaN(amount) || amount === 0) continue;

            let category = 'Other';
            let type: 'income' | 'expense' | 'investment' = 'expense';
            let merchant = 'Expense';

            if (lower.includes('salary') || lower.includes('income')) { type = 'income'; category = 'Salary'; merchant = 'Salary'; }
            else if (lower.includes('food') || lower.includes('lunch') || lower.includes('dinner')) { category = 'Food'; merchant = 'Food'; }
            else if (lower.includes('grocer')) { category = 'Groceries'; merchant = 'Groceries'; }
            else if (lower.includes('cab') || lower.includes('transport') || lower.includes('fuel')) { category = 'Transport'; merchant = 'Travel'; }
            else if (lower.includes('shopping')) { category = 'Shopping'; merchant = 'Shopping'; }
            else if (lower.includes('rent')) { category = 'Rent'; merchant = 'Rent'; }
            else if (lower.includes('sip') || lower.includes('invest')) { type = 'investment'; category = 'Investment'; merchant = 'Investment'; }

            transactions.push({ merchant, amount, category, type });
        }
    }
    return transactions;
}

// --- ASSET/LIABILITY PARSER (REGEX ONLY) ---
export interface ParsedNetWorthItem {
    name: string;
    value: number;
    type: string;
    interestRate: number;
}

export const parseNetWorthItem = async (text: string, context: 'asset' | 'liability'): Promise<ParsedNetWorthItem | null> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const lower = text.toLowerCase();
    
    // Amount
    let amount = 0;
    const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*lakhs?/i);
    const kMatch = text.match(/(\d+(?:\.\d+)?)\s*k/i);
    const numMatch = text.match(/(\d{1,3}(?:,\d{3})*(?:\.\d+)?)/);

    if (lakhMatch) amount = parseFloat(lakhMatch[1]) * 100000;
    else if (kMatch) amount = parseFloat(kMatch[1]) * 1000;
    else if (numMatch) amount = parseFloat(numMatch[1].replace(/,/g, ''));

    if (amount === 0) return null;

    // Interest/Growth Rate
    let rate = 0;
    const rateMatch = text.match(/(\d+(?:\.\d+)?)\s*%/);
    if (rateMatch) rate = parseFloat(rateMatch[1]);

    // Type & Name Logic
    let type = context === 'asset' ? 'Other' : 'Other';
    let name = context === 'asset' ? 'New Asset' : 'New Liability';

    if (context === 'asset') {
        if (lower.includes('stock') || lower.includes('share')) { type = 'Investments'; name = 'Stocks'; }
        else if (lower.includes('gold')) { type = 'Other'; name = 'Gold'; }
        else if (lower.includes('fd')) { type = 'Cash'; name = 'Fixed Deposit'; }
        else if (lower.includes('home') || lower.includes('property')) { type = 'Real Estate'; name = 'Property'; }
    } else {
        if (lower.includes('credit')) { type = 'Credit Card'; name = 'Credit Card'; }
        else if (lower.includes('loan')) { type = 'Loan'; name = 'Loan'; }
    }

    return { name, value: amount, type, interestRate: rate };
}