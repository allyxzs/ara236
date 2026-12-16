import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { dadosDemo } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  if (!endereco || typeof endereco === "string") throw new Error("sem endereço");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("health", async () => {
  const resp = await fetch(`${base}/api/health`);
  assert.equal(resp.status, 200);
  assert.deepEqual(await resp.json(), { ok: true, agente: "ara236", porta: 2360 });
});

test("demo e página", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.arrecadado, 4750);
  const pagina = await (await fetch(`${base}/`)).text();
  assert.ok(pagina.includes("Prestação de contas"));
  assert.ok(pagina.includes("não processa") || pagina.includes("nenhum"));
});

test("POST /api/analisar", async () => {
  const resp = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(dadosDemo()),
  });
  assert.equal(resp.status, 200);
  const dados = await resp.json();
  assert.equal(dados.pct_meta, 48);
  assert.equal(dados.saldo, 600);
});

test("POST inválido devolve 400 com erro", async () => {
  const resp = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ meta: 0, arrecadacoes: [] }),
  });
  assert.equal(resp.status, 400);
  const dados = await resp.json();
  assert.ok(typeof dados.erro === "string" && dados.erro.length > 0);
});
