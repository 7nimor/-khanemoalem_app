export type House = {
  id: number;
  province: string;
  name: string;
  address: string;
  phone: string;
};

export type HousesPayload = {
  updatedAt: string;
  count: number;
  provinces: string[];
  houses: House[];
};
