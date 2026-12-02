import { useEffect, useState } from "react";

import useCustomerDeliveryOrderModal from "../hooks/useCustomerDeliveryOrderModal";

import dispatchServiceApi from "../service/dispatchServiceApi";

import type { DispatchTeam, CustomerCasing } from "../type/dispatch.types";

interface Props {
  show: boolean;

  dispatchTeam: DispatchTeam;

  setDispatchTeam: React.Dispatch<React.SetStateAction<DispatchTeam>>;

  isInternal: boolean;

  onClose: () => void;

  onSave?: (data: any) => void;

  editDeliverySheet?: any;
}

const CustomerDeliveryOrderModal = ({
  show,
  dispatchTeam,
  setDispatchTeam,
  isInternal,
  onClose,
  onSave,
  editDeliverySheet,
}: Props) => {
  const modal = useCustomerDeliveryOrderModal(
    dispatchTeam,
    isInternal,
    setDispatchTeam,
  );
  // Customer Search
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  // Filter customers by name or customer number
  const filteredCustomers = modal.customers.filter((customer) => {
    const search = customerSearch.trim().toLowerCase();

    return (
      customer.customerName?.toLowerCase().includes(search) ||
      customer.customerNumber?.toLowerCase().includes(search)
    );
  });

  // Close customer dropdown whenever region changes
  useEffect(() => {
    setShowCustomerDropdown(false);
    setCustomerSearch("");
  }, [modal.selectedRegionId]);
  // ==========================================
  // LOAD EDIT DATA
  // ==========================================

  useEffect(() => {
    if (!show || !editDeliverySheet) {
      return;
    }

    console.log("========================================");

    console.log("EDIT DELIVERY SHEET:", editDeliverySheet);

    console.log("COURIER TYPE:", editDeliverySheet.courierType);

    console.log("COURIER SERVICE ID:", editDeliverySheet.courierServiceId);

    console.log("COURIER NAME:", editDeliverySheet.courierName);

    console.log("DRIVER ID:", editDeliverySheet.driverId);

    console.log("DRIVER NAME:", editDeliverySheet.driverName);

    console.log("DRIVER ID NO:", editDeliverySheet.driverIdNo);

    console.log("CASINGS:", editDeliverySheet.casings);

    console.log("========================================");

    // ==========================================
    // DATE
    // ==========================================

    if (editDeliverySheet.createdAtUtc) {
      const date = new Date(editDeliverySheet.createdAtUtc)
        .toISOString()
        .split("T")[0];

      modal.setDeliveryDate(date);
    }

    // ==========================================
    // LOAD EXISTING CASINGS
    //
    // THIS FIXES RIGHT TABLE
    // ==========================================

    if (Array.isArray(editDeliverySheet.casings)) {
      modal.loadEditCasings(editDeliverySheet.casings);
    } else {
      modal.loadEditCasings([]);
    }

    // ==========================================
    // SET COURIER / DRIVER DETAILS
    // ==========================================

    setDispatchTeam((prev) => ({
      ...prev,

      courierName: editDeliverySheet.courierName ?? "",

      regNo: editDeliverySheet.vehicleRegNo ?? "",

      driverName: editDeliverySheet.driverName ?? "",

      driverId: Number(editDeliverySheet.driverId ?? 0),

      driverIdNo: editDeliverySheet.driverIdNo ?? "",

      courierServiceId: Number(editDeliverySheet.courierServiceId ?? 0),
    }));
  }, [show, editDeliverySheet]);

  // ==========================================
  // SET REGION IN EDIT MODE
  // ==========================================

  useEffect(() => {
    if (!show || !editDeliverySheet || modal.regions.length === 0) {
      return;
    }

    const editRegionId = Number(
      editDeliverySheet.regionId ?? editDeliverySheet.region?.id ?? 0,
    );

    const editRegionName =
      editDeliverySheet.regionName ??
      editDeliverySheet.region?.regionName ??
      "";

    const selectedRegion = editRegionId
      ? modal.regions.find((region) => Number(region.id) === editRegionId)
      : modal.regions.find(
          (region) =>
            region.regionName.trim().toLowerCase() ===
            editRegionName.trim().toLowerCase(),
        );

    if (selectedRegion) {
      console.log("EDIT REGION FOUND:", selectedRegion);

      modal.setSelectedRegionId(selectedRegion.id);
    } else {
      console.warn(
        "Region not found in Edit Delivery Sheet:",
        editDeliverySheet,
      );
    }
  }, [show, editDeliverySheet, modal.regions]);

  // ==========================================
  // SET CUSTOMER + SERVICE TYPE
  // ==========================================

  // ==========================================
  // SET CUSTOMER + SERVICE TYPE IN EDIT MODE
  // ==========================================

  useEffect(() => {
    if (!show || !editDeliverySheet) {
      return;
    }

    const firstCasing = editDeliverySheet.casings?.[0];

    // ==========================================
    // CUSTOMER
    // ==========================================

    const customerName = firstCasing?.customerName ?? "";

    const customerNumber =
      firstCasing?.customerNumber ?? editDeliverySheet.customerNumber ?? "";

    // Display customer name immediately
    if (customerName) {
      setCustomerSearch(customerName);
    }

    // Match customer after region-based API completes
    if (modal.customers.length > 0) {
      const customer = modal.customers.find(
        (item) =>
          (customerNumber && item.customerNumber === customerNumber) ||
          item.customerName?.trim().toLowerCase() ===
            customerName.trim().toLowerCase(),
      );

      if (customer) {
        console.log("EDIT CUSTOMER FOUND:", customer);

        modal.setSelectedCustomerId(customer.customerNumber);

        setCustomerSearch(customer.customerName);
      }
    }

    // ==========================================
    // SERVICE TYPE
    // ==========================================

    const serviceName =
      firstCasing?.serviceType ?? firstCasing?.serviceTypeName;

    if (serviceName && modal.serviceTypes.length > 0) {
      const service = modal.serviceTypes.find(
        (item) =>
          item.serviceTypeName?.trim().toLowerCase() ===
          serviceName.trim().toLowerCase(),
      );

      if (service) {
        modal.setServiceType(service.serviceTypeId.toString());
      }
    }
  }, [show, editDeliverySheet, modal.customers, modal.serviceTypes]);

  // ==========================================
  // DON'T RENDER
  // ==========================================

  if (!show) {
    return null;
  }

  // ==========================================
  // SAVE / UPDATE
  // ==========================================

  const handleSave = async () => {
    // ==========================================
    // CUSTOMER
    // ==========================================

    if (!modal.selectedCustomerId) {
      alert("Please select customer");

      return;
    }

    // ==========================================
    // SERVICE
    // ==========================================

    if (!modal.serviceType) {
      alert("Please select service type");

      return;
    }

    // ==========================================
    // CASINGS
    // ==========================================

    if (modal.selectedCasings.length === 0) {
      alert("Please add at least one casing");

      return;
    }
    // ==========================================
    // COURIER TYPE
    // ==========================================

    const courierType = isInternal ? 2 : 1;

    // ==========================================
    // COURIER SERVICE
    // ==========================================

    const courierServiceId = dispatchTeam.courierServiceId?.toString() ?? "0";

    // ==========================================
    // VALIDATE COURIER SERVICE
    // ==========================================

    if (!dispatchTeam.courierServiceId) {
      alert("Please select Courier Service");

      return;
    }

    // ==========================================
    // VALIDATE DRIVER
    // ==========================================

    if (!dispatchTeam.driverName) {
      alert("Please select/enter driver details");

      return;
    }

    // ==========================================
    // EXTERNAL
    //
    // Reg No + Driver Name + ID required
    // ==========================================

    if (!isInternal) {
      if (!dispatchTeam.regNo || !dispatchTeam.driverIdNo) {
        alert("Please enter vehicle and driver details");

        return;
      }
    }
    // ==========================================
    // EDIT MODE
    // ==========================================

    if (editDeliverySheet?.deliverySheetId) {
      const { addOrderCasingIds, removeOrderCasingIds } =
        modal.getUpdateCasingIds();

      const updatePayload = {
        courierServiceId: Number(dispatchTeam.courierServiceId),

        courierVehicleId: isInternal
          ? Number(dispatchTeam.courierVehicleId)
          : null,
        courierName: isInternal ? null : dispatchTeam.courierName || null,
        driverId: isInternal ? Number(dispatchTeam.driverId) : null,

        vehicleRegNo: isInternal ? null : dispatchTeam.regNo || null,

        driverName: isInternal ? null : dispatchTeam.driverName || null,

        driverIdNo: isInternal ? null : dispatchTeam.driverIdNo || null,

        remarks: editDeliverySheet.remarks ?? "",

        addOrderCasingIds,
        removeOrderCasingIds,
      };

      console.log("========================================");

      console.log(
        "UPDATE DELIVERY SHEET ID:",
        editDeliverySheet.deliverySheetId,
      );

      console.log("UPDATE DELIVERY SHEET PAYLOAD:", updatePayload);

      console.log("========================================");

      try {
        const response = await dispatchServiceApi.updateDeliverySheet(
          editDeliverySheet.deliverySheetId,
          updatePayload,
        );

        console.log("UPDATE RESPONSE:", response.data);

        if (response.data?.success) {
          alert("Customer delivery updated successfully");

          onSave?.(response.data);

          modal.reset();

          onClose();

          return;
        }

        alert(response.data?.error || "Failed to update customer delivery");
      } catch (error) {
        console.error("Error updating delivery sheet:", error);

        alert("Failed to update customer delivery");
      }

      return;
    }

    
    // ==========================================
    // CREATE MODE
    // ==========================================

    const orderCasingIds = modal.selectedCasings.map(
      (casing) => casing.orderCasingId,
    );

    // const payload = {
    //   orderCasingIds,

    //   courierType,

    //   courierServiceId,

    //   courierName: dispatchTeam.courierName,

    //   vehicleRegNo: dispatchTeam.regNo,

    //   driverId: dispatchTeam.driverId,

    //   driverName: dispatchTeam.driverName,

    //   driverIdNo: dispatchTeam.driverIdNo,

    //   remarks: "",
    // };
    if (!dispatchTeam.courierServiceId) {
      alert("Please select Courier Service");
      return;
    }

    if (isInternal) {
      if (!dispatchTeam.courierVehicleId) {
        alert("Please select Vehicle Reg No");
        return;
      }

      if (!dispatchTeam.driverId) {
        alert("Please select Driver");
        return;
      }
    }
    const payload = {
      orderCasingIds,

      courierServiceId: Number(dispatchTeam.courierServiceId),

      courierVehicleId: isInternal
        ? Number(dispatchTeam.courierVehicleId)
        : null,
      courierName: isInternal ? null : dispatchTeam.courierName || null,
      driverId: isInternal ? Number(dispatchTeam.driverId) : null,

      // vehicleRegNo: isInternal ? null : dispatchTeam.regNo,
      vehicleRegNo: dispatchTeam.regNo || null,

      driverName: isInternal ? null : dispatchTeam.driverName,

      driverIdNo: isInternal ? null : dispatchTeam.driverIdNo,

      remarks: isInternal ? "Internal delivery" : "",
    };

    console.log("CREATE DELIVERY SHEET PAYLOAD:", payload);

    try {
      const response = await dispatchServiceApi.saveDeliverySheet(payload);

      console.log("CREATE RESPONSE:", response.data);

      if (response.data?.success) {
        alert("Customer delivery saved successfully");

        onSave?.(response.data);

        modal.reset();

        onClose();

        return;
      }

      alert(response.data?.error || "Failed to save customer delivery");
    } catch (error) {
      console.error("Error saving delivery sheet:", error);

      alert("Failed to save customer delivery");
    }
  };

  // ==========================================
  // CLOSE
  // ==========================================

  const handleClose = () => {
    modal.reset();

    onClose();
  };

  // ==========================================
  // CASING STATUS HELPER
  // ==========================================

  const getCasingStatus = (item: CustomerCasing) => {
    if (item.rejectedAtStage !== null && item.rejectedAtStage !== undefined) {
      return <span className="badge bg-danger">Rejected</span>;
    }

    const serviceLower = item.service?.trim().toLowerCase();

    if (serviceLower === "retread" || serviceLower === "retreaded") {
      return <span className="badge bg-success">Retreaded</span>;
    }

    if (serviceLower === "repair" || serviceLower === "repaired") {
      return <span className="badge bg-info text-dark">Repaired</span>;
    }

    return <span className="badge bg-secondary">{item.service || "-"}</span>;
  };

  return (
    <>
      <div className="modal fade show d-block">
        <div className="modal-dialog modal-fullscreen modal-dialog-centered p-5">
          <div className="modal-content">
            {/* ==================================
                HEADER
            ================================== */}

            <div className="modal-header">
              <h5 className="modal-title text-white">
                {editDeliverySheet
                  ? "Edit Customer Delivery Order"
                  : "Customer Delivery Order"}
              </h5>

              <button
                className="btn-close btn-close-white"
                onClick={handleClose}
              />
            </div>

            {/* ==================================
                BODY
            ================================== */}

            <div className="modal-body text-start">
              {/* ==================================
                  DELIVERY ORDER DETAILS
              ================================== */}

              <div className="row mb-2">
                {/* ==================================
                    LEFT
                ================================== */}

                <div className="col-md-6 border p-2">
                  <h6>Delivery Order Details</h6>

                  {/* DATE */}

                  <div className="mt-2">
                    <label>Date</label>

                    <input
                      type="date"
                      className="form-control"
                      value={modal.deliveryDate}
                      onChange={(e) => modal.setDeliveryDate(e.target.value)}
                    />
                  </div>

                  {/* REGION */}

                  <div className="mt-2">
                    <label className="form-label">Region</label>

                    <select
                      className="form-select"
                      value={modal.selectedRegionId ?? ""}
                      disabled={modal.loadingRegions}
                      onChange={(e) => {
                        const regionId = e.target.value
                          ? Number(e.target.value)
                          : null;

                        modal.setSelectedRegionId(regionId);
                      }}
                    >
                      <option value="">
                        {modal.loadingRegions
                          ? "Loading Regions..."
                          : "-- Select Region --"}
                      </option>

                      {modal.regions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {region.regionName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* CUSTOMER NAME - SEARCHABLE */}

                  <div className="mt-2">
                    <label className="form-label">Customer Name</label>

                    <div className="position-relative">
                      <input
                        type="text"
                        className="form-control"
                        placeholder={
                          !modal.selectedRegionId
                            ? "Please select region first"
                            : modal.loadingCustomers
                              ? "Loading customers..."
                              : "Click to select or search customer..."
                        }
                        value={
                          customerSearch ||
                          modal.selectedCustomer?.customerName ||
                          ""
                        }
                        disabled={
                          !modal.selectedRegionId ||
                          modal.loadingCustomers ||
                          !!editDeliverySheet
                        }
                        onClick={() => {
                          if (
                            !modal.loadingCustomers &&
                            modal.selectedRegionId
                          ) {
                            setShowCustomerDropdown(true);
                          }
                        }}
                        onChange={(e) => {
                          setCustomerSearch(e.target.value);
                          modal.setSelectedCustomerId("");
                          setShowCustomerDropdown(true);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setShowCustomerDropdown(false);
                          }
                        }}
                      />

                      {showCustomerDropdown &&
                        modal.selectedRegionId &&
                        !modal.loadingCustomers &&
                        !editDeliverySheet && (
                          <div
                            className="position-absolute w-100 bg-white border rounded shadow"
                            style={{
                              zIndex: 1055,
                              maxHeight: "250px",
                              overflowY: "auto",
                              top: "100%",
                            }}
                          >
                            {filteredCustomers.length > 0 ? (
                              filteredCustomers.map((customer) => (
                                <button
                                  key={customer.customerNumber}
                                  type="button"
                                  className="dropdown-item py-2 border-bottom text-start"
                                  onClick={() => {
                                    modal.setSelectedCustomerId(
                                      customer.customerNumber,
                                    );

                                    setCustomerSearch(customer.customerName);
                                    setShowCustomerDropdown(false);
                                  }}
                                >
                                  <div className="fw-semibold px-2">
                                    {customer.customerName}
                                  </div>

                                  <small className="text-muted px-2">
                                    {customer.customerNumber}
                                  </small>
                                </button>
                              ))
                            ) : (
                              <div className="text-center text-muted py-3">
                                No customers found
                              </div>
                            )}
                          </div>
                        )}
                    </div>

                    {modal.loadingCustomers && (
                      <small className="text-muted">Loading customers...</small>
                    )}
                  </div>

                  {/* SERVICE TYPE */}

                  <div className="mt-2">
                    <label>Service Type</label>

                    <select
                      className="form-select"
                      value={modal.serviceType}
                      onChange={(e) => modal.setServiceType(e.target.value)}
                      disabled={
                        modal.loadingServiceTypes || !!editDeliverySheet
                      }
                    >
                      <option value="">
                        {modal.loadingServiceTypes
                          ? "Loading Service Types..."
                          : "-- Select Service Type --"}
                      </option>

                      {modal.serviceTypes.map((service) => (
                        <option
                          key={service.serviceTypeId}
                          value={service.serviceTypeId}
                        >
                          {service.serviceTypeName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* ==================================
                    RIGHT - DISPATCH TEAM
                ================================== */}

                <div className="col-md-6 border p-2">
                  <h6>Dispatch Team</h6>

                  {/* SALES REP */}

                  <div className="mt-2">
                    <label>Sales Rep</label>

                    <input
                      className="form-control"
                      value={dispatchTeam.salesRep ?? ""}
                      readOnly
                      placeholder="Auto-filled based on customer"
                    />
                  </div>

                  {/* ==================================
                      COURIER + REG
                  ================================== */}

                  <div className="row mt-2">
                    {/* COURIER SERVICE */}

                    <div className="col-md-6">
                      <label>Courier Service</label>

                      <select
                        className="form-select"
                        value={modal.selectedCourierServiceId ?? ""}
                        disabled={modal.loadingCourierServices}
                        onChange={(e) => {
                          const id = e.target.value
                            ? Number(e.target.value)
                            : null;

                          console.log("Selected Courier Service:", id);

                          modal.setSelectedCourierServiceId(id);

                          const selectedCourier = modal.courierServices.find(
                            (item) =>
                              Number(item.courierServiceId) === Number(id),
                          );

                          console.log("Selected Courier:", selectedCourier);

                          setDispatchTeam((prev) => ({
                            ...prev,

                            courierServiceId: id ?? 0,

                            courierName: selectedCourier?.courierName ?? "",

                            // Clear driver
                            driverId: 0,

                            driverName: "",

                            driverIdNo: "",
                          }));
                        }}
                      >
                        <option value="">
                          {modal.loadingCourierServices
                            ? "Loading Courier Services..."
                            : "-- Select Courier Service --"}
                        </option>

                        {modal.courierServices.map((courier) => (
                          <option
                            key={courier.courierServiceId}
                            value={courier.courierServiceId}
                          >
                            {courier.courierName}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* REG NO */}

                    {/* <div className="col-md-6">
                      <label>
                        Reg No#
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        value={
                          dispatchTeam.regNo ??
                          ""
                        }
                        onChange={(e) => {
                          setDispatchTeam(
                            (prev) => ({
                              ...prev,

                              regNo:
                                e.target.value,
                            }),
                          );
                        }}
                      />
                    </div> */}
                    <div className="col-md-6">
                      <label>
                        {isInternal ? "Vehicle Reg No" : "Vehicle Reg No"}
                      </label>
                      {isInternal ? (
                        <select
                          className="form-select"
                          value={dispatchTeam.courierVehicleId ?? ""}
                          disabled={modal.loadingVehicles}
                          onChange={(e) => {
                            const vehicleId = e.target.value
                              ? Number(e.target.value)
                              : 0;

                            const selectedVehicle = modal.vehicles.find(
                              (vehicle) =>
                                Number(vehicle.courierVehicleId) === vehicleId,
                            );

                            setDispatchTeam((prev) => ({
                              ...prev,
                              courierVehicleId: vehicleId,
                              regNo: selectedVehicle?.vehicleRegNo ?? "",
                            }));
                          }}
                        >
                          <option value="">
                            {modal.loadingVehicles
                              ? "Loading Vehicles..."
                              : "-- Select Vehicle Reg No --"}
                          </option>

                          {modal.vehicles.map((vehicle) => (
                            <option
                              key={vehicle.courierVehicleId}
                              value={vehicle.courierVehicleId}
                            >
                              {vehicle.vehicleRegNo}
                            </option>
                          ))}
                        </select>
                      ) : (
                        // Keep your existing external vehicle input here
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Vehicle Reg No"
                          value={dispatchTeam.regNo ?? ""}
                          onChange={(e) =>
                            setDispatchTeam((prev) => ({
                              ...prev,
                              regNo: e.target.value,
                            }))
                          }
                        />
                      )}
                    </div>
                  </div>

                  {/* ==================================
                      DRIVER
                  ================================== */}

                  <div className="row mt-2">
                    {/* DRIVER NAME */}

                    <div className="col-md-6">
                      <label>Driver Name</label>

                      {isInternal ? (
                        <select
                          className="form-select"
                          value={modal.selectedDriverId ?? ""}
                          disabled={
                            !modal.selectedCourierServiceId ||
                            modal.loadingDrivers
                          }
                          onChange={(e) => {
                            const driverId = e.target.value
                              ? Number(e.target.value)
                              : null;

                            console.log("Selected Driver:", driverId);

                            modal.handleDriverChange(driverId);
                          }}
                        >
                          <option value="">
                            {modal.loadingDrivers
                              ? "Loading Drivers..."
                              : !modal.selectedCourierServiceId
                                ? "Select Courier Service First"
                                : "-- Select Driver --"}
                          </option>

                          {modal.drivers.map((driver) => (
                            <option
                              key={driver.driverId}
                              value={driver.driverId}
                            >
                              {driver.driverName}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Driver Name"
                          value={dispatchTeam.driverName ?? ""}
                          onChange={(e) => {
                            setDispatchTeam((prev) => ({
                              ...prev,

                              driverName: e.target.value,
                            }));
                          }}
                        />
                      )}
                    </div>

                    {/* ID NO */}

                    {/* <div className="col-md-6"> */}
                    {/* <label>ID No#</label>

                      <input
                        type="text"
                        className="form-control"
                        value={dispatchTeam.driverIdNo ?? ""}
                        readOnly={isInternal}
                        placeholder={
                          isInternal
                            ? "Auto-filled from selected driver"
                            : "Enter Driver ID"
                        }
                        onChange={(e) => {
                          if (isInternal) {
                            return;
                          }

                          setDispatchTeam((prev) => ({
                            ...prev,

                            driverIdNo: e.target.value,
                          }));
                        }}
                      /> */}

                    {/* ID NO - EXTERNAL ONLY */}
                    {!isInternal && (
                      <div className="col-md-6">
                        <label>ID No#</label>

                        <input
                          type="text"
                          className="form-control"
                          value={dispatchTeam.driverIdNo ?? ""}
                          placeholder="Enter Driver ID"
                          onChange={(e) =>
                            setDispatchTeam((prev) => ({
                              ...prev,
                              driverIdNo: e.target.value,
                            }))
                          }
                        />
                      </div>
                    )}
                    {/* </div> */}
                  </div>
                </div>
              </div>

              {/* ==================================
                  CASING TABLES
              ================================== */}

              <div className="row mt-2">
                {/* ==================================
                    LEFT TABLE
                ================================== */}

                <div className="col-md-6 border p-2">
                  <h6>Customer Casing Orders</h6>

                  <table className="table table-sm table-bordered">
                    <thead>
                      <tr className="bg-new">
                        <th>Batch No</th>

                        <th>Production No</th>

                        <th>Tyre Size</th>
                        <th>Tyre Ref</th>

                        <th>+</th>
                      </tr>
                    </thead>

                    <tbody>
                      {modal.availableCasings.length > 0 ? (
                        modal.availableCasings.map((item: CustomerCasing) => (
                          <tr key={item.orderCasingId}>
                            <td>{item.batchNo}</td>

                            <td>{item.productionNo}</td>

                            <td>{item.tyreSize}</td>
                            <td>{item.tyreReferenceNumber}</td>

                            <td>
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                onClick={() => modal.handleAddCasing(item)}
                              >
                                +
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center text-muted">
                            {modal.loadingBatchCasings
                              ? "Loading Customer Casing Orders..."
                              : "No casings available"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* ==================================
                    RIGHT TABLE
                ================================== */}

                {/* <div className="col-md-6">
                  <div className="border p-2">
                    <h6>
                      Repaired & Retreaded Casings (
                      {modal.selectedCasings.length})
                    </h6>

                    <table className="table table-sm table-bordered">
                      <thead>
                        <tr className="bg-new">
                          <th>Service</th>

                          <th>Batch No</th>

                          <th>Production No</th>

                          <th>Tyre Size</th>
                          <th>Tyre Ref</th>

                          <th>Tyre Make</th>

                          <th>-</th>
                        </tr>
                      </thead>

                      <tbody>
                        {modal.selectedCasings.length > 0 ? (
                          modal.selectedCasings.map((item: CustomerCasing) => (
                            <tr key={item.orderCasingId}>
                              <td>{item.service}</td>

                              <td>{item.batchNo}</td>

                              <td>{item.productionNo}</td>

                              <td>{item.tyreSize}</td>
                              <td>{item.tyreReferenceNumber}</td>

                              <td>{item.tyreMake}</td>

                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger"
                                  onClick={() => modal.handleRemoveCasing(item)}
                                >
                                  -
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="text-center text-muted">
                              No casings selected
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div> */}
                {/* ==================================
                    RIGHT TABLE
                ================================== */}

                <div className="col-md-6">
                  <div className="border p-2">
                    <h6>
                      Repaired & Retreaded Casings (
                      {modal.selectedCasings.length})
                    </h6>

                    <table className="table table-sm table-bordered">
                      <thead>
                        <tr className="bg-new">
                          <th>Service</th>

                          <th>Batch No</th>

                          <th>Production No</th>

                          <th>Tyre Size</th>

                          <th>Tyre Ref</th>

                          <th>Tyre Make</th>

                          <th>Status</th>

                          <th>-</th>
                        </tr>
                      </thead>

                      <tbody>
                        {modal.selectedCasings.length > 0 ? (
                          modal.selectedCasings.map((item: CustomerCasing) => (
                            <tr key={item.orderCasingId}>
                              <td>{item.service}</td>

                              <td>{item.batchNo}</td>

                              <td>{item.productionNo}</td>

                              <td>{item.tyreSize}</td>

                              <td>{item.tyreReferenceNumber}</td>

                              <td>{item.tyreMake}</td>

                              <td>{getCasingStatus(item)}</td>

                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger"
                                  onClick={() => modal.handleRemoveCasing(item)}
                                >
                                  -
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="text-center text-muted">
                              No casings selected
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* ==================================
                  FOOTER
              ================================== */}

              <div className="d-flex justify-content-between mt-3">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClose}
                >
                  ← Close
                </button>

                <button
                  type="button"
                  className="btn btn-success px-4"
                  onClick={handleSave}
                  disabled={
                    modal.loadingCustomers ||
                    modal.loadingServiceTypes ||
                    modal.loadingBatchCasings
                  }
                >
                  {editDeliverySheet
                    ? "✔ Update Customer Delivery"
                    : "✔ Save Customer Delivery"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BACKDROP */}

      <div className="modal-backdrop fade show"></div>
    </>
  );
};

export default CustomerDeliveryOrderModal;
