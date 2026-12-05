// Minimal obs-websocket 5.x client. Needs Node 22+ (built-in WebSocket).
import { createHash } from 'node:crypto';

const sha = (s) => createHash('sha256').update(s).digest('base64');

export function connect({ port = Number(process.env.OBS_PORT || 4455), password = process.env.OBS_PASSWORD || '' } = {}) {
  return new Promise((resolveConn, rejectConn) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`);
    const pending = new Map();
    let seq = 0;
    ws.addEventListener('error', () => rejectConn(new Error(`Cannot reach obs-websocket on port ${port}`)));
    ws.addEventListener('close', (e) => { if (e.code >= 4000) rejectConn(new Error(`obs-websocket closed: ${e.code} ${e.reason}`)); });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.op === 0) {
        const d = { rpcVersion: 1, eventSubscriptions: 0 };
        const a = msg.d.authentication;
        if (a) d.authentication = sha(sha(password + a.salt) + a.challenge);
        ws.send(JSON.stringify({ op: 1, d }));
      } else if (msg.op === 2) {
        resolveConn({
          call(requestType, requestData = {}) {
            return new Promise((res, rej) => {
              const requestId = String(++seq);
              pending.set(requestId, { res, rej, requestType });
              ws.send(JSON.stringify({ op: 6, d: { requestType, requestId, requestData } }));
            });
          },
          close: () => ws.close(),
        });
      } else if (msg.op === 7) {
        const p = pending.get(msg.d.requestId);
        pending.delete(msg.d.requestId);
        if (msg.d.requestStatus.result) p.res(msg.d.responseData || {});
        else p.rej(new Error(`${p.requestType}: ${msg.d.requestStatus.code} ${msg.d.requestStatus.comment || ''}`));
      }
    });
  });
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
