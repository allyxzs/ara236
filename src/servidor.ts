// servidor.ts — HTTP local do ARA 236, só em 127.0.0.1:2360.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { analisar, ErroCampanha, type Entrada } from "./campanha.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 2360;
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroCampanha("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  let dados: unknown;
  try {
    dados = JSON.parse(Buffer.concat(pedacos).toString("utf-8") || "{}");
  } catch {
    throw new ErroCampanha("JSON inválido no corpo da requisição");
  }
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    throw new ErroCampanha("o corpo precisa ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const rota = (req.url ?? "/").split("?")[0];
    try {
      if (req.method === "GET" && rota === "/") {
        const corpo = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(corpo),
        });
        res.end(corpo);
      } else if (req.method === "GET" && rota === "/api/health") {
        responderJson(res, 200, { ok: true, agente: "ara236", porta: 2360 });
      } else if (req.method === "GET" && rota === "/api/demo") {
        responderJson(res, 200, executarDemo());
      } else if (req.method === "POST" && rota === "/api/analisar") {
        const corpo = await lerJson(req);
        const entrada = (corpo.dados ?? corpo) as Entrada;
        responderJson(res, 200, analisar(entrada));
      } else {
        responderJson(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : "erro inesperado";
      responderJson(res, 400, { erro: mensagem });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(
      `ARA 236 Campanhas do Bem em http://127.0.0.1:${porta} (Ctrl+C para parar)`,
    );
  });
  return servidor;
}
