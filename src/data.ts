import { Transaction, Budget, WealthGoal, Message } from './types.ts';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    merchant: 'Whole Foods Market',
    logoText: 'WF',
    date: 'Oct 24, 2023',
    category: 'Food & Dining',
    method: 'Visa •••• 4242',
    amount: -142.50,
  },
  {
    id: 'tx-2',
    merchant: 'PG&E Utility',
    logoText: 'PG',
    date: 'Oct 22, 2023',
    category: 'Housing',
    method: 'Bank Acct •••• 1122',
    amount: -95.00,
  },
  {
    id: 'tx-3',
    merchant: 'Acme Inc. Payroll',
    logoText: 'AI',
    date: 'Oct 15, 2023',
    category: 'Income',
    method: 'Direct Deposit',
    amount: 4200.00,
  },
  {
    id: 'tx-4',
    merchant: 'Uber Rides',
    logoText: 'UB',
    date: 'Oct 12, 2023',
    category: 'Transport',
    method: 'Amex •••• 1001',
    amount: -24.50,
  },
];

export const INITIAL_BUDGETS: Budget[] = [
  {
    id: 'bg-1',
    name: 'Groceries',
    type: 'Essential',
    spent: 450,
    cap: 600,
    icon: 'ShoppingCart',
  },
  {
    id: 'bg-2',
    name: 'Entertainment',
    type: 'Discretionary',
    spent: 380,
    cap: 400,
    icon: 'Film',
  },
  {
    id: 'bg-3',
    name: 'Rent & Utilities',
    type: 'Fixed Cost',
    spent: 1800,
    cap: 1800,
    icon: 'Home',
  },
];

export const INITIAL_GOALS: WealthGoal[] = [
  {
    id: 'gl-1',
    name: 'Emergency Fund',
    current: 10000,
    target: 15000,
    status: 'On Track',
    icon: 'PiggyBank',
  },
  {
    id: 'gl-2',
    name: 'Summer Vacation',
    current: 2500,
    target: 5000,
    status: 'Needs Attention',
    icon: 'Navigation',
  },
  {
    id: 'gl-3',
    name: 'Home Down Payment',
    current: 45000,
    target: 100000,
    status: 'Steady Progress',
    icon: 'Home',
  },
];

export const INITIAL_CHAT: Message[] = [
  {
    id: 'msg-rec-1',
    sender: 'ai',
    text: `Greetings! I am user-coaching assistant Apex AI Money Coach. I am watching over your financial intelligence. Here are two critical insights:

🚨 **Subscription Anomaly**: Your monthly billing for **Cloud Services** has increased by **12%** compared to last month. This breaks your rule restricting variance to 5%.

💡 **Idle Capital Opportunity**: You hold **$3,500** in unallocated cash in your checking account. Moving this to your High-Yield Vault (currently at 4.2% APY) could generate an extra $12/month in passive yield.

How else can I assist with your financial analytics today?`,
    timestamp: 'Just now',
  },
];
