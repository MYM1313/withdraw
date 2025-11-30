
import { GoogleGenAI } from "@google/genai";
import { Transaction } from '../types';

// Helper to safely get the AI client only when needed
const getAIClient = (): GoogleGenAI | null => {
    // API_KEY is injected by Vite at build time via define
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("Gemini API Key is missing. AI features will be disabled or simulated.");
        return null;
    }
    try {
        return new GoogleGenAI({ apiKey });
    } catch (e) {
        console.error("Failed to initialize Gemini client:", e);
        return null;
    }
};

interface Source {
    uri: string;
    title: string;
}

export type AIActionType = 'CREATE_SAVINGS_GOAL' | 'ADD_TRANSACTION' | 'ADD_INVESTMENT' | 'NAVIGATE';

export interface AIAction {
    type: AIActionType;
    data: any;
}

export interface ChatResponse {
    text: string;
    sources: Source[];
    action?: AIAction;
}

// --- KNOWLEDGE BASE ---
const KNOWLEDGE_BASE = [
    {
        keywords: ['sip', 'systematic', 'mutual fund'],
        response: "A Systematic Investment Plan (SIP) is a disciplined way to invest in mutual funds. By investing a fixed amount regularly, you benefit from Rupee Cost Averaging—buying more units when prices are low and fewer when high. It's ideal for long-term wealth creation."
    },
    {
        keywords: ['debt', 'loan', 'repay', 'emi'],
        response: "To manage debt effectively, consider two main strategies: \n\n1. **Avalanche Method:** Pay off loans with the highest interest rate first to save on total interest.\n2. **Snowball Method:** Pay off the smallest balances first to build momentum.\n\nWhich one sounds more appealing to you?"
    },
    {
        keywords: ['emergency', 'fund', 'safety'],
        response: "An emergency fund is your financial safety net. Financial experts recommend saving **3 to 6 months** of your essential living expenses. This money should be kept in a liquid asset like a savings account or liquid fund, accessible instantly."
    },
    {
        keywords: ['50/30/20', 'rule', 'budget'],
        response: "The 50/30/20 rule is a simple budgeting framework:\n\n• **50% for Needs:** Rent, groceries, bills.\n• **30% for Wants:** Dining out, entertainment, hobbies.\n• **20% for Savings & Debt:** SIPs, emergency fund, loan repayment.\n\nWould you like help applying this to your income?"
    },
    {
        keywords: ['fd', 'fixed deposit', 'safe'],
        response: "Fixed Deposits (FDs) offer guaranteed returns and capital safety, making them great for short-term goals (1-3 years). However, for long-term goals (>5 years), they might not beat inflation compared to equity mutual funds."
    },
    {
        keywords: ['insurance', 'term', 'health'],
        response: "Insurance is for protection, not investment. \n\n• **Term Insurance:** Pure life cover. Aim for 10-15x your annual income.\n• **Health Insurance:** Essential to protect your savings from medical emergencies. \n\nDo you have both of these in place?"
    },
    {
        keywords: ['invest', 'stock', 'market'],
        response: "Investing is about making your money work for you. If you're new, start with **Index Funds** or **Large Cap Mutual Funds** for lower risk. Remember, time in the market is more important than timing the market."
    },
    {
        keywords: ['inflation', 'value', 'cost'],
        response: "Inflation is the rate at which the general level of prices for goods and services is rising. Essentially, it means your money buys less over time. To beat inflation, you need investments (like Equity or Gold) that grow faster than the inflation rate (typically 6-7% in India)."
    },
    {
        keywords: ['compound', 'compounding', 'power'],
        response: "Compounding is the process where you earn interest on your interest. The longer you stay invested, the more powerful it becomes. Rule of 72: Divide 72 by your interest rate to see how many years it takes to double your money."
    },
    {
        keywords: ['tax', 'save tax', '80c'],
        response: "You can save tax under Section 80C (up to ₹1.5L) using ELSS Mutual Funds, PPF, EPF, or Life Insurance premiums. For health insurance, Section 80D offers additional deductions."
    }
];

const GREETINGS = [
    "Hello! I'm your AI Mentor. I can help you build a savings plan, understand investing, or manage your daily expenses. What's on your mind?",
    "Hi there! Ready to optimize your finances? Ask me to create a savings goal, track an expense, or explain a financial concept.",
    "Greetings! I'm here to help you make smarter money moves. You can ask me to 'Save for a Vacation' or 'Track ₹500 for Coffee'."
];

// --- LOGIC ENGINE ---

export const getChatResponse = async (prompt: string): Promise<ChatResponse> => {
    const ai = getAIClient();
    const lowerPrompt = prompt.toLowerCase();
    
    // Simulate "Thinking" delay (1s to 2s)
    const delay = Math.floor(Math.random() * 1000) + 1000;
    await new Promise(resolve => setTimeout(resolve, delay));

    // 1. Greetings
    if (lowerPrompt.match(/^(hi|hello|hey|greetings)/)) {
        return { text: GREETINGS[Math.floor(Math.random() * GREETINGS.length)], sources: [] };
    }

    // 2. ACTION: Create Savings Goal
    const goalMatch = lowerPrompt.match(/(?:save|goal|vacation).*?(\d{3,})/); 
    if (goalMatch) {
        const amount = parseInt(goalMatch[1].replace(/,/g, ''));
        let name = "My Goal";
        
        if (lowerPrompt.includes("vacation")) name = "Vacation";
        else if (lowerPrompt.includes("car")) name = "New Car";
        else if (lowerPrompt.includes("home")) name = "Dream Home";
        else if (lowerPrompt.includes("emergency")) name = "Emergency Fund";
        else if (lowerPrompt.includes("iphone") || lowerPrompt.includes("phone")) name = "New Phone";
        else if (lowerPrompt.includes("laptop")) name = "New Laptop";
        
        return {
            text: `I've created a new savings goal for **${name}** with a target of **₹${amount.toLocaleString()}**. \n\nConsistently contributing to this goal will help you reach it faster. Would you like to add funds to it now?`,
            sources: [],
            action: {
                type: 'CREATE_SAVINGS_GOAL',
                data: {
                    name: name,
                    target: amount,
                    saved: 0,
                    emoji: '🎯',
                    color: 'from-sky-400 to-blue-500',
                    targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0], // Default 1 year
                    growthRate: 7.0
                }
            }
        };
    }

    // 3. ACTION: Add Transaction (Expense)
    const expenseMatch = lowerPrompt.match(/(?:spent|paid|expense).*?(\d+)/);
    if (expenseMatch) {
        const amount = parseFloat(expenseMatch[1]);
        let category = 'Other';
        let merchant = 'Expense';

        if (lowerPrompt.includes('food') || lowerPrompt.includes('lunch') || lowerPrompt.includes('dinner')) { category = 'Food'; merchant = 'Food & Dining'; }
        else if (lowerPrompt.includes('grocer')) { category = 'Groceries'; merchant = 'Grocery Store'; }
        else if (lowerPrompt.includes('transport') || lowerPrompt.includes('cab') || lowerPrompt.includes('uber')) { category = 'Transport'; merchant = 'Travel'; }
        else if (lowerPrompt.includes('shop') || lowerPrompt.includes('bought')) { category = 'Shopping'; merchant = 'Shopping'; }
        else if (lowerPrompt.includes('bill') || lowerPrompt.includes('utility')) { category = 'Utilities'; merchant = 'Bill Payment'; }

        return {
            text: `Done. I've recorded an expense of **₹${amount.toLocaleString()}** under **${category}**.\n\nTracking every penny is the first step to financial freedom!`,
            sources: [],
            action: {
                type: 'ADD_TRANSACTION',
                data: {
                    merchant: merchant,
                    amount: amount,
                    category: category,
                    transactionType: 'expense',
                    date: new Date().toISOString(),
                    isRecurring: false
                }
            }
        };
    }

    // 4. Calculation Intent (Regex for "SIP of 5000" etc.)
    const sipMatch = lowerPrompt.match(/sip.*(\d{3,})/);
    if (sipMatch) {
        const amount = parseInt(sipMatch[1].replace(/,/g, ''));
        const years = 10;
        const rate = 0.12;
        const futureValue = amount * ((((1 + rate / 12) ** (years * 12)) - 1) / (rate / 12)) * (1 + rate / 12);
        
        return {
            text: `Great! Investing **₹${amount.toLocaleString()}** monthly is a powerful habit.\n\nIf you continue this for **10 years** at an average return of **12%**, your investment could grow to approximately **₹${Math.round(futureValue).toLocaleString()}**.\n\nConsistency is the key to this growth!`,
            sources: []
        };
    }

    // 5. Navigation Helpers
    if (lowerPrompt.includes('go to') || lowerPrompt.includes('show me') || lowerPrompt.includes('open')) {
        if (lowerPrompt.includes('invest')) return { text: "Taking you to the Investment section.", sources: [], action: { type: 'NAVIGATE', data: 'Invest' } };
        if (lowerPrompt.includes('save') || lowerPrompt.includes('goal')) return { text: "Opening your Savings dashboard.", sources: [], action: { type: 'NAVIGATE', data: 'Save' } };
        if (lowerPrompt.includes('expense') || lowerPrompt.includes('track')) return { text: "Here is your Expense tracker.", sources: [], action: { type: 'NAVIGATE', data: 'Expense' } };
    }

    // 6. Knowledge Base Lookup
    for (const entry of KNOWLEDGE_BASE) {
        if (entry.keywords.some(k => lowerPrompt.includes(k))) {
            return { text: entry.response, sources: [] };
        }
    }

    // 7. GenAI Logic (Fault Tolerant)
    if (!ai) {
        return {
            text: "I am currently running in offline mode because the API Key is missing. I can still help you with basic tasks like 'Create a goal', 'Track expense', or simple navigation. \n\nTry saying: 'Create a goal for Vacation of 50000' or 'Spent 500 on Food'.",
            sources: []
        };
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                role: 'user',
                parts: [{ text: `You are a helpful financial assistant for the 'MYM - Manage Your Money' app. Keep answers concise (under 50 words). User Query: ${prompt}` }]
            }
        });
        
        return {
            text: response.text || "I processed that, but have no text response.",
            sources: []
        };
    } catch (e) {
        console.warn("AI Request Failed, falling back to offline message.", e);
        return {
            text: "I'm having trouble connecting to the cloud right now. I can still help you with local commands like 'Create a goal' or 'Track expense'.",
            sources: []
        };
    }
};

// --- TRANSACTION PARSER (Enhanced) ---
export interface ParsedTransaction {
    merchant: string;
    amount: number;
    category: string;
    type: 'income' | 'expense' | 'investment';
}

export const parseTransactionsFromText = async (prompt: string): Promise<ParsedTransaction[]> => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // We primarily use Regex here for robustness, even if AI is present, 
    // to ensure deterministic behavior for this specific "Smart Add" feature in this demo.
    // If AI was critical for parsing, we would use `getAIClient()` here and try/catch around it.
    
    return parseTransactionsWithRegex(prompt);
};

const parseTransactionsWithRegex = (prompt: string): ParsedTransaction[] => {
    const transactions: ParsedTransaction[] = [];
    
    // Split by common separators
    const segments = prompt.split(/,|\n|\s+and\s+/i);

    for (const segment of segments) {
        const cleanSegment = segment.trim();
        if (!cleanSegment) continue;

        const lower = cleanSegment.toLowerCase();

        // Extract amount
        const amountRegex = /(?:rs\.?|₹)?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i;
        const amountMatch = cleanSegment.match(amountRegex);

        if (amountMatch) {
            let amount = parseFloat(amountMatch[1].replace(/,/g, ''));
            // Handle 'k' notation
            if (amountMatch[2]?.toLowerCase() === 'k') {
                amount *= 1000;
            }

            if (isNaN(amount) || amount === 0) continue;

            let category = 'Other';
            let type: 'income' | 'expense' | 'investment' = 'expense';
            let merchant = '';

            // Keyword Detection
            if (lower.includes('salary') || lower.includes('income') || lower.includes('dividend') || lower.includes('bonus') || lower.includes('credit')) { type = 'income'; category = 'Salary'; }
            else if (lower.includes('food') || lower.includes('lunch') || lower.includes('dinner') || lower.includes('burger') || lower.includes('pizza') || lower.includes('zomato') || lower.includes('swiggy')) category = 'Food';
            else if (lower.includes('grocer') || lower.includes('milk') || lower.includes('vegetable') || lower.includes('blinkit') || lower.includes('zepto') || lower.includes('instamart')) category = 'Groceries';
            else if (lower.includes('cab') || lower.includes('uber') || lower.includes('ola') || lower.includes('taxi') || lower.includes('fuel') || lower.includes('petrol') || lower.includes('diesel')) category = 'Transport';
            else if (lower.includes('movie') || lower.includes('netflix') || lower.includes('party') || lower.includes('cinema') || lower.includes('concert')) category = 'Entertainment';
            else if (lower.includes('amazon') || lower.includes('flipkart') || lower.includes('myntra') || lower.includes('clothes') || lower.includes('shopping')) category = 'Shopping';
            else if (lower.includes('sip') || lower.includes('mutual') || lower.includes('stock') || lower.includes('invest') || lower.includes('equity') || lower.includes('crypto')) { type = 'investment'; category = 'Investment'; }
            else if (lower.includes('rent') || lower.includes('maintenance')) category = 'Housing';
            else if (lower.includes('bill') || lower.includes('electricity') || lower.includes('wifi') || lower.includes('mobile') || lower.includes('recharge') || lower.includes('broadband')) category = 'Utilities';
            else if (lower.includes('received') || lower.includes('got')) type = 'income'; 

            // Heuristic Merchant Extraction
            const ignoreWords = ['i', 'paid', 'spent', 'on', 'for', 'to', 'at', 'in', 'rs', 'rupees', 'k', 'via', 'upi', 'credit', 'card', 'and', 'with', 'received', 'from', 'my'];
            const segmentWithoutAmount = cleanSegment.replace(amountMatch[0], '');
            const potentialWords = segmentWithoutAmount.split(/\s+/).filter(w => w.length > 2 && !ignoreWords.includes(w.toLowerCase()));
            
            if (potentialWords.length > 0) {
                merchant = potentialWords.slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            } else {
                merchant = category === 'Other' ? (type === 'income' ? 'Income' : 'Expense') : category;
            }

            transactions.push({
                merchant,
                amount,
                category,
                type
            });
        }
    }

    return transactions;
}

// --- ASSET/LIABILITY PARSER ---
export interface ParsedNetWorthItem {
    name: string;
    value: number;
    type: string;
    interestRate: number;
}

export const parseNetWorthItem = async (text: string, context: 'asset' | 'liability'): Promise<ParsedNetWorthItem | null> => {
    // Simulate simple processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Use regex heuristic parsing as robust offline fallback
    const lower = text.toLowerCase();
    
    // 1. Extract Amount
    let amount = 0;
    const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*lakhs?/i);
    const kMatch = text.match(/(\d+(?:\.\d+)?)\s*k/i);
    const crMatch = text.match(/(\d+(?:\.\d+)?)\s*cr/i);
    const numMatch = text.match(/(\d{1,3}(?:,\d{3})*(?:\.\d+)?)/);

    if (lakhMatch) amount = parseFloat(lakhMatch[1]) * 100000;
    else if (crMatch) amount = parseFloat(crMatch[1]) * 10000000;
    else if (kMatch) amount = parseFloat(kMatch[1]) * 1000;
    else if (numMatch) amount = parseFloat(numMatch[1].replace(/,/g, ''));

    if (amount === 0) return null;

    // 2. Extract Interest Rate
    let rate = 0;
    const rateMatch = text.match(/(\d+(?:\.\d+)?)\s*%/);
    if (rateMatch) rate = parseFloat(rateMatch[1]);

    // 3. Determine Type & Name
    let type = context === 'asset' ? 'Other' : 'Other';
    let name = 'New Entry';

    if (context === 'asset') {
        if (lower.includes('stock') || lower.includes('share') || lower.includes('equity')) { type = 'Investments'; name = 'Stocks'; }
        else if (lower.includes('gold') || lower.includes('jewelry')) { type = 'Other'; name = 'Gold'; }
        else if (lower.includes('fd') || lower.includes('deposit')) { type = 'Cash'; name = 'Fixed Deposit'; }
        else if (lower.includes('real estate') || lower.includes('property') || lower.includes('land') || lower.includes('house')) { type = 'Real Estate'; name = 'Real Estate'; }
        else if (lower.includes('cash') || lower.includes('bank')) { type = 'Cash'; name = 'Cash'; }
        else if (lower.includes('crypto') || lower.includes('bitcoin')) { type = 'Investments'; name = 'Crypto'; }
        
        const words = text.split(' ');
        const nonNumberWords = words.filter(w => isNaN(parseFloat(w)) && !w.includes('%') && !['lakh', 'k', 'cr'].some(u => w.toLowerCase().includes(u)));
        if (nonNumberWords.length > 0) {
            name = nonNumberWords.slice(0, 3).join(' ').replace(/of|in|at|my/gi, '').trim() || name;
            name = name.charAt(0).toUpperCase() + name.slice(1);
        }

    } else { // Liability
        if (lower.includes('credit') || lower.includes('card')) { type = 'Credit Card'; name = 'Credit Card Debt'; }
        else if (lower.includes('home') || lower.includes('mortgage')) { type = 'Loan'; name = 'Home Loan'; }
        else if (lower.includes('car') || lower.includes('vehicle')) { type = 'Loan'; name = 'Car Loan'; }
        else if (lower.includes('personal') || lower.includes('loan')) { type = 'Loan'; name = 'Personal Loan'; }
        else if (lower.includes('emi')) { type = 'EMI'; name = 'EMI'; }
        
        const words = text.split(' ');
        const nonNumberWords = words.filter(w => isNaN(parseFloat(w)) && !w.includes('%') && !['lakh', 'k', 'cr'].some(u => w.toLowerCase().includes(u)));
        if (nonNumberWords.length > 0) {
             name = nonNumberWords.slice(0, 3).join(' ').replace(/debt|loan|of|in|for/gi, '').trim() || name;
             name = name.charAt(0).toUpperCase() + name.slice(1);
        }
    }

    return {
        name,
        value: amount,
        type,
        interestRate: rate
    };
}
