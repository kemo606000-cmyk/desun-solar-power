import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { readModbusTcp } from "./modbusTcp.ts";
import type { InverterBrand, InverterTelemetry, ModbusProfile } from "./types.ts";

/** Each manufacturer can later have its own cloud or serial adapter. */
export async function loadInverterProfile(): Promise<ModbusProfile> {
  const path = process.env.MODBUS_PROFILE_FILE;
  if (!path) throw new Error("MODBUS_PROFILE_FILE not configured");
  const json = await readFile(resolve(path), "utf8");
  const profile = JSON.parse(json) as ModbusProfile;
  const expectedBrand = process.env.MONITOR_BRAND as InverterBrand | undefined;
  if (expectedBrand && profile.brand !== expectedBrand) {
    throw new Error("The configured brand does not match the register profile");
  }
  // A brand/model-specific, VERIFIED register map is mandatory.
  return profile;
}

export async function readConfiguredInverter(): Promise<InverterTelemetry> {
  return readModbusTcp(await loadInverterProfile());
}
