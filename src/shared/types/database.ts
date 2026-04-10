import type { ExpenseCategory, PaymentMethod } from '../../types';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      expenses: {
        Row: {
          id: string;
          user_id: string | null;
          amount: number;
          currency: string;
          category: ExpenseCategory;
          description: string;
          date: string;
          receipt_image_path: string | null;
          ocr_data: Json | null;
          payment_method: PaymentMethod;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          amount: number;
          currency?: string;
          category: ExpenseCategory;
          description: string;
          date: string;
          receipt_image_path?: string | null;
          ocr_data?: Json | null;
          payment_method: PaymentMethod;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['expenses']['Insert']>;
        Relationships: [];
      };
      sharing_links: {
        Row: {
          id: string;
          user_id: string | null;
          expense_ids: string[];
          view_only: boolean;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          expense_ids: string[];
          view_only: boolean;
          expires_at: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['sharing_links']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
