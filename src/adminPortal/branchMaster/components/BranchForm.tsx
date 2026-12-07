
import type { BranchFormData } from "../types/branchTypes";

interface Props {
  formData: BranchFormData;
  editingId: number | null;
  saving: boolean;
  onChange: (field: keyof BranchFormData, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

const BranchForm = ({
  formData,
  editingId,
  saving,
  onChange,
  onSave,
  onCancel,
}: Props) => {
  return (
    <div className="card shadow-sm border-0 mb-4">
      <div className="card-body p-4">

        <h6 className="fw-semibold mb-4">
          Branch Master
        </h6>

        <div className="row g-3 align-items-end">

          {/* Branch Name */}
          <div className="col-md-6">
            <label className="form-label">
              Branch Name <span className="text-danger">*</span>
            </label>

            <input
              type="text"
              className="form-control"
              placeholder="Enter Branch Name"
              value={formData.branchName}
              maxLength={100}
              required
              onChange={(e) =>
                onChange("branchName", e.target.value)
              }
            />
          </div>

          {/* Branch Code */}
          <div className="col-md-6">
            <label className="form-label">
              Branch Code <span className="text-danger">*</span>
            </label>

            <input
              type="text"
              className="form-control"
              placeholder="Enter Branch Code"
              value={formData.branchCode}
              maxLength={50}
              required
              onChange={(e) =>
                onChange("branchCode", e.target.value)
              }
            />
          </div>

          {/* Buttons */}
          <div className="col-12 d-flex justify-content-end gap-2 mt-3">

            {editingId !== null && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onCancel}
                disabled={saving}
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              className="btn btn-success px-4"
              onClick={onSave}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Branch"
                  : "Save Branch"}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
};

export default BranchForm;
