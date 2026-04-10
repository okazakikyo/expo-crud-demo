import { expenseRepository } from '../data/expenseRepository';
import { Expense, ExpenseCategory, ExpenseFormData } from '../../../types';

export class ExpenseService {
  async getAllExpenses(): Promise<Expense[]> {
    return expenseRepository.list();
  }

  async getExpense(id: string): Promise<Expense | null> {
    return expenseRepository.getById(id);
  }

  async createExpense(data: ExpenseFormData): Promise<Expense> {
    return expenseRepository.create(data);
  }

  async updateExpense(
    id: string,
    data: Partial<ExpenseFormData>
  ): Promise<Expense | null> {
    return expenseRepository.update(id, data);
  }

  async deleteExpense(id: string): Promise<boolean> {
    return expenseRepository.remove(id);
  }

  async getExpensesByCategory(category: ExpenseCategory): Promise<Expense[]> {
    return expenseRepository.getByCategory(category);
  }

  async getExpensesByDateRange(startDate: Date, endDate: Date): Promise<Expense[]> {
    return expenseRepository.getByDateRange(startDate, endDate);
  }

  async getExpensesByMonth(year: number, month: number): Promise<Expense[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);
    return this.getExpensesByDateRange(startDate, endDate);
  }

  async getTotalAmountByCategory(): Promise<Record<ExpenseCategory, number>> {
    const expenses = await this.getAllExpenses();
    const totals: Record<ExpenseCategory, number> = {
      food: 0,
      transport: 0,
      shopping: 0,
      entertainment: 0,
      health: 0,
      education: 0,
      bills: 0,
      housing: 0,
      travel: 0,
      other: 0,
    };

    expenses.forEach((expense) => {
      totals[expense.category] += expense.amount;
    });

    return totals;
  }

  async getMonthlySummary(year: number, month: number): Promise<{
    total: number;
    byCategory: Record<ExpenseCategory, number>;
  }> {
    const monthlyExpenses = await this.getExpensesByMonth(year, month);
    const byCategory: Record<ExpenseCategory, number> = {
      food: 0,
      transport: 0,
      shopping: 0,
      entertainment: 0,
      health: 0,
      education: 0,
      bills: 0,
      housing: 0,
      travel: 0,
      other: 0,
    };

    let total = 0;

    monthlyExpenses.forEach((expense) => {
      total += expense.amount;
      byCategory[expense.category] += expense.amount;
    });

    return { total, byCategory };
  }
}

export const expenseService = new ExpenseService();
