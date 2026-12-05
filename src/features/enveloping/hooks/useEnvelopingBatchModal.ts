import { useState, useEffect } from "react";

import type {
  AllocatedRailRow,
  EnvelopingBatch,
  EnvelopingRow,
  Rail,
  RailPipe,
} from "../type/enveloping.type";
import envelopingServiceApi from "../services/envelopingServiceApi";

interface Props {
  refreshTable: () => void;
}

const useEnvelopingBatchModal = ({ refreshTable }: Props) => {
  const [loading, setLoading] = useState(false);
  const [selectedRailId, setSelectedRailId] = useState<number | null>(null);
  const [availableBatches, setAvailableBatches] = useState<EnvelopingBatch[]>([]);
  const [allocatedRows, setAllocatedRows] = useState<AllocatedRailRow[]>([]);
  const [pipes, setPipes] = useState<RailPipe[]>([]);
  const [rails, setRails] = useState<Rail[]>([]);

  const fetchApprovedFromPreviousStage = async () => {
    try {
      setLoading(true);

      const response = await envelopingServiceApi.getEnvelopingOrders();
      const stage = response.data.data?.[0];

      const batches: EnvelopingBatch[] = (stage?.batches || []).map(
        (batch: EnvelopingBatch) => ({
          ...batch,
          casings: (batch.casings || []).map((casing) => ({
            ...casing,
            batchNumber: batch.batchNumber,
          })),
        })
      );

      setAvailableBatches(batches);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setSelectedRailId(null);
    setAvailableBatches([]);
    setAllocatedRows([]);
  };

  const allocateRail = (row: EnvelopingRow, pipe: RailPipe) => {
    const selectedRail = rails.find((x) => x.railId === selectedRailId);

    const newRow: AllocatedRailRow = {
      ...row,
      railLocation: selectedRail?.name ?? "",
      railName: selectedRail?.name ?? null,
      railPipeName: pipe.pipeName,
      railNo: Number(pipe.pipeName),
      railId: pipe.railId,
      railPipeId: pipe.railPipeId,
    };

    setAllocatedRows((prev) => [...prev, newRow]);

    setAvailableBatches((prevBatches) =>
      prevBatches.map((batch) =>
        batch.batchNumber === row.batchNumber
          ? {
              ...batch,
              casings: batch.casings.filter(
                (c) => c.orderCasingId !== row.orderCasingId
              ),
            }
          : batch
      )
    );
  };

  const removeFromRail = (row: AllocatedRailRow) => {
    setAllocatedRows((prev) =>
      prev.filter((x) => x.orderCasingId !== row.orderCasingId)
    );

    const restoredRow: EnvelopingRow = {
      ...row,
      railLocation: undefined,
      railNo: undefined,
      railId: null,
      railName: null,
      railPipeId: null,
      railPipeName: null,
    };

    setAvailableBatches((prevBatches) =>
      prevBatches.map((batch) =>
        batch.batchNumber === row.batchNumber
          ? {
              ...batch,
              casings: [...batch.casings, restoredRow],
            }
          : batch
      )
    );
  };

  const processEnvelope = async () => {
    try {
      if (!allocatedRows.length) {
        alert("Please allocate at least one casing");
        return false;
      }

      const payload = {
        casings: allocatedRows.map((row) => ({
          orderCasingId: String(row.orderCasingId),
          railId: String(selectedRailId),
          railPipeId: String(row.railPipeId),
        })),
      };

      await envelopingServiceApi.assignEnvelope(payload);
      await refreshTable();

      return true;
    } catch (error: any) {
      console.error(error);

      const message =
        error?.response?.data?.message ||
        error?.response?.data ||
        error?.message ||
        "Failed to assign envelope";

      alert(message);

      return false;
    }
  };

  const loadRails = async () => {
    try {
      const {
        data: { data },
      } = await envelopingServiceApi.getRailsTypes();
      setRails(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadRails();
  }, []);

  const loadPipes = async (railId: number) => {
    try {
      const {
        data: { data },
      } = await envelopingServiceApi.getRailPipes(railId);
      setPipes(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (selectedRailId) {
      loadPipes(selectedRailId);
    } else {
      setPipes([]);
    }
  }, [selectedRailId]);

  return {
    selectedRailId,
    setSelectedRailId,
    availableBatches,
    setAvailableBatches,
    allocatedRows,
    allocateRail,
    removeFromRail,
    processEnvelope,
    loading,
    fetchApprovedFromPreviousStage,
    resetModal,
    rails,
    pipes,
  };
};

export default useEnvelopingBatchModal;