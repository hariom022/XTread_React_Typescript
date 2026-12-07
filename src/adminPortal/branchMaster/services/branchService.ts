
import api from "../../../shared/services/api";

import type {
  BranchCreatePayload,
  BranchUpdatePayload,
} from "../types/branchTypes";

const branchService = {
  // GET: All / Active / Deactivated branches
  getBranches: (isActive?: boolean) => {
    if (isActive === undefined) {
      return api.get("/branches");
    }

    return api.get("/branches", {
      params: { isActive },
    });
  },

  // GET: Branch by ID
  getBranchById: (branchId: number) => {
    return api.get(`/branches/${branchId}`);
  },

  // POST: Create branch
  createBranch: (data: BranchCreatePayload) => {
    return api.post("/branches", data);
  },

  // PUT: Update branch
  updateBranch: (
    branchId: number,
    data: BranchUpdatePayload
  ) => {
    return api.put(`/branches/${branchId}`, data);
  },

  // DELETE: Deactivate branch
  deactivateBranch: (branchId: number) => {
    return api.delete(`/branches/${branchId}`);
  },
};

export default branchService;
