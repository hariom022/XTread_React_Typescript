import { useState } from "react";
import type {
  AllocatedMountingRow,
  MountingBatch,
  MountingRow,
} from "../types/mounting.type";
import mountingServiceApi from "../service/mountingServiceApi";

interface Props {
  refreshTable: () => void;
}

const useMountingBatchModal = ({ refreshTable }: Props) => {
  const [loading, setLoading] = useState(false);

  const [availableBatches, setAvailableBatches] = useState<MountingBatch[]>([]);

  const [allocatedRows, setAllocatedRows] = useState<AllocatedMountingRow[]>(
    [],
  );

  /* ===========================
        LOAD AVAILABLE CASINGS
  ============================ */

  const fetchApprovedFromPreviousStage = async () => {
    try {
      setLoading(true);

      const response = await mountingServiceApi.getmountingOrders();

      const stage = response.data.data?.[0];

      const batches: MountingBatch[] = (stage?.batches || []).map(
        (batch: MountingBatch) => ({
          ...batch,
          casings: (batch.casings || []).map((casing) => ({
            ...casing,
            batchNumber: batch.batchNumber,
          })),
        }),
      );

      setAvailableBatches(batches);
    } catch (error) {
      console.error("Failed to load mounting casings", error);
    } finally {
      setLoading(false);
    }
  };

  /* ===========================
        SELECT / MOUNT CASING
  ============================ */

  const allocateMounting = (row: MountingRow) => {
    // Only ONE casing can be mounted
    if (allocatedRows.length > 0) {
      return;
    }

    const newRow: AllocatedMountingRow = {
      ...row,
      mountingSize: row.tyreSizeLabel,
    };

    // Add to mounted table
    setAllocatedRows([newRow]);

    // Remove from its batch in availableBatches
    setAvailableBatches((prevBatches) =>
      prevBatches.map((batch) =>
        batch.batchNumber === row.batchNumber
          ? {
              ...batch,
              casings: batch.casings.filter(
                (item) => item.orderCasingId !== row.orderCasingId,
              ),
            }
          : batch,
      ),
    );
  };

  /* ===========================
        DISMOUNT CASING
  ============================ */

  const removeFromMounting = (row: AllocatedMountingRow) => {
    // Remove from mounted table
    setAllocatedRows((prev) =>
      prev.filter((item) => item.orderCasingId !== row.orderCasingId),
    );

    // Add back to its original batch in availableBatches
    setAvailableBatches((prevBatches) =>
      prevBatches.map((batch) =>
        batch.batchNumber === row.batchNumber
          ? {
              ...batch,
              casings: [...batch.casings, row as MountingRow],
            }
          : batch,
      ),
    );
  };

  /* ===========================
        PROCESS MOUNTING
  ============================ */

  const processMounting = async () => {
    try {
      if (allocatedRows.length === 0) {
        alert("Please select a casing");
        return false;
      }

      const payload = {
        orderCasingIds: allocatedRows.map((row) => row.orderCasingId),
      };

      console.log("Mounting Assign Payload:", payload);

      const response = await mountingServiceApi.assignMounting(payload);

      console.log("Mounting Assign Response:", response.data);

      await refreshTable();

      return true;
    } catch (error: any) {
      console.error("Failed to assign mounting:", error);

      console.error("API Error Response:", error?.response?.data);

      let message = "Failed to process mounting";

      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (typeof error?.response?.data === "string") {
        message = error.response.data;
      } else if (error?.response?.data) {
        message = JSON.stringify(error.response.data, null, 2);
      } else if (error?.message) {
        message = error.message;
      }

      alert(message);

      return false;
    }
  };

  /* ===========================
        RESET MODAL
  ============================ */

  const resetModal = () => {
    setAvailableBatches([]);
    setAllocatedRows([]);
  };

  return {
    loading,

    availableBatches,
    setAvailableBatches,

    allocatedRows,

    allocateMounting,

    removeFromMounting,

    processMounting,

    fetchApprovedFromPreviousStage,

    resetModal,
  };
};

export default useMountingBatchModal;