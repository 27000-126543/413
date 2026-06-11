import { create } from 'zustand';
import type { AdCampaign, AdConsumption } from '@/types';
import { MOCK_AD_CAMPAIGNS, MOCK_AD_CONSUMPTIONS } from '@/mocks/data';

type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'rejected';

interface AdState {
  campaigns: AdCampaign[];
  consumptions: AdConsumption[];
  loading: boolean;
  fetchCampaigns: () => Promise<void>;
  createCampaign: (data: Partial<AdCampaign>) => AdCampaign;
  updateCampaignStatus: (id: string, status: CampaignStatus) => void;
  getConsumptionByCampaign: (id: string) => AdConsumption[];
}

export const useAdStore = create<AdState>((set, get) => ({
  campaigns: [...MOCK_AD_CAMPAIGNS],
  consumptions: [...MOCK_AD_CONSUMPTIONS],
  loading: false,

  fetchCampaigns: async () => {
    const current = get().campaigns;
    const mockOnlyIds = new Set(MOCK_AD_CAMPAIGNS.map((m) => m.id));
    const userCreated = current.filter((c) => !mockOnlyIds.has(c.id));
    set({ loading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ campaigns: [...userCreated, ...MOCK_AD_CAMPAIGNS], loading: false });
  },

  createCampaign: (data) => {
    const newCampaign: AdCampaign = {
      id: `ad${Date.now()}`,
      advertiserId: data.advertiserId ?? 'u005',
      name: data.name ?? '新建广告计划',
      budget: data.budget ?? 0,
      consumed: 0,
      targeting: data.targeting ?? {
        ageRange: [18, 45],
        gender: 'all',
        regions: ['全国'],
        interests: [],
        channels: [],
        timeSlots: [[0, 23]],
      },
      creative: data.creative ?? {
        title: '',
        description: '',
        imageUrl: '',
        landingUrl: '',
        ctaText: '了解更多',
      },
      status: data.status ?? 'draft',
      startDate: data.startDate ?? new Date().toISOString().split('T')[0],
      endDate: data.endDate ?? new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      impressions: 0,
      clicks: 0,
      ctr: 0,
      createdAt: new Date().toISOString(),
      ...data,
    } as AdCampaign;
    set((state) => ({ campaigns: [newCampaign, ...state.campaigns] }));
    return newCampaign;
  },

  updateCampaignStatus: (id, status) => {
    set((state) => ({
      campaigns: state.campaigns.map((c) =>
        c.id === id ? { ...c, status } : c
      ),
    }));
  },

  getConsumptionByCampaign: (id) => {
    return get().consumptions.filter((c) => c.campaignId === id);
  },
}));
