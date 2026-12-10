const test = require('node:test');
const assert = require('node:assert/strict');

const {
  streamResponse
} = require('../services/ollama.service');

process.env.AI_MOCK = 'false';

async function collect() {
  let answer = '';

  for await (const chunk of streamResponse(
    'WordPress',
    '{}'
  )) {
    answer += chunk;
  }

  return answer;
}

function mockResponse(t, content) {
  t.mock.method(globalThis, 'fetch', async () =>
    new Response(content, {
      headers: {
        'Content-Type': 'application/x-ndjson'
      }
    })
  );
}

test('Ollama : flux NDJSON valide', async t => {
  mockResponse(t,
    '{"message":{"content":"Bonjour "},"done":false}\n' +
    '{"message":{"content":"Jamel"},"done":false}\n' +
    '{"message":{"content":""},"done":true}\n'
  );

  assert.equal(await collect(), 'Bonjour Jamel');
});

test('Ollama : flux interrompu refusé', async t => {
  mockResponse(t,
    '{"message":{"content":"Bonjour"},"done":false}\n'
  );

  await assert.rejects(collect());
});

test('Ollama : JSON invalide refusé', async t => {
  mockResponse(t, 'invalid-json\n');

  await assert.rejects(collect());
});

test('Ollama : erreur de génération refusée', async t => {
  mockResponse(t, '{"error":"generation failed"}\n');

  await assert.rejects(collect());
});

test('Ollama : réponse vide refusée', async t => {
  mockResponse(t,
    '{"message":{"content":" "},"done":true}\n'
  );

  await assert.rejects(collect());
});

test('Ollama : réponse trop longue refusée', async t => {
  mockResponse(t, JSON.stringify({
    message: { content: 'a'.repeat(4001) },
    done: true
  }) + '\n');

  await assert.rejects(collect());
});
test('Ollama : fragments UTF-8 français et arabe', async t => {
  const expected = 'Développeur informatique — مرحبا';

  const bytes = Buffer.from(
    JSON.stringify({
      message: { content: expected },
      done: true
    }) + '\n',
    'utf8'
  );

  const stream = new ReadableStream({
    start(controller) {
      for (const byte of bytes) {
        controller.enqueue(Uint8Array.of(byte));
      }

      controller.close();
    }
  });

  t.mock.method(globalThis, 'fetch', async () =>
    new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson'
      }
    })
  );

  assert.equal(await collect(), expected);
});
test('Ollama : annulation du flux', async t => {
  const controller = new AbortController();
  let upstreamSignal;

  t.mock.method(globalThis, 'fetch', async (url, options) => {
    upstreamSignal = options.signal;

    const stream = new ReadableStream({
      start(streamController) {
        streamController.enqueue(
          Buffer.from(
            '{"message":{"content":"Bonjour"},"done":false}\n'
          )
        );

        upstreamSignal.addEventListener('abort', () => {
          streamController.error(upstreamSignal.reason);
        }, { once: true });
      }
    });

    return new Response(stream);
  });

  const iterator = streamResponse(
    'WordPress',
    '{}',
    controller.signal
  );

  const first = await iterator.next();

  assert.equal(first.value, 'Bonjour');

  controller.abort();

  assert.equal(upstreamSignal.aborted, true);

  await assert.rejects(iterator.next());
});
test('Ollama : annulation du flux', async t => {
  const controller = new AbortController();
  let upstreamSignal;

  t.mock.method(globalThis, 'fetch', async (url, options) => {
    upstreamSignal = options.signal;

    const stream = new ReadableStream({
      start(streamController) {
        streamController.enqueue(
          Buffer.from(
            '{"message":{"content":"Bonjour"},"done":false}\n'
          )
        );

        upstreamSignal.addEventListener('abort', () => {
          streamController.error(upstreamSignal.reason);
        }, { once: true });
      }
    });

    return new Response(stream);
  });

  const iterator = streamResponse(
    'WordPress',
    '{}',
    controller.signal
  );

  const first = await iterator.next();

  assert.equal(first.value, 'Bonjour');

  controller.abort();

  assert.equal(upstreamSignal.aborted, true);

  await assert.rejects(iterator.next());
});