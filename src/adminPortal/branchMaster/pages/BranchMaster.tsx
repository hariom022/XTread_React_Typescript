
import { useEffect, useRef } from "react";

import BranchForm from "../components/BranchForm";
import BranchTable from "../components/BranchTable";

import { useBranches } from "../hooks/useBranches";

import type { BranchStatusFilter } from "../hooks/useBranches";

const BranchMaster = () => {
  const branchFormRef = useRef<HTMLDivElement>(null);
  const {
    paginatedBranches,

    formData,
    editingId,

    search,
    statusFilter,

    currentPage,
    pageSize,
    totalRecords,
    totalPages,

    loading,
    saving,
    error,
    success,

    setSearch,
    setStatusFilter,
    setPageSize,
    setCurrentPage,

    handleInputChange,
    loadBranches,
    saveBranch,
    editBranch,
    deactivateBranch,
    resetForm,

  } = useBranches();

  const handleEditBranch = async (branchId: number) => {
    await editBranch(branchId);

    // Scroll to Branch Master form
    branchFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ==========================================
  // LOAD BRANCHES ON PAGE LOAD / FILTER CHANGE
  // ==========================================

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  return (
    <div className="container-fluid py-3">

      {/* ================================== */}
      {/* PAGE HEADER */}
      {/* ================================== */}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">

        <div>
          <h5 className="fw-bold mb-1">
            Branch Master
          </h5>

          <p className="text-muted small mb-0">
            Manage your organization's branches and branch codes.
          </p>
        </div>

        <span className="badge bg-primary-subtle text-primary px-3 py-2">
          Total Branches: {totalRecords}
        </span>

      </div>

      {/* ================================== */}
      {/* ERROR MESSAGE */}
      {/* ================================== */}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">

          {error}

          <button
            type="button"
            className="btn-close"
            onClick={resetForm}
            aria-label="Close"
          />

        </div>
      )}

      {/* ================================== */}
      {/* SUCCESS MESSAGE */}
      {/* ================================== */}

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">

          {success}

          <button
            type="button"
            className="btn-close"
            onClick={resetForm}
            aria-label="Close"
          />

        </div>
      )}

      {/* ================================== */}
      {/* BRANCH FORM */}
      {/* ================================== */}

      <div ref={branchFormRef}>
        <BranchForm
          formData={formData}
          editingId={editingId}
          saving={saving}
          onChange={handleInputChange}
          onSave={saveBranch}
          onCancel={resetForm}
        />
      </div>

      {/* ================================== */}
      {/* FILTER AND SEARCH */}
      {/* ================================== */}


      <div className="card shadow-sm border-0 mb-2">
        <div className="card-body p-3">
          <div className="row g-3 align-items-end">

            {/* SEARCH */}
            <div className="col-md-8">
              <label className="form-label fw-medium mb-2">
                Search Branch
              </label>

              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search" />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by branch name or branch code..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setSearch("")}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* BRANCH STATUS */}
            <div className="col-md-4">
              <label className="form-label fw-medium mb-2">
                Branch Filter
              </label>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as BranchStatusFilter
                  )
                }
              >
                <option value="all">All Branches</option>
                <option value="active">Active Branches</option>
                <option value="inactive">Deactivated Branches</option>
              </select>
            </div>

          </div>
        </div>
      </div>


      {/* ================================== */}
      {/* BRANCH TABLE */}
      {/* ================================== */}

      <BranchTable
        branches={paginatedBranches}
        loading={loading}

        currentPage={currentPage}
        pageSize={pageSize}
        totalRecords={totalRecords}
        totalPages={totalPages}

        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}

        onEdit={handleEditBranch}
        onDeactivate={deactivateBranch}
      />

    </div>
  );
};

export default BranchMaster;
