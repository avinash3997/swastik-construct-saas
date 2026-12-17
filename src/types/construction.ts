export type UserRole = 'company' | 'supervisor' | 'engineer' | 'admin';

export type EntryStatus =
  | 'Pending Verification'
  | 'Verified'
  | 'Approved'
  | 'Revision Requested';

export interface Company {
  id: string;
  name: string;
  registrationNo: string;
  address: string;
  joinCode: string; // e.g., SWK-4821 for staff to join
  createdAt: string;
}

export interface User {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status?: 'active' | 'suspended';
  passwordHash: string;
  createdAt: string;
}

export type SkillType = 'Skilled' | 'Unskilled';
export type BillingBasis = 'Hourly' | 'Daily' | 'Per Trip';
export type MiscExpenseType = 'Fooding & Lodging' | 'Miscellaneous';
export type ProjectStatus = 'Active' | 'Completed' | 'On Hold';
export type DocumentCategory =
  | 'Signed Contract BOQ'
  | 'Project Estimate'
  | 'Other Official Document';

export interface ProjectDocumentMeta {
  id: string;
  category: DocumentCategory;
  title: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
  isSignedStamped: boolean;
}

export interface WorkflowAudit {
  status?: EntryStatus;
  enteredBy?: string;
  verifiedBy?: string;
  approvedBy?: string;
  reviewNote?: string;
}

export interface BOQItem {
  id: string;
  code: string;
  description: string;
  unit: string;
  contractQty: number;
  unitRate: number;
}

export interface MBEntry extends WorkflowAudit {
  id: string;
  date: string;
  boqCode: string;
  siteSection: string;
  particular: string;
  no: number;
  length: number;
  breadth: number;
  height: number;
  remark: string;
}

export type WorkUnit = 'cumec' | 'sqm' | 'rm' | 'kg' | 'nos';

export interface DailyWorkEntry extends WorkflowAudit {
  id: string;
  date: string;
  boqCode: string; // Manual input (or matched to BOQ Master)
  workCategory: string; // e.g. Excavation, Soling, PCC, RCC
  structureType: string; // e.g. Drain, Foundation, Wall
  unit: WorkUnit;
  no: number;
  length: number;
  breadth: number;
  height: number;
  executedQty: number; // Auto-calculated from unit & L×B×H
  unitRate?: number; // Optional manual rate for Engineer/Company if BOQ not in Master
  remarks: string;
}

export interface LaborEntry extends WorkflowAudit {
  id: string;
  date: string;
  boqCode: string;
  category: string;
  skillType: SkillType;
  headcount: number;
  dailyRate: number;
  otHours: number;
  otRate: number;
  remarks: string;
}

export interface MaterialEntry extends WorkflowAudit {
  id: string;
  date: string;
  boqCode: string;
  materialName: string;
  unit: string;
  quantity: number;
  unitRate: number;
  transportCost: number;
  supplierChallan: string;
}

export interface MachineFuelEntry extends WorkflowAudit {
  id: string;
  date: string;
  boqCode: string;
  machineName: string;
  billingBasis: BillingBasis;
  units: number;
  rentalRate: number;
  operatorCost: number;
  fuelLiters: number;
  fuelRate: number;
}

export interface FoodMiscEntry extends WorkflowAudit {
  id: string;
  date: string;
  expenseType: MiscExpenseType;
  description: string;
  quantity: number;
  unitRate: number;
  voucher: string;
  remarks: string;
}

export interface Project {
  id: string;
  companyId: string;
  assignedSupervisorIds: string[];
  assignedEngineerIds: string[];
  name: string;
  contractId: string;
  client: string;
  location: string;
  duration: string;
  currency: string;
  supervisorName: string;
  subEngineerName: string;
  targetMarginPct: number;
  status: ProjectStatus;
  updatedAt: string;
  boqItems: BOQItem[];
  mbEntries: MBEntry[];
  dailyWorkLogs: DailyWorkEntry[];
  laborLogs: LaborEntry[];
  materialLogs: MaterialEntry[];
  machineFuelLogs: MachineFuelEntry[];
  foodMiscLogs: FoodMiscEntry[];
  documents?: ProjectDocumentMeta[];
}

export interface ComputedBOQItem extends BOQItem {
  totalAmount: number;
  executedQty: number;
  remainingQty: number;
  earnedValue: number;
  progressPct: number;
}

export interface ComputedDailyComparison {
  date: string;
  month: string;
  earnedBoqValue: number;
  laborCost: number;
  materialCost: number;
  machineCost: number;
  fuelCost: number;
  foodingCost: number;
  miscCost: number;
  totalExpense: number;
  dailyProfitLoss: number;
  cumulativeProfitLoss: number;
}

export interface ComputedMonthlySummary {
  month: string;
  earnedBoqValue: number;
  laborCost: number;
  materialCost: number;
  machineCost: number;
  fuelCost: number;
  foodingCost: number;
  miscCost: number;
  totalCost: number;
  netProfitLoss: number;
  marginPct: number;
}

export interface ProjectSummary {
  totalContractBoqValue: number;
  earnedBoqValueToDate: number;
  totalActualExpense: number;
  netProfitLoss: number;
  overallMarginPct: number;
  physicalProgressPct: number;
  totalLaborCost: number;
  totalMaterialCost: number;
  totalMachineCost: number;
  totalFuelCost: number;
  totalFoodingCost: number;
  totalMiscCost: number;
  computedBoq: ComputedBOQItem[];
  dailyComparison: ComputedDailyComparison[];
  monthlySummary: ComputedMonthlySummary[];
}

export interface CmsStep {
  step: string;
  title: string;
  desc: string;
  roleTag: string;
}

export interface CmsFeature {
  id: string;
  title: string;
  desc: string;
  badge: string;
}

export interface CmsFaq {
  q: string;
  a: string;
}

export interface CmsConfig {
  announcementEnabled: boolean;
  announcementBadge: string;
  announcementText: string;
  heroBadge: string;
  heroHeadline: string;
  heroHighlight: string;
  heroSubheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  steps: CmsStep[];
  features: CmsFeature[];
  faqs: CmsFaq[];
  updatedAt: string;
}
