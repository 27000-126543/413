import { create } from 'zustand';
import type { AuditRecord, CopyrightTicket } from '@/types';
import { MOCK_AUDIT_RECORDS, MOCK_COPYRIGHT_TICKETS } from '@/mocks/data';

interface AuditResult {
  result: 'pass' | 'reject' | 'pending';
  comment: string;
}

interface ArbitrationParams {
  decision: 'upheld' | 'dismissed';
  reason: string;
  awardedAmount?: number;
}

interface AuditState {
  auditRecords: AuditRecord[];
  tickets: CopyrightTicket[];
  loading: boolean;
  fetchTickets: () => Promise<void>;
  getTicketById: (id: string) => CopyrightTicket | undefined;
  auditVideo: (videoId: string, result: AuditResult['result'], comment: string) => AuditRecord;
  arbitrateTicket: (ticketId: string, decision: ArbitrationParams['decision'], reason: string, awardedAmount?: number) => void;
}

export const useAuditStore = create<AuditState>((set, get) => ({
  auditRecords: [...MOCK_AUDIT_RECORDS],
  tickets: [...MOCK_COPYRIGHT_TICKETS],
  loading: false,

  fetchTickets: async () => {
    set({ loading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    const current = get().tickets;
    const arbitratedMap = new Map<string, CopyrightTicket>();
    current.forEach((t) => {
      if (t.arbitration) {
        arbitratedMap.set(t.id, t);
      }
    });
    const merged = MOCK_COPYRIGHT_TICKETS.map((mt) => {
      const arbitrated = arbitratedMap.get(mt.id);
      return arbitrated ? arbitrated : mt;
    });
    arbitratedMap.forEach((t, id) => {
      if (!merged.find((m) => m.id === id)) {
        merged.push(t);
      }
    });
    set({ tickets: merged, loading: false });
  },

  getTicketById: (id) => {
    return get().tickets.find((t) => t.id === id);
  },

  auditVideo: (videoId, result, comment) => {
    const newRecord: AuditRecord = {
      id: `a${Date.now()}`,
      videoId,
      auditorId: 'u003',
      auditorName: 'auditor01',
      aiScore: 0,
      aiFlags: [],
      result,
      comment,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      auditRecords: [newRecord, ...state.auditRecords],
    }));
    return newRecord;
  },

  arbitrateTicket: (ticketId, decision, reason, awardedAmount) => {
    set((state) => ({
      tickets: state.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: decision,
              arbitration: {
                arbitratorId: 'u006',
                arbitratorName: 'admin01',
                decision,
                reason,
                awardedAmount,
                decidedAt: new Date().toISOString(),
              },
            }
          : t
      ),
    }));
  },
}));
