import { useState } from "react";

import RailTypeModal from "../components/RailTypeModal";
import EnvelopingBatchModal from "../components/EnvelopingBatchModal";
import EnvelopingTable from "../components/EnvelopingTable";

import useEnvelopingBatchModal from "../hooks/useEnvelopingBatchModal";
import useEnvelopingIndexTable from "../hooks/useEnvelopingIndexTable";
import "../style/Enveloping.css";
import envelopingServiceApi from "../services/envelopingServiceApi";
import { RingLoader } from "react-spinners";

const EnvelopingStage = () => {
  /* ===========================
          INDEX DATA
  ============================ */

  const {
    loading,
    envelopingRows,
    fetchEnvelopingOrders,
  } = useEnvelopingIndexTable();

  /* ===========================
          BATCH DATA
  ============================ */

  const {
    availableBatches,
    allocatedRows,
    allocateRail,
    removeFromRail,
    processEnvelope,
    resetModal,
    rails,
    pipes,
    selectedRailId,
    setSelectedRailId,
    fetchApprovedFromPreviousStage,
  } = useEnvelopingBatchModal({
    refreshTable: () => {},
  });

  /* ===========================
          MODALS
  ============================ */

  const [showRailTypeModal, setShowRailTypeModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);

  /* ===========================
          INDEX SELECTION & SEARCH
  ============================ */

  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [processing, setProcessing] = useState(false);

  const filteredRows = envelopingRows.filter(
    (item) =>
      item.productionNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tyreReferenceNumber
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      item.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  /* ===========================
          OPEN CREATE BATCH
  ============================ */

  const handleCreateBatch = () => {
    setSelectedRailId(null);
    setShowRailTypeModal(true);
  };

  /* ===========================
          OPEN ENVELOPING BATCH
  ============================ */

  const handleContinueRail = async () => {
    await fetchApprovedFromPreviousStage();
    setShowRailTypeModal(false);
    setShowBatchModal(true);
  };

  /* ===========================
          PROCESS ENVELOPE
  ============================ */

  const handleProcessEnvelope = async () => {
    if (allocatedRows.length === 0) {
      alert("Please allocate rail locations");
      return;
    }

    const success = await processEnvelope();

    if (!success) return;

    await fetchEnvelopingOrders();
    setShowBatchModal(false);
    resetModal();

    alert("Envelope Processed Successfully");
  };

  /* ===========================
          APPROVE
  ============================ */

  const handleApprove = async () => {
    if (selectedRows.length === 0) {
      alert("Please select casing");
      return;
    }

    try {
      setProcessing(true);

      const payload = {
        isApproved: true,
        rejectionReasonCode: null,
        casings: envelopingRows
          .filter((row) => selectedRows.includes(row.orderCasingId))
          .map((row) => ({
            orderCasingId: row.orderCasingId.toString(),
            railId: row.railId?.toString() ?? "0",
            railPipeId: row.railPipeId?.toString() ?? "0",
          })),
      };

      await envelopingServiceApi.approveRejectEnvelope(payload);
      await fetchEnvelopingOrders();
      setSelectedRows([]);

      alert("Approved Successfully");
    } catch (error: any) {
      console.error(error);

      alert(
        error?.response?.data?.message ||
          error?.response?.data ||
          "Failed to approve",
      );
    } finally {
      setProcessing(false);
    }
  };

  /* ===========================
          REJECT
  ============================ */

  const handleReject = async () => {
    if (selectedRows.length === 0) {
      alert("Please select casing");
      return;
    }

    try {
      setProcessing(true);

      const payload = {
        isApproved: false,
        rejectionReasonCode: null,
        casings: envelopingRows
          .filter((row) => selectedRows.includes(row.orderCasingId))
          .map((row) => ({
            orderCasingId: row.orderCasingId.toString(),
            railId: row.railId?.toString() ?? "0",
            railPipeId: row.railPipeId?.toString() ?? "0",
          })),
      };

      await envelopingServiceApi.approveRejectEnvelope(payload);
      await fetchEnvelopingOrders();
      setSelectedRows([]);

      alert("Rejected Successfully");
    } catch (error: any) {
      console.error(error);

      alert(
        error?.response?.data?.message ||
          error?.response?.data ||
          "Failed to reject",
      );
    } finally {
      setProcessing(false);
    }
  };

  /* ===========================
          CLOSE RAIL MODAL
  ============================ */

  const closeRailModal = () => {
    setSelectedRailId(null);
    setShowRailTypeModal(false);
  };

  /* ===========================
          CLOSE BATCH MODAL
  ============================ */

  const closeBatchModal = () => {
    resetModal();
    setShowBatchModal(false);
  };

  return (
    <div className="container-fluid box mt-3">
      {/* HEADER */}
      <div
        className="d-flex justify-content-between"
        style={{ alignItems: "center" }}
      >
        <button className="btn btn-primary p-4" onClick={handleCreateBatch}>
          <strong>Create Enveloping Batch</strong>
        </button>

        <div
          className="d-flex justify-content-center p-2"
          style={{
            padding: "10px",
            borderRadius: "5px",
          }}
        >
          <h3> Enveloping Stage </h3>
        </div>

        {/* INCIDENT */}
        <div className="d-flex justify-content-end">
          <button className="btn btn-danger">Incident Report</button>
        </div>
      </div>

      <hr />

      <div className="d-flex justify-content-end mb-3">
        <input
          className="form-control"
          style={{ width: "260px" }}
          placeholder="Search Casing / Serial / Batch"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* INDEX TABLE (UNCHANGED FLAT TABLE) */}
      {loading ? (
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: "400px" }}
        >
          <RingLoader color="#b30815" size={80} />
        </div>
      ) : (
        <EnvelopingTable
          data={filteredRows}
          rails={rails}
          selectedRows={selectedRows}
          setSelectedRows={setSelectedRows}
        />
      )}

      {/* ACTIONS */}
      <div className="row mt-3">
        <div className="col-md-6">
          <button
            className="btn-approve w-100 border-0"
            onClick={handleApprove}
            disabled={processing}
          >
            {processing ? "Processing..." : "APPROVED"}
          </button>
        </div>
        <div className="col-md-6">
          <button
            className="btn-reject w-100 border-0"
            style={{ padding: "20px" }}
            onClick={handleReject}
            disabled={processing}
          >
            {processing ? "Processing..." : "REJECTED"}
          </button>
        </div>
      </div>

      {/* SELECT RAIL TYPE */}
      <RailTypeModal
        show={showRailTypeModal}
        selectedRailId={selectedRailId}
        rails={rails}
        setSelectedRailId={setSelectedRailId}
        onContinue={handleContinueRail}
        onClose={closeRailModal}
      />

      {/* ENVELOPING BATCH (GROUPED BY BATCH) */}
      <EnvelopingBatchModal
        show={showBatchModal}
        selectedRailId={selectedRailId}
        rails={rails}
        pipes={pipes}
        availableBatches={availableBatches}
        allocatedRows={allocatedRows}
        allocateRail={allocateRail}
        removeFromRail={removeFromRail}
        processEnvelope={handleProcessEnvelope}
        onClose={closeBatchModal}
      />

      {processing && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{
            background: "rgba(255,255,255,0.6)",
            zIndex: 99999,
          }}
        >
          <RingLoader color="#b30815" size={80} />
        </div>
      )}
    </div>
  );
};

export default EnvelopingStage;