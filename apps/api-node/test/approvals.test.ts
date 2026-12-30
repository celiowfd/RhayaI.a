import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer, type AppServerOptions } from '../src/server.js';
import type { OrchestrateInput, SharkiaClientResult } from '../src/sharkia-client.js';

const IDENTITIES = {
  owner: { subject: 'alice', capabilities: ['assist:mock', 'tasks:read', 'tasks:approve', 'tasks:cancel'] },
  other: { subject: 'bob', capabilities: ['tasks:approve'] },
  reader: { subject: 'alice', capabilities: ['tasks:read'] }
};

function fakeSharkia(calls: OrchestrateInput[]) {
  return async (input: OrchestrateInput): Promise<SharkiaClientResult> => {
    calls.push(input);
    return {
      ok: true,
      data: input.approved
        ? { task_id: input.requestId, status: 'COMPLETED', result: { message: 'done' } }
        : { task_id: input.requestId, status: 'WAITING_APPROVAL', message: 'Confirmar?', result: {} }
    };
  };
}

async function withApp(
  options: AppServerOptions,
  run: (call: (token: string, path: string, body?: unknown) => Promise<{ status: number; body: any }>) => Promise<void>
) {
  const app = createAppServer({ identities: IDENTITIES, ...options });
  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve));
  const address = app.address();
  if (!address || typeof address === 'string') throw new Error('invalid_address');
  try {
    await run(async (token, path, body) => {
      const response = await fetch(`http://127.0.0.1:${address.port}${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': token },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
      return { status: response.status, body: await response.json() };
    });
  } finally {
    app.closeAllConnections();
    await new Promise<void>((resolve) => app.close(() => resolve()));
  }
}

const REQUEST = { request_id: 'a1', message: 'segredo' };
const APPROVE = { decision: 'approve' };

test('a task waits for its owner and runs exactly once after approval', async () => {
  const calls: OrchestrateInput[] = [];
  await withApp({ orchestrate: fakeSharkia(calls) }, async (call) => {
    const waiting = await call('owner', '/v1/assist', REQUEST);
    assert.equal(waiting.status, 202);
    assert.equal(waiting.body.status, 'WAITING_APPROVAL');
    assert.equal(waiting.body.approval.prompt, 'Confirmar?');
    assert.equal((await call('owner', '/v1/assist', REQUEST)).status, 202);
    assert.equal(JSON.stringify((await call('owner', '/v1/tasks/a1')).body).includes('segredo'), false);

    assert.equal((await call('other', '/v1/tasks/a1/approvals', APPROVE)).status, 404);
    assert.equal((await call('reader', '/v1/tasks/a1/approvals', APPROVE)).status, 403);
    assert.equal((await call('owner', '/v1/tasks/a1/approvals', { decision: 'yes' })).status, 400);

    const [first, second] = await Promise.all([
      call('owner', '/v1/tasks/a1/approvals', APPROVE),
      call('owner', '/v1/tasks/a1/approvals', APPROVE)
    ]);
    assert.deepEqual([first.status, second.status].sort(), [200, 409]);
    assert.equal(calls.filter((c) => c.approved).length, 1);
    assert.equal(calls.find((c) => c.approved)?.message, 'segredo');
    assert.equal((await call('owner', '/v1/tasks/a1')).body.status, 'COMPLETED');
  });
});

for (const [label, path, body] of [
  ['rejected', '/v1/tasks/a1/approvals', { decision: 'reject' }],
  ['cancelled', '/v1/tasks/a1/cancel', {}]
] as const) {
  test(`a ${label} task never executes`, async () => {
    const calls: OrchestrateInput[] = [];
    await withApp({ orchestrate: fakeSharkia(calls) }, async (call) => {
      await call('owner', '/v1/assist', REQUEST);
      assert.equal((await call('owner', path, body)).body.status, 'CANCELLED');
      assert.equal((await call('owner', '/v1/tasks/a1/approvals', APPROVE)).status, 409);
      assert.equal(calls.some((c) => c.approved), false);
    });
  });
}

test('an approval expires', async () => {
  const calls: OrchestrateInput[] = [];
  await withApp({ orchestrate: fakeSharkia(calls), approvalTtlMs: 0 }, async (call) => {
    await call('owner', '/v1/assist', REQUEST);
    const late = await call('owner', '/v1/tasks/a1/approvals', APPROVE);
    assert.equal(late.status, 409);
    assert.equal(late.body.error, 'approval_expired');
    assert.equal(calls.length, 1);
  });
});
