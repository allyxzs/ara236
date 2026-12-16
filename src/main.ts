// main.ts — CLI do ARA 236: demo, analisar, grafico, serve, --version.
import { readFileSync, writeFileSync } from "node:fs";
import { analisar, ErroCampanha, formatarTexto, type Entrada } from "./campanha.ts";
import { executarDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { servir } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 236 Campanhas do Bem — arrecadação e mobilização com transparência (local)

Uso:
  ara236 demo                       simulação determinística offline
  ara236 analisar <arquivo.json>    meta e prestação de contas do seu JSON
  ara236 grafico [caminho.svg]      prestação de contas em barras (demo)
  ara236 serve [--porta 2360]       página local em 127.0.0.1
  ara236 --version

Ressalva: o ARA 236 só registra valores informados; não processa pagamentos.
`;

function main(argv: string[]): number {
  const cmd = argv[0] ?? "";
  const resto = argv.slice(1);
  try {
    switch (cmd) {
      case "":
      case "-h":
      case "--help":
      case "ajuda":
        process.stdout.write(AJUDA);
        return 0;
      case "--version":
        console.log(`ara236 ${VERSAO}`);
        return 0;
      case "demo":
        console.log(formatarTexto(executarDemo()));
        return 0;
      case "analisar": {
        if (!resto[0]) throw new ErroCampanha("informe o arquivo JSON");
        const entrada = JSON.parse(readFileSync(resto[0], "utf-8")) as Entrada;
        console.log(formatarTexto(analisar(entrada)));
        return 0;
      }
      case "grafico": {
        const destino = resto[0] ?? "assets/grafico.svg";
        writeFileSync(destino, graficoSvg(), "utf-8");
        console.log(`gráfico escrito em ${destino}`);
        return 0;
      }
      case "serve": {
        let porta = 2360;
        const pos = resto.indexOf("--porta");
        if (pos >= 0) {
          porta = Number(resto[pos + 1]);
          if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
            throw new ErroCampanha("--porta precisa de um número válido");
          }
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${cmd}\n\n${AJUDA}`);
        return 2;
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
