/**
 * Tests that debug logging of outbound messages never includes a credential
 */

import { EventEmitter } from 'events';
import { EviqoWebsocketConnection } from '../src/client';
import { logger, LogLevel } from '../src/utils/logger';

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

describe('debug logging of outbound messages', () => {
  let debugSpy: jest.SpyInstance;

  beforeEach(() => {
    logger.setLevel(LogLevel.DEBUG);
    debugSpy = jest.spyOn(console, 'debug').mockImplementation(() => undefined);
  });

  afterEach(() => {
    debugSpy.mockRestore();
    logger.setLevel(LogLevel.INFO);
  });

  const logged = (): string => debugSpy.mock.calls.map((c) => String(c[0])).join('\n');

  it('logs the payload of an ordinary message', async () => {
    const { client, ws } = makeClient();
    await client.sendMessage('hello', 0, 0x49, 1, undefined, 'TEST');
    expect(ws.sent).toHaveLength(1);
    expect(logged()).toContain(Buffer.from('hello').toString('hex'));
  });

  it('never logs the payload of a redacted message, but still sends it', async () => {
    const { client, ws } = makeClient();
    const secret = { email: 'x@example.invalid', hash: 'SECRET-HASH-VALUE' };
    await client.sendMessage(secret, 0, 2, 0, 3, 'LOGIN', true);

    expect(ws.sent).toHaveLength(1);
    expect(ws.sent[0].toString('utf8')).toContain('SECRET-HASH-VALUE');

    const out = logged();
    expect(out).toContain('[redacted]');
    expect(out).not.toContain(Buffer.from('SECRET-HASH-VALUE').toString('hex'));
    expect(out).not.toContain('SECRET-HASH-VALUE');
  });
});
