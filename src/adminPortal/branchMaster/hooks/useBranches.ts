
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import branchService from "../services/branchService";

import type {
  Branch,
  BranchCreatePayload,
  BranchUpdatePayload,
  BranchFormData,
} from "../types/branchTypes";

export type BranchStatusFilter = "all" | "active" | "inactive";

const INITIAL_FORM: BranchFormData = {
  branchName: "",
  branchCode: "",
};

export const useBranches = () => {
  // Branch data
  const [branches, setBranches] = useState<Branch[]>([]);

  // Form
  const [formData, setFormData] =
    useState<BranchFormData>(INITIAL_FORM);

  const [editingId, setEditingId] = useState<number | null>(null);

  // Preserve original status while editing
  const [editingIsActive, setEditingIsActive] = useState(true);

  // Filters
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<BranchStatusFilter>("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Loading and messages
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // ==========================================
  // ERROR HANDLING
  // ==========================================

  const getErrorMessage = (err: unknown): string => {
    const error = err as {
      response?: {
        data?: {
          error?: { message?: string } | string | null;
          message?: string;
        };
      };
      message?: string;
    };

    const apiError = error?.response?.data?.error;

    return (
      (typeof apiError === "string" ? apiError : apiError?.message) ||
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong."
    );
  };

  // ==========================================
  // GET: LOAD BRANCHES
  // ==========================================

  const loadBranches = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let isActive: boolean | undefined;

      if (statusFilter === "active") {
        isActive = true;
      } else if (statusFilter === "inactive") {
        isActive = false;
      }

      const response = await branchService.getBranches(isActive);

      // Expected API response:
      // { success: true, data: [...] }

      const result =
        response?.data?.data ?? response?.data;

      setBranches(Array.isArray(result) ? result : []);
    } catch (err) {
      setBranches([]);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  // ==========================================
  // FORM INPUT CHANGE
  // ==========================================

  const handleInputChange = (
    field: keyof BranchFormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
    setEditingIsActive(true);
    setError(null);
    setSuccess(null);
  };

  // ==========================================
  // POST / PUT: SAVE BRANCH
  // ==========================================

  const saveBranch = async () => {
    if (!formData.branchName.trim()) {
      setError("Please enter branch name.");
      return;
    }

    if (!formData.branchCode.trim()) {
      setError("Please enter branch code.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      if (editingId !== null) {
        // PUT: Update existing branch

        const payload: BranchUpdatePayload = {
          branchName: formData.branchName.trim(),
          branchCode: formData.branchCode.trim(),
          isActive: editingIsActive,
        };

        await branchService.updateBranch(editingId, payload);

        setSuccess("Branch updated successfully.");
      } else {
        // POST: Create new branch

        const payload: BranchCreatePayload = {
          branchName: formData.branchName.trim(),
          branchCode: formData.branchCode.trim(),
        };

        await branchService.createBranch(payload);

        setSuccess("Branch created successfully.");
      }

      setFormData(INITIAL_FORM);
      setEditingId(null);
      setEditingIsActive(true);

      setCurrentPage(1);

      await loadBranches();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // GET: BRANCH BY ID FOR EDITING
  // ==========================================

  const editBranch = async (branchId: number) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const response =
        await branchService.getBranchById(branchId);

      const branch: Branch =
        response?.data?.data ?? response?.data;

      setFormData({
        branchName: branch.branchName ?? "",
        branchCode: branch.branchCode ?? "",
      });

      setEditingId(branchId);

      // Preserve active/deactivated status
      setEditingIsActive(branch.isActive ?? true);

      // window.scrollTo({
      //   top: 0,
      //   behavior: "smooth",
      // });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE: DEACTIVATE BRANCH
  // ==========================================

  const deactivateBranch = async (branchId: number) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await branchService.deactivateBranch(branchId);

      setSuccess("Branch deactivated successfully.");

      if (editingId === branchId) {
        setFormData(INITIAL_FORM);
        setEditingId(null);
        setEditingIsActive(true);
      }

      await loadBranches();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredBranches = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return branches.filter((branch) => {
      return (
        !searchText ||
        branch.branchName?.toLowerCase().includes(searchText) ||
        branch.branchCode?.toLowerCase().includes(searchText)
      );
    });
  }, [branches, search]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalRecords = filteredBranches.length;

  const totalPages = Math.ceil(totalRecords / pageSize);

  // Ensure current page stays valid
  const validCurrentPage = Math.max(
    1,
    Math.min(currentPage, Math.max(totalPages, 1))
  );

  useEffect(() => {
    if (validCurrentPage !== currentPage) {
      setCurrentPage(validCurrentPage);
    }
  }, [validCurrentPage, currentPage]);

  const paginatedBranches = useMemo(() => {
    const startIndex = (validCurrentPage - 1) * pageSize;

    return filteredBranches.slice(
      startIndex,
      startIndex + pageSize
    );
  }, [filteredBranches, validCurrentPage, pageSize]);

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: BranchStatusFilter) => {
    setStatusFilter(value);
    setCurrentPage(1);
    setError(null);
    setSuccess(null);
  };

  const handlePageSizeChange = (value: number) => {
    setPageSize(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(
      Math.max(1, Math.min(page, Math.max(totalPages, 1)))
    );
  };

  // ==========================================
  // RETURN
  // ==========================================

  return {
    branches,
    filteredBranches,
    paginatedBranches,

    formData,
    editingId,

    search,
    statusFilter,

    currentPage: validCurrentPage,
    pageSize,
    totalRecords,
    totalPages,

    loading,
    saving,
    error,
    success,

    setSearch: handleSearchChange,
    setStatusFilter: handleStatusChange,
    setPageSize: handlePageSizeChange,
    setCurrentPage: handlePageChange,

    handleInputChange,
    loadBranches,
    saveBranch,
    editBranch,
    deactivateBranch,
    resetForm,
  };
};
