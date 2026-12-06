import net from 'node:net';

// Dedicated local test device. These addresses are synthetic, NOT a vendor map.
const HOST = '127.0.0.1';
const PORT = 15020;
const UNIT = 1;
const started = Date.now();

function snapshot(): number[] {
  const seconds = (Date.now() - started) / 1000;
  const pv = Math.round(330 + 80 * Math.sin(seconds / 25));
  const load = 180;
  const batteryPower = 60; // + charging
  const grid = load + batteryPower - pv; // + import, - export
  return [pv, grid & 0xffff, load, 75, batteryPower, 2400 + Math.floor(seconds / 15), 12500, 320];
}

const server = net.createServer(socket => {
  let pending = Buffer.alloc(0);
  // Freeze one coherent snapshot for all reads on this connection.
  const regs = snapshot();
  socket.setTimeout(15000, () => socket.destroy());
  socket.on('error', () => socket.destroy());
  socket.on('data', chunk => {
    pending = Buffer.concat([pending, Buffer.from(chunk)]);
    while (pending.length >= 7) {
      const length = pending.readUInt16BE(4);
      if (pending.readUInt16BE(2) !== 0 || length < 2 || length > 254) { socket.destroy(); return; }
      const frameSize = 6 + length;
      if (pending.length < frameSize) return;
      const request = pending.subarray(0, frameSize);
      pending = pending.subarray(frameSize);
      const unit = request[6], fc = request[7];
      let pdu: Buffer;
      if (unit !== UNIT) pdu = Buffer.from([fc | 0x80, 0x0b]);
      else if (fc !== 3 && fc !== 4) pdu = Buffer.from([fc | 0x80, 1]);
      else if (length !== 6) pdu = Buffer.from([fc | 0x80, 3]);
      else {
        const address = request.readUInt16BE(8), count = request.readUInt16BE(10);
        if (count < 1 || count > 125) pdu = Buffer.from([fc | 0x80, 3]);
        else if (address + count > regs.length) pdu = Buffer.from([fc | 0x80, 2]);
        else {
          pdu = Buffer.alloc(2 + count * 2);
          pdu[0] = fc; pdu[1] = count * 2;
          for (let i = 0; i < count; i++) pdu.writeUInt16BE(regs[address + i], 2 + i * 2);
        }
      }
      const header = Buffer.alloc(7);
      request.copy(header, 0, 0, 2);
      header.writeUInt16BE(1 + pdu.length, 4);
      header[6] = unit;
      socket.write(Buffer.concat([header, pdu]));
    }
  });
});
server.on('error', error => { console.error('[SIMULATOR]', error.message); process.exitCode = 1; });
server.listen(PORT, HOST, () => console.log(`DESUN MODBUS SIMULATOR listening on ${HOST}:${PORT} (unit ${UNIT})\nSynthetic registers only. No database writes. Keep this terminal open.`));
