export type Account = 'First Direct' | 'Starling';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  vendor: string;
  amount: number;
  account: Account;
  splitwise: boolean;
  notes: string;
  onSplitwiseApp?: boolean;
  directSplit?: boolean;
}

export interface CategoryBudget {
  name: string;
  budget: number | null;
}

export interface AppData {
  transactions: Transaction[];
  categories: CategoryBudget[];
  startingMoney: number;
  month: string; // YYYY-MM
}

export const DEFAULT_CATEGORIES: CategoryBudget[] = [
  { name: 'Coffee', budget: 70 },
  { name: 'Drinks Out', budget: 160 },
  { name: 'Entertainment', budget: 30 },
  { name: 'Food', budget: 250 },
  { name: 'Food Delivery', budget: 100 },
  { name: 'Food Out', budget: 250 },
  { name: 'Gifts', budget: 35 },
  { name: 'Home', budget: null },
  { name: 'Medical', budget: 30 },
  { name: 'Nicotine', budget: 40 },
  { name: 'Personal Items', budget: 150 },
  { name: 'Subscriptions', budget: 115 },
  { name: 'Travel', budget: 150 },
  { name: 'Utilities', budget: 150 },
  { name: 'Other', budget: 5 },
  { name: 'Rent', budget: 1000 },
  { name: 'Savings', budget: 5000 },
];

export const EXCLUDED_FROM_DISCRETIONARY = ['Rent', 'Savings'];
