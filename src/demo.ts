// demo.ts — simulação determinística offline (dados fictícios).
import { analisar, type Entrada, type Resultado } from "./campanha.ts";

export function dadosDemo(): Entrada {
  return {
    campanha: "Biblioteca do bairro (demo fictícia)",
    meta: 10000,
    token_campanha: "tok-demo-236-nao-compartilhar",
    arrecadacoes: [
      { doador: "Ana", valor: 500, data: "2026-12-01", comprovante: true },
      { doador: "Beto", valor: 250, data: "2026-12-02", comprovante: true },
      { doador: "Cida", valor: 1000, data: "2026-12-03", comprovante: true },
      { doador: "Ana", valor: 150, data: "2026-12-05", comprovante: true },
      { doador: "Davi", valor: 300, data: "2026-12-07", comprovante: false },
      { doador: "Elisa", valor: 2000, data: "2026-12-09", comprovante: true },
      { doador: "Fabio", valor: 100, data: "2026-12-11", comprovante: true },
      { doador: "Gabi", valor: 450, data: "2026-12-13", comprovante: true },
    ],
    despesas: [
      { categoria: "Livros", valor: 1800, descricao: "Acervo infantil", comprovante: true },
      { categoria: "Livros", valor: 900, descricao: "Quadrinhos e mangás", comprovante: true },
      { categoria: "Mobiliário", valor: 1200, descricao: "Estantes de madeira", comprovante: true },
      { categoria: "Divulgação", valor: 250, descricao: "Cartazes e panfletos", comprovante: false },
    ],
  };
}

export function executarDemo(): Resultado {
  const r = analisar(dadosDemo());
  r.rotulo = "simulação local determinística (dados fictícios, offline)";
  return r;
}
