export interface Transaction {
  id: string;
  merchant: string;
  logoText: string;
  date: string;
  category: string;
  method: string;
  amount: number; // Positive for income (deposits), Negative for expenses
}

export interface Budget {
  id: string;
  name: string;
  type: string; // 'essential' | 'discretionary' | 'fixed'
  spent: number;
  cap: number;
  icon: string; // lucide icon name
}

export interface WealthGoal {
  id: string;
  name: string;
  current: number;
  target: number;
  status: 'On Track' | 'Needs Attention' | 'Steady Progress';
  icon: string; // lucide icon name
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
