import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analisar,
  ErroCampanha,
  formatarBRL,
  formatarTexto,
  mascarar,
} from "../src/campanha.ts";
import { dadosDemo, executarDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("demo: meta, arrecadado e percentual", () => {
  const r = executarDemo();
  assert.equal(r.meta, 10000);
  assert.equal(r.arrecadado, 4750);
  assert.equal(r.pct_meta, 48);
  assert.equal(r.faltam, 5250);
});

test("demo: doações, doadores únicos e ticket médio", () => {
  const r = executarDemo();
  assert.equal(r.doacoes, 8);
  assert.equal(r.doadores_unicos, 7);
  assert.equal(r.ticket_medio, 593.75);
  assert.equal(r.maior_doacao, 2000);
});

test("prestação de contas agrupada e ordenada", () => {
  const r = executarDemo();
  assert.deepEqual(
    r.prestacao_contas.map((c) => [c.categoria, c.total]),
    [
      ["Livros", 2700],
      ["Mobiliário", 1200],
      ["Divulgação", 250],
    ],
  );
  assert.equal(r.total_despesas, 4150);
  assert.equal(r.saldo, 600);
  assert.equal(r.prestacao_contas[0].pct_das_despesas, 65);
});

test("transparência conta lançamentos sem comprovante", () => {
  const r = executarDemo();
  assert.equal(r.sem_comprovante, 2);
  assert.equal(r.transparencia_pct, 83);
  assert.ok(r.alertas.some((a) => a.includes("sem comprovante")));
});

test("ressalva de não processar dinheiro está presente", () => {
  const r = executarDemo();
  assert.ok(r.ressalva.includes("não processa pagamentos"));
  assert.ok(formatarTexto(r).includes("Ressalva:"));
});

test("meta atingida gera alerta e faltam zero", () => {
  const r = analisar({
    meta: 100,
    arrecadacoes: [{ doador: "Ana", valor: 150, data: "2026-12-01", comprovante: true }],
  });
  assert.equal(r.faltam, 0);
  assert.equal(r.pct_meta, 150);
  assert.ok(r.alertas.some((a) => a.includes("Meta atingida")));
});

test("despesa acima do arrecadado gera alerta de saldo", () => {
  const r = analisar({
    meta: 1000,
    arrecadacoes: [{ doador: "Ana", valor: 100, data: "2026-12-01", comprovante: true }],
    despesas: [{ categoria: "Livros", valor: 300, descricao: "x", comprovante: true }],
  });
  assert.equal(r.saldo, -200);
  assert.ok(r.alertas.some((a) => a.includes("saldo negativo")));
});

test("campanha vazia não quebra", () => {
  const r = analisar({ meta: 500, arrecadacoes: [] });
  assert.equal(r.arrecadado, 0);
  assert.equal(r.ticket_medio, 0);
  assert.equal(r.transparencia_pct, 100);
  assert.deepEqual(r.prestacao_contas, []);
});

test("validações de entrada", () => {
  assert.throws(() => analisar({ meta: 0, arrecadacoes: [] }), ErroCampanha);
  assert.throws(
    () =>
      analisar({
        meta: 100,
        arrecadacoes: [{ doador: "Ana", valor: -5, data: "", comprovante: true }],
      }),
    ErroCampanha,
  );
  assert.throws(
    () =>
      analisar({
        meta: 100,
        arrecadacoes: [],
        despesas: [{ categoria: "", valor: 10, descricao: "x", comprovante: true }],
      }),
    ErroCampanha,
  );
});

test("segredo mascarado, nunca inteiro", () => {
  const texto = JSON.stringify(executarDemo());
  assert.ok(!texto.includes("tok-demo-236-nao-compartilhar"));
  assert.equal(mascarar("tok-demo-236-nao-compartilhar"), "to•••ar");
  assert.equal(mascarar("abc"), "••••");
});

test("formatarBRL em pt-BR determinístico", () => {
  assert.equal(formatarBRL(4750), "R$ 4.750,00");
  assert.equal(formatarBRL(593.75), "R$ 593,75");
  assert.equal(formatarBRL(-200), "-R$ 200,00");
  assert.equal(formatarBRL(1000000), "R$ 1.000.000,00");
});

test("demo e gráfico determinísticos", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  assert.equal(formatarTexto(executarDemo()), formatarTexto(executarDemo()));
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("Prestação de contas"));
  assert.deepEqual(dadosDemo(), dadosDemo());
});
