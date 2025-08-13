export interface WorkerResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  title: string;
  pictureUrl?: string;
  rating?: number;
  hourlyRate?: number;
}

export interface ContractResponseDto {
  id: string;
  title: string;
  description: string;
  status: string;
  contractType: string;
  startDate: string;
  endDate?: string;
  expectedEndDate?: string;
  totalBudget?: number;
  totalHours?: number;
  hourlyRate?: number;
  totalPaid: number;
  totalBilled: number;
  isOnTime?: boolean;
  isOnBudget?: boolean;
  qualityRating?: number;
  communicationRating?: number;
  overallRating?: number;
  worker: WorkerResponseDto;
  project: ProjectResponseDto;
  payments: ContractPaymentResponseDto[];
  milestones: MilestoneResponseDto[];
}

export interface HiredTalentsResponseDto {
  contracts: ContractResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProjectResponseDto {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budgetType: string;
  budget?: number;
  hourlyFrom?: number;
  hourlyTo?: number;
}

export interface ContractPaymentResponseDto {
  id: string;
  amount: number;
  status: string;
  description: string;
  paymentDate?: string;
  currency: string;
}

export interface MilestoneResponseDto {
  id: string;
  title: string;
  status: string;
  description: string;
  amount: number;
  dueDate: string;
  submittedAt?: string;
  approvedAt?: string;
}
