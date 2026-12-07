
export interface Branch {
  branchId: number;
  branchName: string;
  branchCode: string;
  isActive: boolean;
  createdBy?: string | null;
  createdAtUtc?: string;
  updatedBy?: string | null;
  updatedAtUtc?: string | null;
}

export interface BranchCreatePayload {
  branchName: string;
  branchCode: string;
}

export interface BranchUpdatePayload {
  branchName: string;
  branchCode: string;
  isActive: boolean;
}

export interface BranchFormData {
  branchName: string;
  branchCode: string;
}
