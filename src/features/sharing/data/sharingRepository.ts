import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSupabaseConfigured, supabase } from '../../../lib/supabase/client';
import type { Database } from '../../../shared/types/database';
import { SharingLink } from '../../../types';

const SHARING_LINKS_STORAGE_KEY = '@expense_app/sharing_links';

type SharingRow = Database['public']['Tables']['sharing_links']['Row'];

const mapRowToSharingLink = (row: SharingRow): SharingLink => ({
  id: row.id,
  userId: row.user_id ?? 'anonymous',
  createdAt: new Date(row.created_at),
  expiresAt: new Date(row.expires_at),
  data: {
    expenseIds: row.expense_ids,
    viewOnly: row.view_only,
  },
});

const parseLocalLink = (link: SharingLink): SharingLink => ({
  ...link,
  createdAt: new Date(link.createdAt),
  expiresAt: new Date(link.expiresAt),
});

const loadLocalLinks = async (): Promise<SharingLink[]> => {
  const storedLinks = await AsyncStorage.getItem(SHARING_LINKS_STORAGE_KEY);
  if (!storedLinks) {
    return [];
  }

  return (JSON.parse(storedLinks) as SharingLink[]).map(parseLocalLink);
};

const saveLocalLinks = async (links: SharingLink[]): Promise<void> => {
  await AsyncStorage.setItem(SHARING_LINKS_STORAGE_KEY, JSON.stringify(links));
};

const logRemoteFallback = (action: string, error: unknown) => {
  console.warn(`[sharing] Falling back to local storage for ${action}.`, error);
};

const createLocalSharingLink = async (payload: {
  expenseIds: string[];
  viewOnly: boolean;
  expiryDays: number;
}): Promise<SharingLink> => {
  const createdAt = new Date();
  const expiresAt = new Date(
    createdAt.getTime() + payload.expiryDays * 24 * 60 * 60 * 1000
  );

  const nextLink: SharingLink = {
    id: `share_${Date.now()}`,
    userId: 'local-user',
    createdAt,
    expiresAt,
    data: {
      expenseIds: payload.expenseIds,
      viewOnly: payload.viewOnly,
    },
  };

  const links = await loadLocalLinks();
  await saveLocalLinks([nextLink, ...links]);
  return nextLink;
};

export const sharingRepository = {
  async list(): Promise<SharingLink[]> {
    if (!isSupabaseConfigured || !supabase) {
      return loadLocalLinks();
    }

    try {
      const { data, error } = await supabase
        .from('sharing_links')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return (data ?? []).map(mapRowToSharingLink);
    } catch (error) {
      logRemoteFallback('list', error);
      return loadLocalLinks();
    }
  },

  async create(payload: {
    expenseIds: string[];
    viewOnly: boolean;
    expiryDays: number;
  }): Promise<SharingLink> {
    const createdAt = new Date();
    const expiresAt = new Date(
      createdAt.getTime() + payload.expiryDays * 24 * 60 * 60 * 1000
    );

    if (!isSupabaseConfigured || !supabase) {
      return createLocalSharingLink(payload);
    }

    try {
      const { data, error } = await supabase
        .from('sharing_links')
        .insert({
          expense_ids: payload.expenseIds,
          view_only: payload.viewOnly,
          expires_at: expiresAt.toISOString(),
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return mapRowToSharingLink(data);
    } catch (error) {
      logRemoteFallback('create', error);
      return createLocalSharingLink(payload);
    }
  },
};
