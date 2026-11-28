import ModbusRTU from "modbus-serial";
import type {
  InverterMeasurements, InverterTelemetry, ModbusProfile, RegisterDefinition,
} from "./types.ts";
import { METRICS } from "./types.ts";

function registerLength(encoding: RegisterDefinition["encoding"]): number {
  return encoding.endsWith("32") ? 2 : 1;
}

function decodeRegister(words: number[], field: RegisterDefinition): number {
  const length = registerLength(field.encoding);
  if (words.length < length) throw new Error("Modbus returned insufficient registers");
  const first = words[0] & 0xffff;
  if (length === 1) {
    const result = field.encoding === "int16" && first >= 0x8000 ? first - 0x10000 : first;
    return result * (field.scale ?? 1);
  }
  const second = words[1] & 0xffff;
  const high = field.wordOrder === "low-high" ? second : first;
  const low = field.wordOrder === "low-high" ? first : second;
  const buf = Buffer.allocUnsafe(4);
  buf.writeUInt16BE(high, 0);
  buf.writeUInt16BE(low, 2);
  const decoded = field.encoding === "float32"
    ? buf.readFloatBE(0)
    : field.encoding === "int32"
      ? buf.readInt32BE(0)
      : buf.readUInt32BE(0);
  return decoded * (field.scale ?? 1);
}

function validateProfile(profile: ModbusProfile): void {
  if (!profile || !["growatt", "hopewind", "shinegiant"].includes(profile.brand)) {
    throw new Error("Missing or invalid inverter brand");
  }
  if (profile.transport !== "modbus-tcp") throw new Error("Only Modbus TCP is supported by this starter");
  if (!profile.model || profile.model === "REPLACE_WITH_EXACT_MODEL") {
    throw new Error("Specify the exact inverter model in the profile");
  }
  if (typeof profile.host !== "string" || !profile.host.trim()) throw new Error("Missing Modbus host");
  if (!Number.isInteger(profile.port) || profile.port < 1 || profile.port > 65535) {
    throw new Error("Invalid Modbus port");
  }
  if (!Number.isInteger(profile.unitId) || profile.unitId < 0 || profile.unitId > 247) {
    throw new Error("Invalid Modbus unit ID");
  }
  const pv = profile.registers?.pvPower;
  if (!pv || !Number.isInteger(pv.address)) {
    throw new Error("A verified PV power register is required to enable Real Mode");
  }
  for (const metric of METRICS) {
    const definition = profile.registers?.[metric];
    if (!definition) continue;
    if (!["input", "holding"].includes(definition.area)) throw new Error(`Invalid area for ${metric}`);
    if (!["uint16", "int16", "uint32", "int32", "float32"].includes(definition.encoding)) {
      throw new Error(`Invalid encoding for ${metric}`);
    }
    if (!Number.isInteger(definition.address) || definition.address < 0 || definition.address + registerLength(definition.encoding) > 65536) {
      throw new Error(`Invalid 0-based Modbus register address for ${metric}`);
    }
    if (definition.scale !== undefined && !Number.isFinite(definition.scale)) {
      throw new Error(`Invalid scaling factor for ${metric}`);
    }
  }
}

/** Read-only Modbus TCP poll: function codes 03/04 only, no inverter writes. */
export async function readModbusTcp(profile: ModbusProfile): Promise<InverterTelemetry> {
  validateProfile(profile);
  const client = new ModbusRTU();
  client.setTimeout(3000);
  const readings = Object.fromEntries(METRICS.map((metric) => [metric, null])) as InverterMeasurements;

  try {
    await client.connectTCP(profile.host, { port: profile.port });
    client.setID(profile.unitId);

    // Sequential reads: do not issue simultaneous requests on one Modbus connection.
    for (const metric of METRICS) {
      const definition = profile.registers?.[metric];
      if (!definition) continue;
      try {
        const length = registerLength(definition.encoding);
        const reply = definition.area === "input"
          ? await client.readInputRegisters(definition.address, length)
          : await client.readHoldingRegisters(definition.address, length);
        const value = decodeRegister(reply.data, definition);
        readings[metric] = Number.isFinite(value) ? value : null;
      } catch (error) {
        if (metric === "pvPower") throw error; // Cannot claim Online without the primary measurement.
        console.warn(`[DESUN Monitoring] Could not read ${metric}:`, error);
      }
    }
    if (readings.pvPower === null) throw new Error("PV power could not be read");
    if (readings.battery !== null && (readings.battery < 0 || readings.battery > 100)) {
      readings.battery = null; // Never display an impossible battery SoC.
    }
    return {
      brand: profile.brand,
      model: profile.model,
      readings,
      receivedAt: new Date().toISOString(), // Poll receipt time, not a clock from the inverter.
    };
  } finally {
    client.close();
  }
}
