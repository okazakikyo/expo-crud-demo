import * as ExpoLinking from 'expo-linking';
import { sharingRepository } from '../data/sharingRepository';
import { SharingLink } from '../../../types';

export class SharingService {
  async getGeneratedLinks(): Promise<SharingLink[]> {
    return sharingRepository.list();
  }

  async createSharingLink(
    expenseIds: string[],
    viewOnly = true,
    expiryDays = 7
  ): Promise<{ link: SharingLink; url: string }> {
    const link = await sharingRepository.create({
      expenseIds,
      viewOnly,
      expiryDays,
    });

    const url = ExpoLinking.createURL('share', {
      queryParams: {
        id: link.id,
        viewOnly: String(link.data.viewOnly),
        expiresAt: link.expiresAt.toISOString(),
      },
    });

    return { link, url };
  }
}

export const sharingService = new SharingService();
