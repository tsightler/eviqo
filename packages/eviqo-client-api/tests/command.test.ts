/**
 * Tests for command-field checks in EviqoWebsocketConnection.sendCommand()
 */

import { EventEmitter } from 'events';
import { EviqoWebsocketConnection } from '../src/client';

/** Minimal stand-in for the `ws` WebSocket used by the client. */
class FakeSocket extends EventEmitter {
  sent: Buffer[] = [];
  readyState = 1; // OPEN
  send(data: Buffer): void {
    this.sent.push(data);
  }
}

function makeClient(): { client: EviqoWebsocketConnection; ws: FakeSocket } {
  const client = new EviqoWebsocketConnection('wss://example.invalid', null, 'a', 'b');
  const ws = new FakeSocket();
  (client as unknown as { ws: FakeSocket }).ws = ws;
  return { client, ws };
}

describe('sendCommand field checks', () => {
  it('sends a normal command', async () => {
    const { client, ws } = makeClient();
    await client.sendCommand('25175', '3', '32');
    expect(ws.sent).toHaveLength(1);
  });

  it.each([
    ['value', '25175', '3', '32\0' + '15\0' + '1'],
    ['pin', '25175', '3\0' + '15', '1'],
    ['deviceId', '25175\0' + 'vw', '3', '32'],
  ])('refuses a NUL inside the %s field and sends nothing', async (_field, id, pin, value) => {
    const { client, ws } = makeClient();
    await expect(client.sendCommand(id, pin, value)).rejects.toThrow(/NUL/);
    expect(ws.sent).toHaveLength(0);
  });
});
