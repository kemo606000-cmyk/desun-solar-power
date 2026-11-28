import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readModbusTcp } from './adapters/modbusTcp.ts';
import type { ModbusProfile } from './adapters/types.ts';

async function main() {
  const profile = JSON.parse(await readFile(resolve('config/simulator-profile.json'), 'utf8')) as ModbusProfile;
  // This test must never connect to a physical device.
  if (profile.host !== '127.0.0.1' || profile.port !== 15020 || profile.unitId !== 1 || !profile.model.startsWith('DESUN VIRTUAL TEST DEVICE')) throw new Error('Unexpected simulator profile');
  const telemetry = await readModbusTcp(profile);
  const r = telemetry.readings;
  if (Object.values(r).some(v => v === null || !Number.isFinite(v))) throw new Error('Missing or invalid simulator measurement');
  if (Math.abs(r.pvPower! + r.gridPower! - r.loadPower! - r.batteryPower!) > 0.011) throw new Error('Energy flow balance failed');
  console.log('DESUN MODBUS TEST: PASSED');
  console.log('Source: SIMULATOR ONLY - no real hardware, no database writes');
  console.table(r);
  console.log('Received at:', telemetry.receivedAt);
}
main().catch(error => { console.error('DESUN MODBUS TEST: FAILED', error.message); process.exitCode = 1; });
