export type InverterBrand = "growatt" | "hopewind" | "shinegiant";
export type MetricName =
  | "pvPower"
  | "gridPower"
  | "loadPower"
  | "battery"
  | "batteryPower"
  | "todayEnergy"
  | "totalEnergy"
  | "temperature";

/** A 0-based Modbus PDU address; NOT a human-readable 3xxxx/4xxxx reference. */
export type RegisterDefinition = {
  area: "input" | "holding";
  address: number;
  encoding: "uint16" | "int16" | "uint32" | "int32" | "float32";
  wordOrder?: "high-low" | "low-high";
  /** Conversion factor into Desun's output units (kW, kWh, %, °C). */
  scale?: number;
};

export type ModbusProfile = {
  brand: InverterBrand;
  model: string;
  reference?: string;
  transport: "modbus-tcp";
  host: string;
  port: number;
  unitId: number;
  registers: Partial<Record<MetricName, RegisterDefinition | null>>;
};

export type InverterMeasurements = Record<MetricName, number | null>;
export type InverterTelemetry = {
  brand: InverterBrand;
  model: string;
  readings: InverterMeasurements;
  receivedAt: string;
};

export const METRICS: readonly MetricName[] = [
  "pvPower", "gridPower", "loadPower", "battery", "batteryPower",
  "todayEnergy", "totalEnergy", "temperature",
] as const;
