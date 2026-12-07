
import type { Branch } from "../types/branchTypes";

interface Props {
  branches: Branch[];
  loading: boolean;

  currentPage: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;

  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;

  onEdit: (branchId: number) => void;
  onDeactivate: (branchId: number) => void;
}

const BranchTable = ({
  branches,
  loading,

  currentPage,
  pageSize,
  totalRecords,
  totalPages,

  onPageChange,
  onPageSizeChange,

  onEdit,
  onDeactivate,
}: Props) => {

  // ==========================================
  // DEACTIVATE CONFIRMATION
  // ==========================================

  const handleDeactivate = (branch: Branch) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${branch.branchName}"?`
    );

    if (confirmed) {
      onDeactivate(branch.branchId);
    }
  };

  // ==========================================
  // PAGINATION DETAILS
  // ==========================================

  const startRecord =
    totalRecords === 0
      ? 0
      : (currentPage - 1) * pageSize + 1;

  const endRecord = Math.min(
    currentPage * pageSize,
    totalRecords
  );

  const getPageNumbers = () => {
    const pages: number[] = [];

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);

    start = Math.max(1, end - 4);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-4">

        {/* TABLE HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-4">

          <h6 className="fw-semibold mb-0">
            Branch List
          </h6>

          <span className="badge bg-light text-dark border">
            Total: {totalRecords}
          </span>

        </div>

        {/* BRANCH TABLE */}
        <div className="table-responsive">

          <table className="table table-hover align-middle mb-0">

            <thead className="table-light">
              <tr>

                <th style={{ minWidth: "200px" }}>
                  Branch Name
                </th>

                <th style={{ minWidth: "150px" }}>
                  Branch Code
                </th>

                <th style={{ minWidth: "120px" }}>
                  Status
                </th>

                <th
                  className="text-center"
                  style={{ minWidth: "180px" }}
                >
                  Action
                </th>

              </tr>
            </thead>

            <tbody>

              {/* LOADING */}
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-5">

                    <div
                      className="spinner-border spinner-border-sm text-primary me-2"
                      role="status"
                    />

                    Loading branches...

                  </td>
                </tr>
              ) : branches.length === 0 ? (

                /* EMPTY STATE */
                <tr>
                  <td
                    colSpan={4}
                    className="text-center text-muted py-5"
                  >
                    No branches found.
                  </td>
                </tr>

              ) : (

                /* BRANCH ROWS */
                branches.map((branch) => (
                  <tr key={branch.branchId}>

                    {/* BRANCH NAME */}
                    <td className="fw-medium">
                      {branch.branchName}
                    </td>

                    {/* BRANCH CODE */}
                    <td>
                      {branch.branchCode}
                    </td>

                    {/* STATUS */}
                    <td>
                      {branch.isActive ? (
                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                          Active
                        </span>
                      ) : (
                        <span className="badge bg-danger-subtle text-danger border border-danger-subtle">
                          Deactivated
                        </span>
                      )}
                    </td>

                    {/* ACTION */}
                    <td>
                      <div className="d-flex justify-content-center align-items-center gap-3">

                        {/* EDIT BUTTON */}
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-primary text-decoration-none p-0"
                          onClick={() => onEdit(branch.branchId)}
                          disabled={loading}
                        >
                          <i className="bi bi-pencil-square me-1" />
                          Edit
                        </button>

                        {/* DEACTIVATE BUTTON */}
                        {branch.isActive && (
                          <button
                            type="button"
                            className="btn btn-sm btn-link text-danger text-decoration-none p-0"
                            onClick={() => handleDeactivate(branch)}
                            disabled={loading}
                          >
                            <i className="bi bi-trash me-1" />
                            Deactivate
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

        {/* PAGINATION */}
        {!loading && (
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">

            {/* RECORD INFORMATION */}
            <div className="d-flex flex-wrap align-items-center gap-3">

              <small className="text-muted">
                Showing <strong>{startRecord}</strong> to{" "}
                <strong>{endRecord}</strong> of{" "}
                <strong>{totalRecords}</strong> records
              </small>

              {/* PAGE SIZE */}
              <div className="d-flex align-items-center gap-2">

                <small className="text-muted text-nowrap">
                  Rows per page:
                </small>

                <select
                  className="form-select form-select-sm"
                  style={{ width: "80px" }}
                  value={pageSize}
                  onChange={(e) =>
                    onPageSizeChange(Number(e.target.value))
                  }
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>

              </div>

            </div>

            {/* PAGE NAVIGATION */}
            <nav aria-label="Branch pagination">

              <ul className="pagination pagination-sm mb-0">

                {/* PREVIOUS */}
                <li
                  className={`page-item ${currentPage === 1 ? "disabled" : ""
                    }`}
                >
                  <button
                    type="button"
                    className="page-link"
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(currentPage - 1)}
                  >
                    Previous
                  </button>
                </li>

                {/* PAGE NUMBERS */}
                {getPageNumbers().map((page) => (
                  <li
                    key={page}
                    className={`page-item ${currentPage === page ? "active" : ""
                      }`}
                  >
                    <button
                      type="button"
                      className="page-link"
                      onClick={() => onPageChange(page)}
                    >
                      {page}
                    </button>
                  </li>
                ))}

                {/* NEXT */}
                <li
                  className={`page-item ${currentPage >= totalPages || totalPages === 0
                      ? "disabled"
                      : ""
                    }`}
                >
                  <button
                    type="button"
                    className="page-link"
                    disabled={
                      currentPage >= totalPages || totalPages === 0
                    }
                    onClick={() => onPageChange(currentPage + 1)}
                  >
                    Next
                  </button>
                </li>

              </ul>

            </nav>

          </div>
        )}

      </div>
    </div>
  );
};

export default BranchTable;
