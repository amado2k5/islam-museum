// Local HTTP servers for the tests, bound to 127.0.0.1 on a free port. Nothing in the suite contacts another machine.
import { createServer } from "node:http";

const listen = (server) => new Promise((done) => server.listen(0, "127.0.0.1", done));
const handle = (server) => ({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((done) => {
  server.closeAllConnections?.();
  server.close(done);
}) });

/**
 * A mock server. `answer(request, n)` gets { method, url, headers, body } and the request's number (from 1) and
 * returns { status, headers, body }. Every request is recorded in `requests`.
 */
export async function mockServer(answer) {
  const requests = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const request = { method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(chunks).toString("utf8") };
    requests.push(request);
    const { status = 200, headers = {}, body = "" } = (await answer(request, requests.length)) ?? { status: 404 };
    res.writeHead(status, headers);
    res.end(body);
  });
  await listen(server);
  return { ...handle(server), requests };
}

/** The Worker's real code behind a local server, over a stand-in bucket: what a browser or the smoke test would meet. */
export async function workerServer(worker, env) {
  const server = createServer(async (req, res) => {
    const headers = {};
    for (const name of ["if-none-match", "range", "if-range"]) if (req.headers[name]) headers[name] = req.headers[name];
    const response = await worker.fetch(new Request(`https://school.islam.museum${req.url}`, { method: req.method, headers }), env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
  await listen(server);
  return handle(server);
}
