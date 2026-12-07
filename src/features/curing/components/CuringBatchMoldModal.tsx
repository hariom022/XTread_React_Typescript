import { useState, useEffect } from "react";
import type {
  CuringRow,
  CuringBatch,
  AllocatedPipeRow,
} from "../type/curing.types";
import curingServiceApi from "../service/curingServiceApi";

interface Props {
  show: boolean;
  selectedmold: number | "";
  availableBatches: CuringBatch[];
  allocatedRows: AllocatedPipeRow[];
  selectedAllocatedRow: AllocatedPipeRow | null;
  setSelectedAllocatedRow: React.Dispatch<
    React.SetStateAction<AllocatedPipeRow | null>
  >;
  removeFromPipe: () => void;
  loadCuring: () => void;
  loadMoldCuring: (rows: CuringRow[], moldId: number) => void;
  onClose: () => void;
}

const CuringBatchMoldModal = ({
  show,
  selectedmold,
  availableBatches = [],
  loadMoldCuring,
  onClose,
}: Props) => {
  const [moldName, setMoldName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMoldRows, setSelectedMoldRows] = useState<CuringRow[]>([]);
  const [expandedBatches, setExpandedBatches] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    const fetchMoldName = async () => {
      try {
        if (!selectedmold) return;

        const moldResponse = await curingServiceApi.loadMold();
        const selected = moldResponse.data.data?.find(
          (x: any) => x.moldId === Number(selectedmold),
        );

        setMoldName(selected?.name || "");
      } catch (error) {
        console.error(error);
      }
    };

    fetchMoldName();
  }, [selectedmold]);

  // Clear local selection when modal closes
  useEffect(() => {
    if (!show) {
      setSelectedMoldRows([]);
      setSearchTerm("");
    }
  }, [show]);

  if (!show) return null;

  const toggleBatch = (batchNumber: string) => {
    setExpandedBatches((prev) => ({
      ...prev,
      [batchNumber]: !(prev[batchNumber] ?? true),
    }));
  };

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
          batch.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase()),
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
              <h4 className="modal-title">CURING BATCH</h4>
              <button className="btn-close btn-close-white" onClick={onClose} />
            </div>

            {/* BODY */}
            <div className="modal-body">
              <div
                className="d-flex justify-content-between align-items-center mb-3 px-3 py-2 rounded"
                style={{
                  backgroundColor: "#e9f2ff",
                }}
              >
                <h5 className="fw-bold mb-0">Mold - Casing Allocation</h5>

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

              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <b>{moldName}</b>
                </div>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search Production No / Ref / Batch"
                  style={{ width: "280px" }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* GROUPED AVAILABLE BATCHES */}
              <div className="d-flex flex-column gap-3">
                {filteredBatches.length === 0 ? (
                  <div className="alert alert-secondary text-center">
                    No available agriculture casings found.
                  </div>
                ) : (
                  filteredBatches.map((batch) => {
                    const isExpanded =
                      expandedBatches[batch.batchNumber] ?? true;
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
                                  <th>Checkbox</th>
                                  <th>Production Number</th>
                                  <th>Date</th>
                                  <th>TyreRef Number</th>
                                  {/* <th>Available @ Station / Batch</th>
                                  <th>TimeSinceBuilding</th> */}
                                  <th>Mounting Size</th>
                                </tr>
                              </thead>

                              <tbody>
                                {batch.casings.map((item) => {
                                  const isSelected = selectedMoldRows.some(
                                    (x) =>
                                      x.orderCasingId === item.orderCasingId,
                                  );

                                  return (
                                    <tr key={item.orderCasingId}>
                                      <td>
                                        <input
                                          type="checkbox"
                                          checked={isSelected}
                                          onChange={(e) => {
                                            if (e.target.checked) {
                                              setSelectedMoldRows((prev) => [
                                                ...prev,
                                                item,
                                              ]);
                                            } else {
                                              setSelectedMoldRows((prev) =>
                                                prev.filter(
                                                  (x) =>
                                                    x.orderCasingId !==
                                                    item.orderCasingId,
                                                ),
                                              );
                                            }
                                          }}
                                        />
                                      </td>

                                      <td>{item.productionNumber}</td>
                                      <td>
                                        {new Date(
                                          item.orderDate,
                                        ).toLocaleDateString()}
                                      </td>
                                      <td>{item.tyreReferenceNumber}</td>
                                      {/* <td>-</td>
                                      <td>-</td> */}
                                      <td>{item.tyreSizeLabel}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* TABLE 2: ALLOCATED CASINGS */}
              <h6 className="fw-bold mt-4"> Allocated Casings </h6>
              <table className="table table-bordered">
                <thead className="table-light">
                  <tr>
                    <th>Checkbox</th>
                    <th>Production Number</th>
                    <th>Date</th>
                    <th>Batch Number</th>
                    <th>Tyre Ref Number</th>
                    {/* <th>Available @ Station / Batch</th>
                    <th>TimeSinceBuilding</th> */}
                    <th>Mounting Size</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedMoldRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center text-muted">
                        No casings selected yet
                      </td>
                    </tr>
                  ) : (
                    selectedMoldRows.map((item) => (
                      <tr key={item.orderCasingId}>
                        <td>
                          <input
                            type="checkbox"
                            checked={true}
                            onChange={() => {
                              setSelectedMoldRows((prev) =>
                                prev.filter(
                                  (x) =>
                                    x.orderCasingId !== item.orderCasingId,
                                ),
                              );
                            }}
                          />
                        </td>
                        <td>{item.productionNumber}</td>
                        <td>
                          {new Date(item.orderDate).toLocaleDateString()}
                        </td>
                        <td>{item.batchNumber}</td>
                        <td>{item.tyreReferenceNumber}</td>
                        {/* <td>-</td>
                        <td>-</td> */}
                        <td>{item.tyreSizeLabel}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="text-end">
                <button
                  className="btn btn-warning"
                  onClick={() => {
                    setSelectedMoldRows([]);
                  }}
                >
                  Remove Selected
                </button>
              </div>
            </div>

            {/* FOOTER */}
            <div className="modal-footer">
              {/* <button className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button> */}

              <button
                className="btn btn-success"
                onClick={() => {
                  if (selectedMoldRows.length === 0) {
                    alert("Please select at least one casing.");
                    return;
                  }

                  if (!selectedmold) {
                    alert("Mold is not selected.");
                    return;
                  }

                  loadMoldCuring(selectedMoldRows, Number(selectedmold));
                }}
              >
                Load Curing
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </>
  );
};

export default CuringBatchMoldModal;