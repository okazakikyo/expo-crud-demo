import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Database, Json } from '../../../shared/types/database';
import {
  Expense,
  ExpenseCategory,
  ExpenseFormData,
  OcrData,
} from '../../../types';
import { isSupabaseConfigured, supabase } from '../../../lib/supabase/client';

const EXPENSES_STORAGE_KEY = '@expense_app/expenses';

type ExpenseRow = Database['public']['Tables']['expenses']['Row'];
type ExpenseInsert = Database['public']['Tables']['expenses']['Insert'];

const seedExpenses = (): Expense[] => {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

  return [
    {
      id: '1',
      amount: 150000,
      currency: 'VND',
      category: 'food',
      description: 'An toi voi ban be',
      date: oneWeekAgo,
      paymentMethod: 'cash',
      tags: ['nha hang', 'ban be'],
      createdAt: oneWeekAgo,
      updatedAt: oneWeekAgo,
    },
    {
      id: '2',
      amount: 50000,
      currency: 'VND',
      category: 'transport',
      description: 'Do xang xe may',
      date: twoDaysAgo,
      paymentMethod: 'cash',
      tags: ['xang', 'xe may'],
      createdAt: twoDaysAgo,
      updatedAt: twoDaysAgo,
    },
    {
      id: '3',
      amount: 300000,
      currency: 'VND',
      category: 'shopping',
      description: 'Mua quan ao moi',
      date: now,
      paymentMethod: 'credit_card',
      tags: ['thoi trang'],
      createdAt: now,
      updatedAt: now,
    },
  ];
};

const mapRowToExpense = (row: ExpenseRow): Expense => ({
  id: row.id,
  amount: row.amount,
  currency: row.currency,
  category: row.category,
  description: row.description,
  date: new Date(row.date),
  receiptImageUri: row.receipt_image_path ?? undefined,
  ocrData: (row.ocr_data as OcrData | null) ?? undefined,
  paymentMethod: row.payment_method,
  tags: row.tags ?? [],
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

const mapExpenseToInsert = (data: ExpenseFormData): ExpenseInsert => ({
  amount: data.amount,
  currency: data.currency,
  category: data.category,
  description: data.description,
  date: data.date.toISOString(),
  receipt_image_path: data.receiptImageUri ?? null,
  ocr_data: (data.ocrData as unknown as Json | null) ?? null,
  payment_method: data.paymentMethod,
  tags: data.tags,
});

const parseLocalExpense = (input: Expense): Expense => ({
  ...input,
  date: new Date(input.date),
  createdAt: new Date(input.createdAt),
  updatedAt: new Date(input.updatedAt),
  ocrData: input.ocrData
    ? {
        ...input.ocrData,
        date: input.ocrData.date ? new Date(input.ocrData.date) : undefined,
      }
    : undefined,
});

const loadLocalExpenses = async (): Promise<Expense[]> => {
  const storedExpenses = await AsyncStorage.getItem(EXPENSES_STORAGE_KEY);

  if (!storedExpenses) {
    const seeded = seedExpenses();
    await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  return (JSON.parse(storedExpenses) as Expense[]).map(parseLocalExpense);
};

const saveLocalExpenses = async (expenses: Expense[]): Promise<void> => {
  await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
};

const logRemoteFallback = (action: string, error: unknown) => {
  console.warn(`[expenses] Falling back to local storage for ${action}.`, error);
};

const listLocalExpenses = async (): Promise<Expense[]> => {
  const expenses = await loadLocalExpenses();
  return [...expenses].sort((a, b) => b.date.getTime() - a.date.getTime());
};

const getLocalExpenseById = async (id: string): Promise<Expense | null> => {
  const expenses = await loadLocalExpenses();
  return expenses.find((expense) => expense.id === id) ?? null;
};

const createLocalExpense = async (payload: ExpenseFormData): Promise<Expense> => {
  const expenses = await loadLocalExpenses();
  const now = new Date();
  const nextExpense: Expense = {
    ...payload,
    id: `${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };

  expenses.unshift(nextExpense);
  await saveLocalExpenses(expenses);
  return nextExpense;
};

const updateLocalExpense = async (
  id: string,
  payload: Partial<ExpenseFormData>
): Promise<Expense | null> => {
  const expenses = await loadLocalExpenses();
  const index = expenses.findIndex((expense) => expense.id === id);

  if (index === -1) {
    return null;
  }

  const nextExpense: Expense = {
    ...expenses[index],
    ...payload,
    updatedAt: new Date(),
  };

  expenses[index] = nextExpense;
  await saveLocalExpenses(expenses);
  return nextExpense;
};

const removeLocalExpense = async (id: string): Promise<boolean> => {
  const expenses = await loadLocalExpenses();
  const nextExpenses = expenses.filter((expense) => expense.id !== id);

  if (nextExpenses.length === expenses.length) {
    return false;
  }

  await saveLocalExpenses(nextExpenses);
  return true;
};

export const expenseRepository = {
  async list(): Promise<Expense[]> {
    if (!isSupabaseConfigured || !supabase) {
      return listLocalExpenses();
    }

    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .order('date', { ascending: false });

      if (error) {
        throw error;
      }

      return (data ?? []).map(mapRowToExpense);
    } catch (error) {
      logRemoteFallback('list', error);
      return listLocalExpenses();
    }
  },

  async getById(id: string): Promise<Expense | null> {
    if (!isSupabaseConfigured || !supabase) {
      return getLocalExpenseById(id);
    }

    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return data ? mapRowToExpense(data) : null;
    } catch (error) {
      logRemoteFallback('getById', error);
      return getLocalExpenseById(id);
    }
  },

  async create(payload: ExpenseFormData): Promise<Expense> {
    if (!isSupabaseConfigured || !supabase) {
      return createLocalExpense(payload);
    }

    try {
      const { data, error } = await supabase
        .from('expenses')
        .insert(mapExpenseToInsert(payload))
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return mapRowToExpense(data);
    } catch (error) {
      logRemoteFallback('create', error);
      return createLocalExpense(payload);
    }
  },

  async update(id: string, payload: Partial<ExpenseFormData>): Promise<Expense | null> {
    if (!isSupabaseConfigured || !supabase) {
      return updateLocalExpense(id, payload);
    }

    const updates: Database['public']['Tables']['expenses']['Update'] = {
      updated_at: new Date().toISOString(),
    };

    if (payload.amount !== undefined) updates.amount = payload.amount;
    if (payload.currency !== undefined) updates.currency = payload.currency;
    if (payload.category !== undefined) updates.category = payload.category;
    if (payload.description !== undefined) updates.description = payload.description;
    if (payload.date !== undefined) updates.date = payload.date.toISOString();
    if (payload.paymentMethod !== undefined) updates.payment_method = payload.paymentMethod;
    if (payload.tags !== undefined) updates.tags = payload.tags;
    if (payload.receiptImageUri !== undefined) {
      updates.receipt_image_path = payload.receiptImageUri ?? null;
    }
    if (payload.ocrData !== undefined) {
      updates.ocr_data = (payload.ocrData as unknown as Json | null) ?? null;
    }

    try {
      const { data, error } = await supabase
        .from('expenses')
        .update(updates)
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (error) {
        throw error;
      }

      return data ? mapRowToExpense(data) : null;
    } catch (error) {
      logRemoteFallback('update', error);
      return updateLocalExpense(id, payload);
    }
  },

  async remove(id: string): Promise<boolean> {
    if (!isSupabaseConfigured || !supabase) {
      return removeLocalExpense(id);
    }

    try {
      const { error } = await supabase.from('expenses').delete().eq('id', id);

      if (error) {
        throw error;
      }

      return true;
    } catch (error) {
      logRemoteFallback('remove', error);
      return removeLocalExpense(id);
    }
  },

  async getByDateRange(startDate: Date, endDate: Date): Promise<Expense[]> {
    const expenses = await this.list();
    return expenses.filter(
      (expense) => expense.date >= startDate && expense.date <= endDate
    );
  },

  async getByCategory(category: ExpenseCategory): Promise<Expense[]> {
    const expenses = await this.list();
    return expenses.filter((expense) => expense.category === category);
  },
};
