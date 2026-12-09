// src/features/collection/page/CollectionPage.tsx

import { useEffect, useMemo, useState } from "react";

import "../styles/Collection.css";

import CustomerSelection from "../components/CustomerSelection";

import OrderDetails from "../components/OrderDetails";

import OrderTable from "../components/OrderTable";

import RetreadForm from "../components/forms/RetreadForm";

import RepairForm from "../components/forms/RepairForm";

import ClaimForm from "../components/forms/ClaimForm";

// import customerService from "../services/customerService";
import useCustomers from "../hooks/useCustomers";

import masterService from "../services/masterService";
import { useTyreSizes } from "../hooks/useTyreSizes";

import { usePatterns } from "../hooks/usePatterns";
import { getApiErrorMessage } from "../utils/getCollectionErrorMessage";

import type {
  Category,
  Customer,
  Pattern,
  RimSize,
  ServiceType,
  TyreMake,
  TyreSize,
} from "../types/collection.types";
import { RingLoader } from "react-spinners";

type Props = {
  editMode?: boolean;
  casing?: any;
  onClose?: () => void;
  onSuccess?: () => void;
  hideLayout?: boolean;
  setSaveEditLoading?: (loading: boolean) => void;

  // NEW: add a casing to an existing customer order
  addToExistingOrder?: boolean;
  existingOrder?: any;

  onSubmittingChange?: (isSubmitting: boolean) => void;
};

const CollectionPage = ({
  editMode = false,
  casing,
  onClose,
  onSuccess,
  hideLayout = false,
  setSaveEditLoading,

  addToExistingOrder = false,
  existingOrder,
  onSubmittingChange,
}: Props) => {
  // =========================================================
  // CUSTOMER
  // =========================================================

  // const [customers, setCustomers] =
  //   useState<Customer[]>([]);
  const [factoryCode, setFactoryCode] = useState("");
  const [manufacturingWeek, setManufacturingWeek] = useState("");
  const [manufacturingYear, setManufacturingYear] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [selectedRegionId, setSelectedRegionId] = useState<string>("");

  const [selectedZoneId, setSelectedZoneId] = useState<string>("");

  const [deliveryRegionId, setDeliveryRegionId] = useState<string>("");
  const [deliveryZoneId, setDeliveryZoneId] = useState<string>("");
  // =========================================================
  // SERVICE
  // =========================================================

  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);

  const [serviceTypeId, setServiceTypeId] = useState<string>("");

  // =========================================================
  // CATEGORY
  // =========================================================

  const [categories, setCategories] = useState<Category[]>([]);

  const [category, setCategory] = useState<Category | null>(null);

  const [selectedTyreName, setSelectedTyreName] = useState<string>("");

  // =========================================================
  // MAKE
  // =========================================================

  const [make, setMake] = useState<TyreMake[]>([]);

  const [selectedMake, setSelectedMake] = useState<string | null>(null);

  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  const [search, setSearch] = useState<string>("");

  const [tyreClass, setTyreClass] = useState<string>("");

  const [tyreMakeId, setTyreMakeId] = useState<number>(0);

  const [tyreClassificationId, setTyreClassificationId] = useState<number>(0);

  // =========================================================
  // COMMON FIELDS
  // =========================================================

  const [model, setModel] = useState<string>("");

  const [serial, setSerial] = useState<string>("");

  const [dot, setDot] = useState<string>("");

  const [otherNumber, setOtherNumber] = useState<string>("");

  const [vehicleReg, setVehicleReg] = useState<string>("");

  const [noOfRepairs, setNoOfRepairs] = useState<string>("");

  // =========================================================
  // RETREAD
  // =========================================================

  const [isRetreaded, setIsRetreaded] = useState<boolean>(false);

  const [noOfRetreads, setNoOfRetreads] = useState<string>("");

  const [previousPattern, setPreviousPattern] = useState<string>("");

  const [retreadRef, setRetreadRef] = useState<string>("");

  // =========================================================
  // PATTERN
  // =========================================================

  const [override, setOverride] = useState<boolean>(false);

  // =========================================================
  // REPAIR
  // =========================================================

  const [remainingTreadDepth, setRemainingTreadDepth] = useState<string>("");

  const [remarks, setRemarks] = useState<string>("");

  const [repairType, setRepairType] = useState<string>("");

  const [repairLocation, setRepairLocation] = useState<string>("");

  const [repairQty, setRepairQty] = useState<string>("");

  const [repairs, setRepairs] = useState<any[]>([]);

  const [damageTypes, setDamageTypes] = useState<any[]>([]);

  const [repairLocations, setRepairLocations] = useState<any[]>([]);
  // =========================================================
  // CLAIM
  // =========================================================

  const [images, setImages] = useState<any[]>([]);

  const [showPreview, setShowPreview] = useState<boolean>(false);

  const [selectedImage, setSelectedImage] = useState<any>(null);

  const [patternMismatch, setPatternMismatch] = useState<boolean>(false);

  const [showRejectMessage, setShowRejectMessage] = useState<boolean>(false);

  const [orderNumber, setOrderNumber] = useState<string>("");

  // Book Number input
  const [bookNumber, setBookNumber] = useState<string>("");
  // =========================
  // ADD THESE STATES
  // =========================

  const [isValidatingMaterial, setIsValidatingMaterial] = useState(false);

  const [isFinishedMaterialValid, setIsFinishedMaterialValid] = useState<
    boolean | null
  >(null);

  const [materialValidationMessage, setMaterialValidationMessage] =
    useState("");


  // RAW MATERIAL INVENTORY AVAILABILITY
  const [isCheckingRawMaterial, setIsCheckingRawMaterial] = useState(false);

  const [rawMaterialAvailability, setRawMaterialAvailability] =
    useState<any>(null);

  const [rawMaterialAvailabilityError, setRawMaterialAvailabilityError] =
    useState("");

  // TYRE HISTORY
  const [showTyreHistory, setShowTyreHistory] = useState<boolean>(false);

  const {
    customers,
    loading,
    error: customersError,
    reloadCustomers,
  } = useCustomers(selectedRegionId);

  const {
    rimSizes,
    selectedRimSize,
    setSelectedRimSize,

    tyreSizes,
    tyreSize,
    setTyreSize,

    loadRimSizes,
  } = useTyreSizes(category?.categoryId);

  const {
    patterns,
    widths,

    selectedPattern,
    setSelectedPattern,

    selectedPatternObj,
    setSelectedPatternObj,

    selectedWidth,
    setSelectedWidth,

    selectedVariantId,
    setSelectedVariantId,

    brand,
    setBrand,

    patternClass,
    setPatternClass,

    handlePatternChange,
  } = usePatterns(
    category?.categoryId,
    tyreClassificationId,
    isRetreaded,
    override,
  );
  const tyreHistoryList = [
    {
      invoiceDate: "01/12/2024",
      invoiceNo: "INV-1023",
      invoiceAmount: "12500",
      previousPattern: "A100",
      repairMaterial: "Rubber",
      serviceType: "Retread",
    },

    {
      invoiceDate: "08/10/2023",
      invoiceNo: "INV-0987",
      invoiceAmount: "9800",
      previousPattern: "A102",
      repairMaterial: "Compound",
      serviceType: "Repair",
    },

    {
      invoiceDate: "14/05/2023",
      invoiceNo: "INV-0756",
      invoiceAmount: "10200",
      previousPattern: "A103",
      repairMaterial: "Rubber",
      serviceType: "Retread",
    },
  ];

  // CLAIM EXTRA
  const [claimType, setClaimType] = useState<string>("");

  const [currentPattern, setCurrentPattern] = useState<string>("");

  const [originalTreadDepth, setOriginalTreadDepth] = useState<string>("");

  const [claimRemainingTreadDepth, setClaimRemainingTreadDepth] =
    useState<string>("");

  const [driverName, setDriverName] = useState<string>("");

  const [mileage, setMileage] = useState<string>("");

  const [incidentLocation, setIncidentLocation] = useState<string>("");

  const [axlePosition, setAxlePosition] = useState<string>("");

  const [productionDate, setProductionDate] = useState<string>("");

  const [manifestation, setManifestation] = useState<string>("");

  const [suggestedAction, setSuggestedAction] = useState<string>("");

  const [claimStatus, setClaimStatus] = useState<string>("");

  const [claimRemarks, setClaimRemarks] = useState<string>("");

  const [rejectedPatternNo, setRejectedPatternNo] = useState<string>("");

  // =========================================================
  // TABLE
  // =========================================================

  const [orderItems, setOrderItems] = useState<any[]>([]);

  // =========================================================
  // LOAD INITIAL
  // =========================================================

  useEffect(() => {
    // loadCustomers();

    loadServiceTypes();

    loadTyreMakes();
    loadDamageTypes();
    loadRepairLocations();
  }, []);

  const validateDot = () => {
    if (factoryCode.length < 2 || factoryCode.length > 3) {
      alert("Factory Code must be 2 or 3 alphanumeric characters.");
      return false;
    }

    const week = Number(manufacturingWeek);

    if (week < 1 || week > 52) {
      alert("Manufacturing Week must be between 01 and 52.");
      return false;
    }

    const currentYear = new Date().getFullYear() % 100;
    const year = Number(manufacturingYear);

    if (year > currentYear) {
      alert("Manufacturing Year cannot be in the future.");
      return false;
    }

    return true;
  };

  useEffect(() => {
    // Both fields are required before validating.
    if (!selectedTyreName.trim() || !selectedPattern.trim()) {
      setIsFinishedMaterialValid(null);
      setMaterialValidationMessage("");
      setIsValidatingMaterial(false);
      return;
    }

    let cancelled = false;

    const validateMaterial = async () => {
      setIsValidatingMaterial(true);
      setIsFinishedMaterialValid(null);
      setMaterialValidationMessage("");

      try {
        const response = await masterService.validateFinishedMaterial(
          selectedTyreName.trim(),
          selectedPattern.trim(),
        );

        if (cancelled) return;

        const isValid =
          response.data?.success === true && response.data?.data === true;

        setIsFinishedMaterialValid(isValid);

        if (!isValid) {
          setMaterialValidationMessage(
            "The selected tyre size and pattern do not have a matching finished material.",
          );
        }
      } catch (error: any) {
        if (cancelled) return;
        const message = getApiErrorMessage(error);
        // const message =
        //   error?.response?.data?.error?.message ||
        //   error?.response?.data?.message ||
        //   "Unable to validate the selected tyre size and pattern.";

        setIsFinishedMaterialValid(false);
        setMaterialValidationMessage(message);
      } finally {
        if (!cancelled) {
          setIsValidatingMaterial(false);
        }
      }
    };

    validateMaterial();

    return () => {
      cancelled = true;
    };
  }, [selectedTyreName, selectedPattern]);


  useEffect(() => {
    const treadPatternId = selectedPatternObj?.treadPatternId;
    const width = Number(selectedWidth);

    // Both Pattern and Width must be selected.
    if (!treadPatternId || !selectedWidth || !Number.isFinite(width) || width <= 0) {
      setRawMaterialAvailability(null);
      setRawMaterialAvailabilityError("");
      setIsCheckingRawMaterial(false);
      return;
    }

    let cancelled = false;

    const checkRawMaterialAvailability = async () => {
      setIsCheckingRawMaterial(true);
      setRawMaterialAvailability(null);
      setRawMaterialAvailabilityError("");

      try {
        const response = await masterService.getRawMaterialAvailability(
          treadPatternId,
          width,
        );

        if (cancelled) return;

        const result = response.data?.data;

        if (response.data?.success !== true || !result) {
          setRawMaterialAvailabilityError(
            "Unable to check raw material availability. Please try again.",
          );
          return;
        }

        setRawMaterialAvailability(result);
      } catch (error: unknown) {
        if (cancelled) return;

        const apiError = error as {
          response?: {
            status?: number;
            data?: {
              error?: {
                code?: string;
              };
            };
          };
        };

        const status = apiError?.response?.status;
        const errorCode = apiError?.response?.data?.error?.code;

        // Show understandable messages instead of backend exceptions.
        if (status === 404 || errorCode === "NOT_FOUND") {
          setRawMaterialAvailabilityError(
            "No active raw material variant was found for this pattern and width.",
          );
        } else if (
          status === 409 ||
          errorCode === "AMBIGUOUS_VARIANT"
        ) {
          setRawMaterialAvailabilityError(
            "Multiple raw material variants match this pattern and width. Please contact the administrator.",
          );
        } else if (status === 400 || errorCode === "VALIDATION_ERROR") {
          setRawMaterialAvailabilityError(
            "Invalid pattern or width selection. Please select them again.",
          );
        } else if (!error || !apiError.response) {
          setRawMaterialAvailabilityError(
            "Unable to connect to the server. Please check your internet connection and try again.",
          );
        } else {
          setRawMaterialAvailabilityError(
            "Unable to check raw material availability at the moment. Please try again later.",
          );
        }

        // Technical details should only be available in the developer console.
        console.error("Raw material availability check failed:", error);
      } finally {
        if (!cancelled) {
          setIsCheckingRawMaterial(false);
        }
      }
    };

    void checkRawMaterialAvailability();

    return () => {
      cancelled = true;
    };
  }, [selectedPatternObj?.treadPatternId, selectedWidth]);

  // =========================================================
  // LOADERS
  // =========================================================

  const loadServiceTypes = async () => {
    const res = await masterService.getServiceTypes();

    setServiceTypes(res.data.data || []);
  };

  /**using it for add new casing button at customer approval */

  useEffect(() => {
    if (!addToExistingOrder || !existingOrder || serviceTypes.length === 0) {
      return;
    }

    // Bind the existing customer's details.
    const customer = existingOrder.customer;

    if (customer) {
      setSelectedCustomer({
        customerNumber: customer.customerNumber,
        customerName: customer.customerName,
        mobileNumber: customer.mobileNumber,
        email: customer.email,
        salesGroupDescription: customer.salesGroupDescription,
      });
    }

    // Keep the existing order number.
    setOrderNumber(existingOrder.orderNumber || "");

    // Book Number empty when Add New Casing opens.
    setBookNumber("");
    // Get the service type from an existing casing.
    const firstCasing = existingOrder.casings?.[0];

    const existingServiceTypeId =
      firstCasing?.serviceType?.id ??
      firstCasing?.serviceType?.serviceTypeId ??
      firstCasing?.serviceTypeId;

    if (existingServiceTypeId == null) {
      console.error(
        "Service type ID was not found on the existing order's casings.",
        existingOrder,
      );
      return;
    }

    const serviceId = String(existingServiceTypeId);

    setServiceTypeId(serviceId);

    // Load categories only for this service type.
    const loadExistingOrderCategories = async () => {
      try {
        const response = await masterService.getCategories(serviceId);
        setCategories(response.data.data || []);
      } catch (error) {
        alert(getApiErrorMessage(error));
      }
    };

    loadExistingOrderCategories();
  }, [addToExistingOrder, existingOrder, serviceTypes]);

  const loadTyreMakes = async () => {
    const res = await masterService.getTyreMakes();

    setMake(res.data.data || []);
  };
  const loadDamageTypes = async () => {
    try {
      const res = await masterService.getDamageTypes();

      setDamageTypes(res.data.data || []);
    } catch (error) {
      alert(getApiErrorMessage(error));
    }
  };

  const loadRepairLocations = async () => {
    try {
      const res = await masterService.getRepairLocations();

      setRepairLocations(res.data.data || []);
    } catch (error) {
      alert(getApiErrorMessage(error));
    }
  };

  //======================= EDIT ============================

  useEffect(() => {
    const loadEditData = async () => {
      if (!editMode || !casing) return;

      console.log("EDIT CASING", casing);

      // SERVICE TYPE
      if (casing.serviceType?.id) {
        const serviceId = casing.serviceType.id.toString();

        setServiceTypeId(serviceId);

        const catRes = await masterService.getCategories(serviceId);

        const categories = catRes.data.data || [];

        setCategories(categories);

        const selectedCategory = categories.find(
          (x: any) => x.categoryId === casing.category?.categoryId,
        );

        setCategory(selectedCategory || null);

        if (selectedCategory) {
          await loadRimSizes(selectedCategory.categoryId);
        }
      }
      if (casing.orderNumber) {
        setOrderNumber(casing.orderNumber);
      }
      if (casing.retreadDetail) {
        setSelectedPattern(casing.retreadDetail.patternName || "");

        setSelectedWidth(casing.retreadDetail.width?.toString() || "");

        setOverride(casing.retreadDetail.isPatternOverride || false);

        setSelectedVariantId(casing.retreadDetail.treadPatternVariantId || 0);
      }
      // COMMON

      // COMMON
      setSerial(casing.tyreReferenceNumber || "");

      // DOT NUMBER BINDING
      const dotNumber = casing.dotNumber || "";

      const [factory = "", week = "", year = ""] = dotNumber.split("-");

      setFactoryCode(factory);
      setManufacturingWeek(week);
      setManufacturingYear(year);

      setDot(dotNumber);

      setOtherNumber(casing.otherNumber || "");
      setVehicleReg(casing.vehicleRegistrationNumber || "");
      setModel(casing.model || "");

      setNoOfRepairs(casing.existingRepairsCount?.toString() || "");

      // RETREAD
      setIsRetreaded(Boolean(casing.isRetreaded));

      setNoOfRetreads(casing.noOfRetread?.toString() || "");

      setPreviousPattern(casing.previousPattern || "");

      setRetreadRef(casing.previousRetreader || "");

      // MAKE
      if (casing.tyreMake) {
        setSelectedMake(casing.tyreMake.name);

        setTyreMakeId(casing.tyreMake.id);

        setTyreClassificationId(casing.tyreClassification?.id || 0);

        setTyreClass(casing.tyreClassification?.name || "");
      }

      // RIM
      setSelectedRimSize(casing.rimSize?.toString() || "");

      // TYRE SIZE
      setTyreSize(casing.tyreSize?.tyreSizeId?.toString() || "");

      setSelectedTyreName(casing.tyreSize?.casingSize || "");

      // PATTERN
      if (casing.retreadDetail) {
        setSelectedPattern(casing.retreadDetail.patternName || "");

        setSelectedWidth(casing.retreadDetail.width?.toString() || "");

        setOverride(casing.retreadDetail.isPatternOverride || false);
      }
      if (casing.repairDetail) {
        setRemainingTreadDepth(
          casing.repairDetail.percentageRemainingTreadDepth?.toString() || "",
        );

        setRemarks(casing.repairDetail.remarks || "");

        setRepairs(
          (casing.repairDetail.operations || []).map(
            (x: any, index: number) => ({
              id: index + 1,
              repairType: x.repairType,
              repairLocation: x.repairLocation,
              repairQty: x.quantity?.toString() || "",
            }),
          ),
        );
      }
      if (casing.retreadDetail) {
        setSelectedPattern(casing.retreadDetail.patternName || "");

        setSelectedWidth(casing.retreadDetail.width?.toString() || "");
      }
    };

    loadEditData();
  }, [editMode, casing]);

  useEffect(() => {
    if (!selectedPattern || patterns.length === 0) return;

    const pattern = patterns.find((p) => p.patternName === selectedPattern);

    if (!pattern) return;

    setSelectedPatternObj(pattern);
    setBrand(pattern.brand);
    setPatternClass(pattern.tyreClassificationName);

    if (selectedWidth) {
      const variant = pattern.variants?.find(
        (v) => String(v.width) === String(selectedWidth),
      );

      if (variant) {
        setSelectedVariantId(variant.treadPatternVariantId);
      }
    }
  }, [patterns, selectedPattern]);
  // ==========================================================
  // =========================================================
  // SERVICE TYPE CHANGE
  // =========================================================

  const handleServiceTypeChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const selectedId = e.target.value;

    setServiceTypeId(selectedId);

    // RESET
    setCategory(null);

    setCategories([]);

    resetFormFields();

    const res = await masterService.getCategories(selectedId);

    setCategories(res.data.data || []);
  };

  // =========================================================
  // CATEGORY CHANGE
  // =========================================================

  // =========================
  // UPDATE CATEGORY CHANGE
  // =========================

  const handleCategoryChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const selected = categories.find(
      (c) => c.categoryId === Number(e.target.value),
    );

    setCategory(selected || null);

    // RESET FORM
    resetFormFields();

    if (!selected) return;

    // const rimResponse = await masterService.getRimSizes(selected.categoryId);

    // setRimSizes(rimResponse.data.data || []);

    await loadRimSizes(selected.categoryId);
  };

  // =========================================================
  // FILTERED MAKE
  // =========================================================

  const filteredMake = useMemo(() => {
    return make.filter((m) =>
      m.tyreMakeName.toLowerCase().includes(search.toLowerCase()),
    );
  }, [make, search]);

  // =========================================================
  // MAKE SELECT
  // =========================================================

  const handleMakeSelect = (selectedMakeObj: TyreMake) => {
    setSelectedMake(selectedMakeObj.tyreMakeName);

    setTyreMakeId(selectedMakeObj.tyreMakeId);

    setTyreClassificationId(selectedMakeObj.tyreClassificationId);

    setTyreClass(selectedMakeObj.tyreClassificationName);

    // reset pattern fields
    setSelectedPattern("");

    // setSelectedPatternObj(null);

    setSelectedWidth("");

    // setBrand("");

    // setPatternClass("");

    // setWidths([]);
  };

  // =========================================================
  // SELECTED SERVICE NAME
  // =========================================================

  const selectedService =
    serviceTypes.find((x) => x.serviceTypeId.toString() === serviceTypeId)
      ?.serviceTypeName || "";

  // =========================================================
  // ADD CASING
  // =========================================================

  // =========================
  // UPDATE handleAddCasing
  // =========================

  const handleAddCasing = () => {
    if (!serial.trim()) {
      alert("Tyre Reference Number is required.");
      return;
    }
    if (selectedService === "Retread") {
      if (!selectedTyreName.trim() || !selectedPattern.trim()) {
        alert("Please select both Tyre Size and Pattern.");
        return;
      }

      if (isValidatingMaterial) {
        alert("Please wait while the finished material is being validated.");
        return;
      }

      if (isFinishedMaterialValid !== true) {
        alert(
          materialValidationMessage ||
          "Please select a valid tyre size and pattern.",
        );
        return;
      }
    }

    if (!validateDot()) return;

    const dotNumber = `${factoryCode}-${manufacturingWeek}-${manufacturingYear}`;

    const payload = {
      id: Date.now(),

      // DISPLAY
      serviceType: selectedService,

      category: category?.categoryName || "",

      tyreSize: selectedTyreName,
      tyreSizeId: tyreSize,

      serial,

      dot: dotNumber,

      make: selectedMake || "",

      pattern: selectedPattern,

      width: selectedWidth,

      // IDS
      serviceTypeId: serviceTypeId,

      categoryId: category?.categoryId,

      tyreMakeId,

      tyreClassificationId,

      treadPatternVariantId: selectedVariantId,

      // COMMON
      rimSize: selectedRimSize,

      model,

      tyreClass,

      noOfRepairs,

      noOfRetreads,

      isRetreaded,

      previousPattern,

      override,

      retreadRef,

      otherNumber,

      vehicleReg,

      // REPAIR
      repairs,

      remainingTreadDepth,

      remarks,

      // CLAIM
      claimType,

      currentPattern,

      originalTreadDepth,

      claimRemainingTreadDepth,

      driverName,

      mileage,

      incidentLocation,

      axlePosition,

      productionDate,

      manifestation,

      suggestedAction,

      claimStatus,

      claimRemarks,

      rejectedPatternNo,

      images,
    };

    console.log("Add casing payload", payload);

    setOrderItems((prev) => [...prev, payload]);

    resetFormFields();
  };

  const handleAddRepair = () => {
    if (!repairType || !repairLocation || !repairQty) {
      alert("Please fill all repair fields");
      return;
    }

    setRepairs((prev) => [
      ...prev,
      {
        id: Date.now(),
        repairType,
        repairLocation,
        repairQty,
      },
    ]);

    setRepairType("");
    setRepairLocation("");
    setRepairQty("");
  };

  const handleDeleteRepair = (id: number) => {
    setRepairs((prev) => prev.filter((r) => r.id !== id));
  };

  // =========================
  // ADD THIS FUNCTION
  // =========================

  const resetFormFields = () => {
    setSelectedRimSize("");
    setTyreSize("");

    setSelectedMake(null);

    setTyreMakeId(0);

    setTyreClassificationId(0);

    setModel("");

    setTyreClass("");

    setSerial("");

    setDot("");

    setOtherNumber("");

    setVehicleReg("");

    setNoOfRepairs("");

    setNoOfRetreads("");

    setIsRetreaded(false);

    setPreviousPattern("");

    setRetreadRef("");

    setOverride(false);

    setSelectedPattern("");

    // setSelectedPatternObj(null);

    setSelectedWidth("");

    setBrand("");

    setPatternClass("");

    setRemainingTreadDepth("");

    setRemarks("");

    setRepairs([]);

    setRepairType("");

    setRepairLocation("");

    setRepairQty("");

    setSearch("");

    setShowDropdown(false);

    // CLAIM RESET
    setImages([]);

    setShowPreview(false);

    setSelectedImage(null);

    setPatternMismatch(false);

    setShowRejectMessage(false);

    setClaimType("");

    setCurrentPattern("");

    setOriginalTreadDepth("");

    setClaimRemainingTreadDepth("");

    setDriverName("");

    setMileage("");

    setIncidentLocation("");

    setAxlePosition("");

    setProductionDate("");

    setManifestation("");

    setSuggestedAction("");

    setClaimStatus("");

    setClaimRemarks("");

    setRejectedPatternNo("");
    setFactoryCode("");
    setManufacturingWeek("");
    setManufacturingYear("");
  };

  // =========================================================
  // BUILD API PAYLOAD
  // =========================================================

  const buildApiPayload = () => {
    return {
      customerNumber: selectedCustomer?.customerNumber,
      bookNumber: bookNumber.trim() || null,
      regionId: selectedRegionId ? Number(selectedRegionId) : null,

      zoneId: selectedZoneId ? Number(selectedZoneId) : null,

      // These are separate delivery fields.
      // Populate them from separate delivery selections
      // if your API requires different delivery locations.
      deliveryRegionId: deliveryRegionId ? Number(deliveryRegionId) : null,

      deliveryZoneId: deliveryZoneId ? Number(deliveryZoneId) : null,

      casings: orderItems.map((item) => ({
        serviceTypeId: item.serviceTypeId?.toString(),

        categoryId: item.categoryId?.toString(),

        tyreSizeId: item.tyreSizeId?.toString(),

        rimSize: item.rimSize,

        tyreMakeId: item.tyreMakeId?.toString(),

        model: item.model,

        tyreClassificationId: item.tyreClassificationId?.toString(),

        tyreReferenceNumber: item.serial,

        dotNumber: item.dot,

        otherNumber: item.otherNumber,

        vehicleRegistrationNumber: item.vehicleReg,

        //Existing repair count fix
        // existingRepairsCount: item.noOfRepairs || "0",
        existingRepairsCount:
          item.serviceType === "Repair"
            ? item.repairs?.length ?? 0
            : Number(item.noOfRepairs || 0),
        // RETREAD
        isRetreaded: !!item.isRetreaded,

        noOfRetread: item.isRetreaded ? item.noOfRetreads?.toString() : null,

        previousPattern: item.isRetreaded ? item.previousPattern : null,

        previousRetreader: item.isRetreaded ? item.retreadRef : null,

        // RETREAD DETAIL
        retreadDetail:
          item.serviceType === "Retread"
            ? {
              treadPatternVariantId: item.treadPatternVariantId?.toString(),

              isPatternOverride: !!item.override,
            }
            : null,

        // REPAIR DETAIL
        repairDetail:
          item.serviceType === "Repair"
            ? {
              percentageRemainingTreadDepth: item.remainingTreadDepth || "0",

              remarks: item.remarks || "",

              operations:
                item.repairs?.map((r: any) => ({
                  repairType: r.repairType,

                  repairLocation: r.repairLocation,

                  quantity: r.repairQty,
                })) || [],
            }
            : null,
      })),
    };
  };
  // =========================================================
  // SAVE ORDER
  // =========================================================

  const [saveOrderLoading, setSaveOrderLoading] = useState(false);

  const handleSaveOrder = async () => {
    try {
      if (orderItems.length === 0) {
        alert("Please add casing first.");
        return;
      }
      // Validate Region and Zone
      // Region and Zone are mandatory only when creating a new origin order.
      if (!addToExistingOrder) {
        if (!selectedRegionId) {
          alert("Please select a Region.");
          return;
        }

        if (!selectedZoneId) {
          alert("Please select a Zone.");
          return;
        }
      }
      // if (addToExistingOrder && !orderNumber.trim()) {
      //   alert("Existing order number is missing.");
      //   return;
      // }

      setSaveOrderLoading(true);

      // ADD CASINGS TO AN EXISTING ORDER:
      // Prepare the payload only. The backend API is not ready yet.

      if (addToExistingOrder) {
        const existingOrderNumber = existingOrder?.orderNumber;

        if (!existingOrderNumber) {
          alert("Existing order number is missing.");
          return;
        }

        for (const item of orderItems) {
          const payload = {
            serviceTypeId: String(item.serviceTypeId),
            categoryId: String(item.categoryId),
            tyreSizeId: String(item.tyreSizeId),
            rimSize: String(item.rimSize ?? ""),
            tyreMakeId: String(item.tyreMakeId),
            model: item.model || "",
            tyreClassificationId: String(item.tyreClassificationId),
            tyreReferenceNumber: item.serial || "",
            dotNumber: item.dot || "",
            otherNumber: item.otherNumber || "",
            vehicleRegistrationNumber: item.vehicleReg || null,
            existingRepairsCount: String(item.noOfRepairs || "0"),

            isRetreaded: Boolean(item.isRetreaded),
            noOfRetread: item.isRetreaded
              ? String(item.noOfRetreads || "0")
              : "0",
            previousPattern: item.isRetreaded
              ? item.previousPattern || null
              : null,
            previousRetreader: item.isRetreaded ? item.retreadRef || "" : "",

            retreadDetail:
              item.serviceType === "Retread"
                ? {
                  treadPatternVariantId: String(item.treadPatternVariantId),
                  isPatternOverride: Boolean(item.override),
                }
                : null,

            repairDetail:
              item.serviceType === "Repair"
                ? {
                  percentageRemainingTreadDepth: String(
                    item.remainingTreadDepth || "0",
                  ),
                  remarks: item.remarks || "",
                  operations: (item.repairs || []).map((repair: any) => ({
                    repairType: repair.repairType,
                    repairLocation: repair.repairLocation,
                    quantity: String(repair.repairQty || "0"),
                  })),
                }
                : null,
          };

          await masterService.addCasingToOrder(existingOrderNumber, payload);
        }

        alert("Casing added successfully.");

        setOrderItems([]);
        resetFormFields();

        await onSuccess?.();
        onClose?.();

        return;
      }

      // NORMAL CREATE CUSTOMER ORDER FLOW — keep unchanged.
      const payload = buildApiPayload();

      console.log("CREATE ORDER API", payload);

      await masterService.postSaveOrder(payload);

      alert("Order created successfully.");

      setOrderItems([]);
      resetFormFields();
    } catch (error: unknown) {
      console.error("SAVE ORDER ERROR:", error);

      alert(
        getApiErrorMessage(error) ||
        "Unable to save the order. Please check the required fields.",
      );
    } finally {
      setSaveOrderLoading(false);
    }
  };

  //===================SAVE EDIT FORM =======================================
  const handleUpdateCasing = async () => {
    try {
      setSaveEditLoading?.(true);
      const payload = {
        serviceTypeId: serviceTypeId,
        categoryId: category?.categoryId,

        tyreSizeId: tyreSize,

        rimSize: selectedRimSize,

        tyreMakeId: tyreMakeId,

        model,

        tyreClassificationId,

        tyreReferenceNumber: serial,

        dotNumber: `${factoryCode.trim()}-${manufacturingWeek.trim()}-${manufacturingYear.trim()}`,

        otherNumber: otherNumber,

        vehicleRegistrationNumber: vehicleReg,

        existingRepairsCount: noOfRepairs,

        isRetreaded,

        noOfRetread: isRetreaded ? noOfRetreads : null,

        previousPattern: isRetreaded ? previousPattern : null,

        previousRetreader: isRetreaded ? retreadRef : null,

        retreadDetail:
          selectedService === "Retread"
            ? {
              treadPatternVariantId: selectedVariantId,
              isPatternOverride: override,
            }
            : null,

        repairDetail:
          selectedService === "Repair"
            ? {
              percentageRemainingTreadDepth: remainingTreadDepth,

              remarks,

              operations: repairs.map((r) => ({
                repairType: r.repairType,
                repairLocation: r.repairLocation,
                quantity: Number(r.repairQty),
              })),
            }
            : null,
      };
      console.log(
        "UPDATED DOT NUMBER:",
        `${factoryCode.trim()}-${manufacturingWeek.trim()}-${manufacturingYear.trim()}`,
      );

      console.log("UPDATE CASING PAYLOAD:", payload);

      console.log("UPDATE PAYLOAD ON EDITING ", payload);
      await masterService.updateOrderCasing(
        casing.orderNumber,
        casing.orderCasingId,
        payload,
      );

      alert("Casing updated successfully");

      onSuccess?.();
    } catch (error: unknown) {
      console.error("UPDATE CASING ERROR", error);

      const message =
        getApiErrorMessage(error) ||
        "Failed to update the casing. Please try again.";

      alert(message);
    } finally {
      setSaveEditLoading?.(false);
    }
  };

  //===================DELETE CASING =======================================
  const handleDeleteCasing = async () => {
    if (!casing?.orderNumber || !casing?.orderCasingId) {
      alert("Unable to delete casing. Casing information is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete casing "${casing.tyreReferenceNumber || casing.orderCasingId}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setSaveEditLoading?.(true);

      await masterService.deleteCasing(
        casing.orderNumber,
        casing.orderCasingId,
      );

      alert("Casing deleted successfully.");

      // Refresh Customer Approval list
      onSuccess?.();

      // Close Edit Casing modal
      onClose?.();
    } catch (error: unknown) {
      console.error("DELETE CASING ERROR:", error);

      const message =
        getApiErrorMessage(error) ||
        "Failed to delete the casing. Please try again.";

      alert(message);
    } finally {
      setSaveEditLoading?.(false);
    }
  };
  //========================================================================
  return (
    <>
      {/* {loading ? (
        <div
          className="d-flex justify-content-center align-items-center"
          style={{
            minHeight: "100vh",
          }}
        >
          <RingLoader color="#b30815" size={80} loading={loading} />
        </div>
      ) : ( */}
      <div className="container-fluid modern-form p-3">
        {/* Rest of your page */}

        {/* TOP SECTION */}
        {!hideLayout && (
          <div className="row g-4">
            {!addToExistingOrder && (
              <div className="col-lg-6">
                <CustomerSelection
                  customers={customers}
                  selectedCustomer={selectedCustomer}
                  setSelectedCustomer={setSelectedCustomer}
                  orderItemsLength={orderItems.length}
                  disabled={addToExistingOrder}
                  selectedRegionId={selectedRegionId}
                  setSelectedRegionId={setSelectedRegionId}
                  selectedZoneId={selectedZoneId}
                  setSelectedZoneId={setSelectedZoneId}
                  setDeliveryRegionId={setDeliveryRegionId}
                  setDeliveryZoneId={setDeliveryZoneId}
                  loading={loading}
                  customersError={customersError}
                />
              </div>
            )}

            <div className={addToExistingOrder ? "col-12" : "col-lg-6"}>
              <OrderDetails
                serviceTypes={serviceTypes}
                selectedServiceType={serviceTypeId}
                handleServiceTypeChange={handleServiceTypeChange}
                categories={categories}
                category={category?.categoryId || 0}
                handleCategoryChange={handleCategoryChange}
                // orderNumber={orderNumber}
                // setOrderNumber={setOrderNumber}
                bookNumber={bookNumber}
                setBookNumber={setBookNumber}
                isServiceLocked={addToExistingOrder || orderItems.length > 0}
                isOrderLocked={addToExistingOrder}
                // selectedRegionId={selectedRegionId}
                // setSelectedRegionId={setSelectedRegionId}
                // selectedZoneId={selectedZoneId}
                // setSelectedZoneId={setSelectedZoneId}

                // Delivery Region & Zone
                deliveryRegionId={deliveryRegionId}
                setDeliveryRegionId={setDeliveryRegionId}
                deliveryZoneId={deliveryZoneId}
                setDeliveryZoneId={setDeliveryZoneId}
                showDeliveryRegionZone={!addToExistingOrder}
              />
            </div>
          </div>
        )}

        {/* RETREAD */}
        {selectedService === "Retread" && category && (
          <div className="card modern-card mt-2">
            <div className="card-header modern-header">
              {category?.categoryName} Retread
            </div>

            <div className="card-body">
              <RetreadForm
                handleMakeSelect={handleMakeSelect}
                selectedRimSize={selectedRimSize}
                setSelectedRimSize={setSelectedRimSize}
                tyreSize={tyreSize}
                setTyreSize={setTyreSize}
                tyreSizes={tyreSizes}
                rimSizes={rimSizes}
                selectedTyreName={selectedTyreName}
                setSelectedTyreName={setSelectedTyreName}
                selectedMake={selectedMake}
                setSelectedMake={setSelectedMake}
                make={make}
                filteredMake={filteredMake}
                search={search}
                setSearch={setSearch}
                showDropdown={showDropdown}
                setShowDropdown={setShowDropdown}
                setTyreClass={setTyreClass}
                setTyreMakeId={setTyreMakeId}
                tyreClassificationId={tyreClassificationId}
                setTyreClassificationId={setTyreClassificationId}
                model={model}
                setModel={setModel}
                tyreClass={tyreClass}
                serial={serial}
                setSerial={setSerial}
                dot={dot}
                setDot={setDot}
                otherNumber={otherNumber}
                setOtherNumber={setOtherNumber}
                vehicleReg={vehicleReg}
                setVehicleReg={setVehicleReg}
                noOfRepairs={noOfRepairs}
                setNoOfRepairs={setNoOfRepairs}
                isRetreaded={isRetreaded}
                // handleIsRetreadedChange={setIsRetreaded}
                noOfRetreads={noOfRetreads}
                setNoOfRetreads={setNoOfRetreads}
                previousPattern={previousPattern}
                setPreviousPattern={setPreviousPattern}
                retreadRef={retreadRef}
                setRetreadRef={setRetreadRef}
                // showTyreHistory={false}
                // setShowTyreHistory={() => {}}
                // tyreHistoryList={[]}
                override={override}
                setOverride={setOverride}
                // handleOverrideChange={setOverride}
                selectedPattern={selectedPattern}
                handlePatternChange={handlePatternChange}
                patterns={patterns}
                selectedWidth={selectedWidth}
                setSelectedWidth={setSelectedWidth}
                widths={widths}
                selectedPatternObj={selectedPatternObj}
                setSelectedVariantId={setSelectedVariantId}
                brand={brand}
                patternClass={patternClass}
                category={category}
                handleAddCasing={handleAddCasing}
                showTyreHistory={showTyreHistory}
                setShowTyreHistory={setShowTyreHistory}
                tyreHistoryList={tyreHistoryList}
                handleIsRetreadedChange={setIsRetreaded}
                handleOverrideChange={setOverride}
                factoryCode={factoryCode}
                setFactoryCode={setFactoryCode}
                manufacturingWeek={manufacturingWeek}
                setManufacturingWeek={setManufacturingWeek}
                manufacturingYear={manufacturingYear}
                setManufacturingYear={setManufacturingYear}
                isEditMode={editMode}
                onSave={handleUpdateCasing}
                onClose={onClose}
                onDelete={handleDeleteCasing}
                isValidatingMaterial={isValidatingMaterial}
                isFinishedMaterialValid={isFinishedMaterialValid}
                materialValidationMessage={materialValidationMessage}
                isCheckingRawMaterial={isCheckingRawMaterial}
                rawMaterialAvailability={rawMaterialAvailability}
                rawMaterialAvailabilityError={rawMaterialAvailabilityError}
              />
            </div>
          </div>
        )}

        {/* REPAIR */}
        {selectedService === "Repair" && category && (
          <div className="card modern-card mt-2">
            <div className="card-header modern-header">
              {category?.categoryName} Repair
            </div>

            <div className="card-body">
              <RepairForm
                selectedRimSize={selectedRimSize}
                setSelectedRimSize={setSelectedRimSize}
                tyreSize={tyreSize}
                setTyreSize={setTyreSize}
                tyreSizes={tyreSizes}
                rimSizes={rimSizes}
                selectedTyreName={selectedTyreName}
                setSelectedTyreName={setSelectedTyreName}
                selectedMake={selectedMake}
                setSelectedMake={setSelectedMake}
                filteredMake={filteredMake}
                search={search}
                setSearch={setSearch}
                showDropdown={showDropdown}
                setShowDropdown={setShowDropdown}
                setTyreClass={setTyreClass}
                setTyreMakeId={setTyreMakeId}
                tyreClassificationId={tyreClassificationId}
                setTyreClassificationId={setTyreClassificationId}
                model={model}
                setModel={setModel}
                tyreClass={tyreClass}
                serial={serial}
                setSerial={setSerial}
                dot={dot}
                setDot={setDot}
                otherNumber={otherNumber}
                setOtherNumber={setOtherNumber}
                vehicleReg={vehicleReg}
                setVehicleReg={setVehicleReg}
                noOfRepairs={noOfRepairs}
                setNoOfRepairs={setNoOfRepairs}
                isRetreaded={isRetreaded}
                // handleIsRetreadedChange={setIsRetreaded}
                noOfRetreads={noOfRetreads}
                setNoOfRetreads={setNoOfRetreads}
                previousPattern={previousPattern}
                setPreviousPattern={setPreviousPattern}
                retreadRef={retreadRef}
                setRetreadRef={setRetreadRef}
                // showTyreHistory={false}
                // setShowTyreHistory={() => {}}
                // tyreHistoryList={[]}
                repairType={repairType}
                setRepairType={setRepairType}
                repairLocation={repairLocation}
                setRepairLocation={setRepairLocation}
                repairQty={repairQty}
                setRepairQty={setRepairQty}
                repairs={repairs}
                handleAddRepair={handleAddRepair}
                handleDeleteRepair={handleDeleteRepair}
                remainingTreadDepth={remainingTreadDepth}
                setRemainingTreadDepth={setRemainingTreadDepth}
                remarks={remarks}
                setRemarks={setRemarks}
                category={category}
                handleAddCasing={handleAddCasing}
                showTyreHistory={showTyreHistory}
                setShowTyreHistory={setShowTyreHistory}
                tyreHistoryList={tyreHistoryList}
                handleIsRetreadedChange={setIsRetreaded}
                factoryCode={factoryCode}
                setFactoryCode={setFactoryCode}
                manufacturingWeek={manufacturingWeek}
                setManufacturingWeek={setManufacturingWeek}
                manufacturingYear={manufacturingYear}
                setManufacturingYear={setManufacturingYear}
                isEditMode={editMode}
                onSave={handleUpdateCasing}
                onClose={onClose}
                onDelete={handleDeleteCasing}
                damageTypes={damageTypes}
                repairLocations={repairLocations}
              />
            </div>
          </div>
        )}

        {/* CLAIM */}
        {selectedService === "Claims" && category && (
          // =========================
          // UPDATE CLAIM FORM CALL
          // =========================

          <div className="card modern-card mt-2">
            <div className="card-header modern-header">
              {category?.categoryName} Claims
            </div>

            <div className="card-body">
              <ClaimForm
                selectedRimSize={selectedRimSize}
                setSelectedRimSize={setSelectedRimSize}
                tyreSize={tyreSize}
                setTyreSize={setTyreSize}
                tyreSizes={tyreSizes}
                rimSizes={rimSizes}
                selectedTyreName={selectedTyreName}
                setSelectedTyreName={setSelectedTyreName}
                selectedMake={selectedMake}
                setSelectedMake={setSelectedMake}
                filteredMake={filteredMake}
                search={search}
                setSearch={setSearch}
                showDropdown={showDropdown}
                setShowDropdown={setShowDropdown}
                setTyreClass={setTyreClass}
                setTyreMakeId={setTyreMakeId}
                tyreClassificationId={tyreClassificationId}
                setTyreClassificationId={setTyreClassificationId}
                model={model}
                setModel={setModel}
                tyreClass={tyreClass}
                serial={serial}
                setSerial={setSerial}
                dot={dot}
                setDot={setDot}
                otherNumber={otherNumber}
                setOtherNumber={setOtherNumber}
                vehicleReg={vehicleReg}
                setVehicleReg={setVehicleReg}
                // TYRE HISTORY
                showTyreHistory={showTyreHistory}
                setShowTyreHistory={setShowTyreHistory}
                tyreHistoryList={tyreHistoryList}
                // IMAGE
                images={images}
                setImages={setImages}
                showPreview={showPreview}
                setShowPreview={setShowPreview}
                selectedImage={selectedImage}
                setSelectedImage={setSelectedImage}
                // PATTERN
                patternMismatch={patternMismatch}
                setPatternMismatch={setPatternMismatch}
                showRejectMessage={showRejectMessage}
                setShowRejectMessage={setShowRejectMessage}
                category={category}
                factoryCode={factoryCode}
                setFactoryCode={setFactoryCode}
                manufacturingWeek={manufacturingWeek}
                setManufacturingWeek={setManufacturingWeek}
                manufacturingYear={manufacturingYear}
                setManufacturingYear={setManufacturingYear}
                handleAddCasing={handleAddCasing}
                isEditMode={editMode}
                onSave={handleUpdateCasing}
                onClose={onClose}
                onDelete={handleDeleteCasing}
              />
            </div>
          </div>
        )}

        {/* ORDER TABLE */}
        {!hideLayout && (
          <div className="mt-2">
            <OrderTable
              orderItems={orderItems}
              setOrderItems={setOrderItems}
              handleSaveOrder={handleSaveOrder}
            />
          </div>
        )}
        {/* <!-- Footer Buttons --> */}
        {!hideLayout && (
          <div className="footer-actions">
            <button className="btn btn-secondary">Reset</button>

            <button
              className="btn btn-primary btn-sm"
              onClick={handleSaveOrder}
              disabled={saveOrderLoading}
            >
              {saveOrderLoading ? "Saving..." : "Save Customer Order"}
            </button>
          </div>
        )}

        {saveOrderLoading && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
            style={{
              background: "rgba(0,0,0,0.45)",
              zIndex: 99999,
            }}
          >
            <RingLoader color="#b30815" size={80} />
          </div>
        )}
      </div>
      {/* )} */}
    </>
  );
};

export default CollectionPage;
