import { useState, useEffect } from "react";

import qualityControlServiceApi from "../service/qualityControlServiceApi";

import type { QualityControlDetails, } from "../type/qualityControl.type";
import indexPageApiService from "../../../shared/services/indexPageApiService";

const useQualityControlModal = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [loadingModal, setLoadingModal] = useState(false);

  const [rejectReason, setRejectReason] = useState("");
  const [rejectComment, setRejectComment] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState([]);
  const loadRejectionReasons = async () => {
    try {
      const response = await qualityControlServiceApi.getRejectionReasons();
      setRejectionReasons(response.data.data);
    } catch (error) {
      console.error("Failed to load rejection reasons", error);
    }
  };
  useEffect(() => {
    loadRejectionReasons();
  }, []);

  const openModal = async (item: any) => {
    try {
      setLoadingModal(true);

      const res =
        await indexPageApiService.getOrderCasingDetails(
          item.id
        );


      const casing = res.data.data;

      console.log("QUALITY CONTROL DETAILS", casing);

      const repairOperations = casing.repairDetail?.operations || [];
      const patchDetails = casing.repairStagePatchDetails || [];

      // Map station using the casingStageId already present in operations
      const getStationName = (casingStageId: number) => {
        switch (casingStageId) {
          case 4:
            return "Nail Hole";
          case 8:
            return "Skiving";
          case 10:
            return "Repairs Station";
          default:
            return "-";
        }
      };

      // Match patch details with repair operations using lineNumber
      const repairDisplayRows = repairOperations.flatMap((operation: any) => {
        const matchingPatches = patchDetails.filter(
          (patch: any) => patch.lineNumber === operation.lineNumber
        );

        // If multiple patch records exist for one operation, show all
        if (matchingPatches.length > 0) {
          return matchingPatches.map((patch: any) => ({
            lineNumber: operation.lineNumber,
            stationIdentified: getStationName(operation.casingStageId),
            repairLocation: patch.repairLocation || operation.repairLocation || "-",
            repairType: patch.damageType || operation.repairType || "-",
            patchSize: patch.patchSize || "-",
            quantity: operation.quantity || 0,
          }));
        }

        // Operation exists but no patch detail found
        return [{
          lineNumber: operation.lineNumber,
          stationIdentified: getStationName(operation.casingStageId),
          repairLocation: operation.repairLocation || "-",
          repairType: operation.repairType || "-",
          patchSize: "-",
          quantity: operation.quantity || 0,
        }];
      });

      const modalData = {
        ...item,

        orderCasingId: casing.orderCasingId,

        productionNumber: casing.productionNumber || "-",
        serial: casing.tyreReferenceNumber || "-",
        customerName: casing.customerName || "-",
        tyreSize: casing.tyreSize?.casingSize || "-",

        requestedPattern: casing.retreadDetail?.patternName || "-",
        approvedPattern: casing.retreadDetail?.patternName || "-",
        treadWidth: casing.retreadDetail?.width ?? "-",

        repairOperations,
        repairDisplayRows,

        serviceType: casing.serviceType?.name || "-",
        receivedDate: casing.receivedAtUtc,

        fullDetails: casing,
      };

      console.log("QC REPAIR DISPLAY ROWS", repairDisplayRows);

      setSelectedItem(modalData);
      setShowModal(true);

    } catch (error) {
      console.error(error);
    } finally {
      setLoadingModal(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedItem(null);
    setRejectReason("");
    setRejectComment("");
  };

  return {
    showModal,
    selectedItem,
    loadingModal,

    rejectReason,
    setRejectReason,
    rejectionReasons,
    loadRejectionReasons,

    rejectComment,
    setRejectComment,

    openModal,
    closeModal,
  };
};

export default useQualityControlModal;