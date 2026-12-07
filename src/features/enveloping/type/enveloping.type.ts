export interface EnvelopingRow {
  orderCasingId: number;
  lineNumber: number;
  productionNumber: string;
  batchNumber: string;
  tyreReferenceNumber: string;
  dotNumber?: string;
  tyreSizeLabel?: string;
  tyreMakeName?: string;
  customerNumber?: string;
  customerName: string;
  orderDate: string;
  patternName: string | null;
  serviceTypeName: string;
  categoryName: string;
  isTreadBenchDataCollected?: boolean;
  currentStage: number;
  currentStageStatus: number;
  rejectedAtStage?: number | null;
  currentSubstage: number | null;
  railLocation?: string;
  railNo?: number;
  railId?: number | null;
  railPipeId?: number | null;
  railName: string | null;
  railPipeName: string | null;
}

export interface AllocatedRailRow extends EnvelopingRow {
  railLocation: string;
  railNo: number;
  railId: number;
  railPipeId: number;
}

export interface Rail {
  railId: number;
  name: string;
  sortOrder: number;
}

export interface RailPipe {
  railPipeId: number;
  railId: number;
  pipeName: string;
  isActive: boolean;
  sortOrder: number;
}

export interface StageSummary {
  approved: number;
  pending: number;
  rejected: number;
  behind: number;
  isBatchFullyArrived: boolean;
}

export interface EnvelopingBatch {
  batchNumber: string;
  originalBatchSize: number;
  stageSummary: StageSummary;
  casings: EnvelopingRow[];
}