import { useState } from "react";
import type {
  AllocatedRailRow,
  EnvelopingBatch,
  EnvelopingRow,
  Rail,
  RailPipe,
} from "../type/enveloping.type";

interface Props {
  show: boolean;
  selectedRailId: number | null;
  rails: Rail[];
  pipes: RailPipe[];
  availableBatches: EnvelopingBatch[];
  allocatedRows: AllocatedRailRow[];
  allocateRail: (row: EnvelopingRow, railNo: RailPipe) => void;
  removeFromRail: (row: AllocatedRailRow) => void;
  processEnvelope: () => void;
  onClose: () => void;
}

const EnvelopingBatchModal = ({
  show,
  selectedRailId,
  rails,
  pipes,
  availableBatches = [],
  allocatedRows = [],
  allocateRail,
  removeFromRail,
  processEnvelope,
  onClose,
}: Props) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedBatches, setExpandedBatches] = useState<Record<string, boolean>>({});
  const [selectedAllocatedRow, setSelectedAllocatedRow] =
    useState<AllocatedRailRow | null>(null);

  if (!show) return null;

  const selectedRail = rails.find((x) => x.railId === selectedRailId);
  const usedRailNumbers = allocatedRows.map((x) => String(x.railNo));

  const toggleBatch = (batchNumber: string) => {
    setExpandedBatches((prev) => ({
      ...prev,
      [batchNumber]: !(prev[batchNumber] ?? true),
    }));
  };

  // Filter casings inside each batch by searchTerm
  const filteredBatches = availableBatches
    .map((batch) => ({
      ...batch,
      casings: batch.casings.filter(
        (item) =>
          item.productionNumber
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          item.tyreReferenceNumber
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          batch.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    }))
    .filter((batch) => batch.casings.length > 0 || searchTerm === "");

  return (
    <>
      <div className="modal fade show d-block">
        <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content">
            {/* HEADER */}
            <div className="modal-header bg-danger text-white">
              <h4 className="modal-title">ENVELOPING BATCH</h4>
              <button className="btn-close btn-close-white" onClick={onClose} />
            </div>

            {/* BODY */}
            <div className="modal-body">
              {/* TOP HEADER */}
              <div
                className="d-flex justify-content-between align-items-center mb-3 px-3 py-2 rounded"
                style={{ backgroundColor: "#e9f2ff" }}
              >
                <h5 className="fw-bold mb-0">Ramp Rail - Casing Allocation</h5>

                <div className="d-flex align-items-center gap-2">
                  <span className="fw-semibold">Staff Name</span>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    style={{ width: "180px" }}
                    value="John"
                    readOnly
                  />
                </div>
              </div>

              {/* RAIL BADGE + SEARCH */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  {selectedRail && (
                    <span className="rail-badge">
                      <b>{selectedRail.name}</b>
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search Casing No / Serial No / Batch"
                  style={{ width: "280px" }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* GROUPED AVAILABLE BATCHES */}
              <div className="d-flex flex-column gap-3">
                {filteredBatches.length === 0 ? (
                  <div className="alert alert-secondary text-center">
                    No available casings found.
                  </div>
                ) : (
                  filteredBatches.map((batch) => {
                    const isExpanded = expandedBatches[batch.batchNumber] ?? true;
                    const {
                      approved = 0,
                      rejected = 0,
                      pending = 0,
                      behind = 0,
                      isBatchFullyArrived = false,
                    } = batch.stageSummary || {};

                    const processedCount = approved + rejected;
                    const total =
                      batch.originalBatchSize || batch.casings.length;
                    const progressPercent =
                      total > 0 ? (processedCount / total) * 100 : 0;

                    return (
                      <div
                        key={batch.batchNumber}
                        className="border rounded bg-white shadow-sm overflow-hidden"
                      >
                        {/* BATCH GROUP HEADER */}
                        <div
                          onClick={() => toggleBatch(batch.batchNumber)}
                          className="d-flex flex-wrap align-items-center justify-content-between px-3 py-2 border-bottom"
                          style={{
                            backgroundColor: "#fdf4f4",
                            cursor: "pointer",
                            userSelect: "none",
                          }}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <span className="text-muted small">
                              {isExpanded ? "▼" : "▶"}
                            </span>
                            <strong className="text-danger">
                              {batch.batchNumber}
                            </strong>

                            <div
                              className="progress"
                              style={{
                                width: "100px",
                                height: "10px",
                                backgroundColor: "#f59e0b",
                              }}
                            >
                              <div
                                className="progress-bar bg-success"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>

                            <span className="small text-muted fw-semibold">
                              {processedCount}/{total} processed
                            </span>
                          </div>

                          <div className="d-flex flex-wrap align-items-center gap-3 small fw-semibold">
                            <span className="text-success">
                              ● {approved} Approved
                            </span>
                            <span className="text-danger">
                              ● {rejected} Rejected
                            </span>
                            <span className="text-warning">
                              ● {pending} Pending
                            </span>
                            <span
                              style={{
                                color: behind > 0 ? "#6f42c1" : "#6c757d",
                              }}
                              title="Casings still in previous stage"
                            >
                              ● {behind} Behind
                            </span>

                            {/* {isBatchFullyArrived ? (
                              <span className="text-success">
                                ✅ Fully Arrived
                              </span>
                            ) : (
                              <span className="text-warning">
                                ⏳ Partial Arrival ({behind} in prev stage)
                              </span>
                            )} */}
                          </div>
                        </div>

                        {/* BATCH CASINGS TABLE */}
                        {isExpanded && (
                          <div className="table-responsive">
                            <table className="table table-bordered table-hover mb-0">
                              <thead className="table-light">
                                <tr>
                                  <th>Production Number</th>
                                  <th>Date</th>
                                  <th>TyreRef Number</th>
                                  {/* <th>Available @ Station / Batch</th>
                                  <th>TimeSinceBuilding</th> */}
                                  <th>Rail No</th>
                                </tr>
                              </thead>
                              <tbody>
                                {batch.casings.length === 0 ? (
                                  <tr>
                                    <td
                                      colSpan={6}
                                      className="text-center text-muted fst-italic"
                                    >
                                      All casings in this batch have been
                                      allocated
                                    </td>
                                  </tr>
                                ) : (
                                  batch.casings.map((item: EnvelopingRow) => (
                                    <tr key={item.orderCasingId}>
                                      <td>{item.productionNumber}</td>
                                      <td>
                                        {new Date(
                                          item.orderDate
                                        ).toLocaleDateString()}
                                      </td>
                                      <td>{item.tyreReferenceNumber}</td>
                                      {/* <td>Building</td>
                                      <td>--</td> */}
                                      <td style={{ width: "140px" }}>
                                        <select
                                          className="form-select form-select-sm"
                                          defaultValue=""
                                          onChange={(e) => {
                                            const pipe = pipes.find(
                                              (p) =>
                                                p.railPipeId ===
                                                Number(e.target.value)
                                            );
                                            if (pipe) {
                                              allocateRail(item, pipe);
                                            }
                                          }}
                                        >
                                          <option value="">Select</option>
                                          {pipes
                                            .filter(
                                              (pipe) =>
                                                pipe.isActive &&
                                                !usedRailNumbers.includes(
                                                  pipe.pipeName
                                                )
                                            )
                                            .map((pipe) => (
                                              <option
                                                key={pipe.railPipeId}
                                                value={pipe.railPipeId}
                                              >
                                                {pipe.pipeName}
                                              </option>
                                            ))}
                                        </select>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* ALLOCATED TABLE */}
              <div className="mt-4">
                <h6 className="fw-bold">Allocated Rail Location to Casings</h6>

                <table className="table table-bordered table-hover">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: "40px" }}>
                        <input type="checkbox" disabled />
                      </th>
                      <th>Production Number</th>
                      <th>Date</th>
                      <th>Batch Number</th>
                      <th>TyreRef Number</th>
                      {/* <th>Available @ Station / Batch</th>
                      <th>TimeSinceBuilding</th> */}
                      <th>Rail Location</th>
                      <th>Rail No</th>
                    </tr>
                  </thead>

                  <tbody>
                    {allocatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-muted">
                          No casings allocated yet
                        </td>
                      </tr>
                    ) : (
                      allocatedRows.map((item: AllocatedRailRow) => (
                        <tr key={item.orderCasingId}>
                          <td>
                            <input
                              type="checkbox"
                              checked={
                                selectedAllocatedRow?.orderCasingId ===
                                item.orderCasingId
                              }
                              onChange={() => setSelectedAllocatedRow(item)}
                            />
                          </td>
                          <td>{item.productionNumber}</td>
                          <td>
                            {new Date(item.orderDate).toLocaleDateString()}
                          </td>
                          <td>{item.batchNumber}</td>
                          <td>{item.tyreReferenceNumber}</td>
                          {/* <td>Building</td>
                          <td>--</td> */}
                          <td>{item.railLocation}</td>
                          <td>{item.railNo}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                <div className="text-end">
                  <button
                    className="btn btn-warning"
                    onClick={() => {
                      if (selectedAllocatedRow) {
                        removeFromRail(selectedAllocatedRow);
                        setSelectedAllocatedRow(null);
                      }
                    }}
                  >
                    Remove From Rail
                  </button>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className="modal-footer">
              {/* <button className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button> */}

              <button className="btn btn-success" onClick={processEnvelope}>
                Process Envelope
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show"></div>
    </>
  );
};

export default EnvelopingBatchModal;