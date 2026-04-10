export interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: ExpenseCategory;
  description: string;
  date: Date;
  receiptImageUri?: string;
  ocrData?: OcrData;
  paymentMethod: PaymentMethod;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type ExpenseFormData = Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>;

export type ExpenseCategory = 
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'health'
  | 'education'
  | 'bills'
  | 'housing'
  | 'travel'
  | 'other';

export type PaymentMethod = 
  | 'cash'
  | 'credit_card'
  | 'debit_card'
  | 'bank_transfer'
  | 'digital_wallet'
  | 'other';

export interface OcrData {
  rawText: string;
  merchantName?: string;
  merchantAddress?: string;
  totalAmount?: number;
  subtotal?: number;
  tax?: number;
  currency?: string;
  confidence?: number;
  provider?: string;
  date?: Date;
  items?: OcrItem[];
}

export interface OcrItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface SharingLink {
  id: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
  data: SharedExpenseData;
}

export interface SharedExpenseData {
  expenseIds: string[];
  viewOnly: boolean;
}

export interface AppTheme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    error: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    info: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

// For backward compatibility with existing code
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type TaskFormData = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;

export type TaskPriority = 'low' | 'medium' | 'high';
