export interface WorkerProposal {
  id: string;
  projectId: string;
  projectTitle: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  proposal: string;
  proposedHours?: number | null;
  proposedHourlyRate?: number | null;
  proposedBudget?: number | null;
  appliedAt: string;
  isBoosted: boolean;
  boostStatus?: string;
  budgetType: 'FIXED' | 'HOURLY';
  level: 'Entry' | 'Intermediate' | 'Expert';
  scope: 'SMALL' | 'MEDIUM' | 'LARGE';
  deadline: string;
  projectStatus: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  requester: {
    id: string;
    companyName?: string;
    paymentIsVerified: boolean;
    totalSpent: number;
    totalHires: number;
  };
  daysAgo: number;
  isAvailableNow: boolean;
}

export interface WorkerOffer {
  id: string;
  projectId: string;
  projectTitle: string;
  offerAmount: number;
  offerMessage: string;
  offeredAt: string;
  requester: {
    id: string;
    companyName?: string;
    paymentIsVerified: boolean;
    totalSpent: number;
    totalHires: number;
  };
  daysAgo: number;
  isAvailableNow: boolean;
}

export interface WorkerProposalsOffers {
  activeProposals: WorkerProposal[];
  offers: WorkerOffer[];
  interviewInvitations: WorkerProposal[];
  submittedProposals: WorkerProposal[];
  archivedProposals: WorkerProposal[];
}

export type ProposalStatus = 'active' | 'archived';
export type OfferType = 'offers' | 'interviews' | 'featured';
