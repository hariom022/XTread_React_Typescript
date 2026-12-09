import api from "../../../shared/services/api";

const masterService = {
  getServiceTypes: () => api.get("/service-types"),

  getCategories: (serviceTypeId: string) =>
    api.get(`/categories?serviceTypeId=${serviceTypeId}`),

  getRimSizes: (categoryId: number) =>
    api.get(`/tyre-sizes/rim-sizes?categoryId=${categoryId}`),

  getTyreSizes: (categoryId: number, rimSize: string) =>
    api.get(`/tyre-sizes?categoryId=${categoryId}&rimSize=${rimSize}`),

  getCasingSizes: (categoryId: number, rimSize: string) =>
    api.get(
      `/tyre-sizes/casing-sizes?categoryId=${categoryId}&rimSize=${rimSize}`,
    ),

  getTyreMakes: () => api.get("/tyre-makes"),

  getPattern: (
    categoryId: number,
    tyreClassificationId: number,
    isRetreaded: boolean,
    override: boolean,
  ) =>
    api.get(
      `/tread-patterns?categoryId=${categoryId}&tyreClassificationId=${tyreClassificationId}&isRetread=${isRetreaded}&override=${override}`,
    ),

  postSaveOrder: (data: unknown) => api.post("/orders", data),

  getDamageTypes: () => api.get("/damage-types"),

  getRepairLocations: () => api.get("/repair-locations"),

  // addCasingToOrder: ( data: unknown) =>
  //   api.post(`/orders/casings`, data),
  // updateOrderCasing: (
  //   orderNumber: string,
  //   orderCasingId: number,
  //   data: unknown,
  // ) => api.put(`/orders/${orderNumber}/casings/${orderCasingId}`, data),

  updateOrderCasing: (
    orderNumber: string,
    orderCasingId: number,
    data: unknown,
  ) =>
    api.put(
      `/orders/${encodeURIComponent(orderNumber)}/casings/${orderCasingId}`,
      data,
    ),


  addCasingToOrder: (orderNumber: string, data: unknown) =>
    api.post(`/orders/${encodeURIComponent(orderNumber)}/casings`, data),

  deleteCasing: (orderNumber: string, orderCasingId: number) =>
    api.delete(`/orders/${orderNumber}/casings/${orderCasingId}`),

  validateFinishedMaterial: (tyreSize: string, pattern: string) =>
    api.get(
      `/materials/validate-finished-material?${new URLSearchParams({
        tyreSize,
        pattern,
      }).toString()}`,
    ),


  // Check raw material inventory availability for selected pattern and width
  getRawMaterialAvailability: (
    treadPatternId: number,
    width: number,
  ) =>
    api.get("/materials/inventory/availability", {
      params: {
        treadPatternId,
        width,
      },
    }),

};

export default masterService;
