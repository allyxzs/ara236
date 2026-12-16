// campanha.ts — núcleo do ARA 236 Campanhas do Bem.
//
// Registra (nunca processa) os valores de uma campanha a partir de um
// JSON local: progresso da meta, prestação de contas por categoria,
// saldo e índice de transparência (itens com comprovante). Nenhum
// pagamento passa por aqui; segredos da entrada são mascarados.

export const DATA_REFERENCIA = "2026-12-16";

export class ErroCampanha extends Error {}

export interface Arrecadacao {
  doador: string;
  valor: number;
  data: string;
  comprovante: boolean;
}

export interface Despesa {
  categoria: string;
  valor: number;
  descricao: string;
  comprovante: boolean;
}

export interface Entrada {
  campanha?: string;
  meta: number;
  token_campanha?: string;
  arrecadacoes: Arrecadacao[];
  despesas?: Despesa[];
}

export interface CategoriaContas {
  categoria: string;
  total: number;
  itens: number;
  pct_das_despesas: number;
}

export interface Resultado {
  campanha: string;
  data_referencia: string;
  rotulo?: string;
  meta: number;
  arrecadado: number;
  pct_meta: number;
  faltam: number;
  doacoes: number;
  doadores_unicos: number;
  ticket_medio: number;
  maior_doacao: number;
  total_despesas: number;
  saldo: number;
  prestacao_contas: CategoriaContas[];
  transparencia_pct: number;
  sem_comprovante: number;
  alertas: string[];
  segredos_mascarados: { campo: string; valor_mascarado: string }[];
  ressalva: string;
}

export const RESSALVA =
  "O ARA 236 só registra e organiza valores informados por você — " +
  "ele não processa pagamentos, não guarda dinheiro e não substitui " +
  "a contabilidade oficial da campanha.";

export function mascarar(valor: string): string {
  const chars = [...String(valor)];
  if (chars.length <= 4) return "••••";
  return chars.slice(0, 2).join("") + "•••" + chars.slice(-2).join("");
}

export function formatarBRL(valor: number): string {
  const negativo = valor < 0;
  const centavos = Math.round(Math.abs(valor) * 100);
  const reais = Math.floor(centavos / 100);
  const cent = centavos % 100;
  const agrupado = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negativo ? "-" : ""}R$ ${agrupado},${String(cent).padStart(2, "0")}`;
}

function numeroPositivo(v: unknown, campo: string): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) {
    throw new ErroCampanha(`campo '${campo}' precisa ser um número maior que zero`);
  }
  return v;
}

function arredondar2(v: number): number {
  return Math.round(v * 100) / 100;
}

export function analisar(entrada: Entrada): Resultado {
  if (!entrada || typeof entrada !== "object") {
    throw new ErroCampanha("a entrada precisa ser um objeto JSON");
  }
  const meta = numeroPositivo(entrada.meta, "meta");
  if (!Array.isArray(entrada.arrecadacoes)) {
    throw new ErroCampanha("informe a lista 'arrecadacoes' (pode ser vazia)");
  }
  const despesas = entrada.despesas ?? [];
  if (!Array.isArray(despesas)) {
    throw new ErroCampanha("'despesas' precisa ser uma lista");
  }

  let arrecadado = 0;
  let maior = 0;
  let semComprovante = 0;
  const doadores = new Set<string>();
  for (const [i, a] of entrada.arrecadacoes.entries()) {
    const valor = numeroPositivo(a?.valor, `valor da arrecadação ${i + 1}`);
    arrecadado += valor;
    maior = Math.max(maior, valor);
    const doador = String(a?.doador ?? "Anônimo").trim() || "Anônimo";
    doadores.add(doador.toLowerCase());
    if (!a?.comprovante) semComprovante++;
  }

  let totalDespesas = 0;
  const porCategoria = new Map<string, { total: number; itens: number }>();
  for (const [i, d] of despesas.entries()) {
    const valor = numeroPositivo(d?.valor, `valor da despesa ${i + 1}`);
    const categoria = String(d?.categoria ?? "").trim();
    if (!categoria) throw new ErroCampanha(`despesa ${i + 1} sem 'categoria'`);
    totalDespesas += valor;
    const atual = porCategoria.get(categoria) ?? { total: 0, itens: 0 };
    atual.total += valor;
    atual.itens++;
    porCategoria.set(categoria, atual);
    if (!d?.comprovante) semComprovante++;
  }

  const prestacao: CategoriaContas[] = [...porCategoria.entries()]
    .map(([categoria, v]) => ({
      categoria,
      total: arredondar2(v.total),
      itens: v.itens,
      pct_das_despesas:
        totalDespesas > 0 ? Math.round((v.total / totalDespesas) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total || a.categoria.localeCompare(b.categoria));

  const totalItens = entrada.arrecadacoes.length + despesas.length;
  const transparencia =
    totalItens === 0 ? 100 : Math.round(((totalItens - semComprovante) / totalItens) * 100);

  const alertas: string[] = [];
  if (totalDespesas > arrecadado) {
    alertas.push(
      `Despesas (${formatarBRL(totalDespesas)}) acima do arrecadado ` +
        `(${formatarBRL(arrecadado)}) — saldo negativo de ${formatarBRL(arrecadado - totalDespesas)}.`,
    );
  }
  if (semComprovante > 0) {
    alertas.push(
      `${semComprovante} lançamento(s) sem comprovante — anexe os recibos ` +
        "para a prestação de contas ficar completa.",
    );
  }
  if (arrecadado >= meta) {
    alertas.push("Meta atingida! Considere encerrar a arrecadação ou anunciar uma nova meta.");
  }

  const segredos = entrada.token_campanha
    ? [{ campo: "token_campanha", valor_mascarado: mascarar(entrada.token_campanha) }]
    : [];

  return {
    campanha: String(entrada.campanha ?? "Campanha").trim() || "Campanha",
    data_referencia: DATA_REFERENCIA,
    meta: arredondar2(meta),
    arrecadado: arredondar2(arrecadado),
    pct_meta: Math.round((arrecadado / meta) * 100),
    faltam: arredondar2(Math.max(0, meta - arrecadado)),
    doacoes: entrada.arrecadacoes.length,
    doadores_unicos: doadores.size,
    ticket_medio:
      entrada.arrecadacoes.length > 0
        ? arredondar2(arrecadado / entrada.arrecadacoes.length)
        : 0,
    maior_doacao: arredondar2(maior),
    total_despesas: arredondar2(totalDespesas),
    saldo: arredondar2(arrecadado - totalDespesas),
    prestacao_contas: prestacao,
    transparencia_pct: transparencia,
    sem_comprovante: semComprovante,
    alertas,
    segredos_mascarados: segredos,
    ressalva: RESSALVA,
  };
}

export function formatarTexto(r: Resultado): string {
  const linhas: string[] = [
    `ARA 236 Campanhas do Bem — ${r.campanha}`,
    `Referência: ${r.data_referencia} · meta ${formatarBRL(r.meta)}`,
    "",
    `Arrecadado: ${formatarBRL(r.arrecadado)} (${r.pct_meta}% da meta` +
      (r.faltam > 0 ? `, faltam ${formatarBRL(r.faltam)})` : ", meta batida!)"),
    `Doações: ${r.doacoes} de ${r.doadores_unicos} doador(es) · ` +
      `ticket médio ${formatarBRL(r.ticket_medio)} · maior ${formatarBRL(r.maior_doacao)}`,
    "",
    `Prestação de contas (despesas de ${formatarBRL(r.total_despesas)}):`,
  ];
  if (r.prestacao_contas.length === 0) {
    linhas.push("  (nenhuma despesa registrada ainda)");
  }
  for (const c of r.prestacao_contas) {
    linhas.push(
      `  ${c.categoria}: ${formatarBRL(c.total)} (${c.pct_das_despesas}% das despesas, ${c.itens} item(ns))`,
    );
  }
  linhas.push(
    `Saldo em caixa (registrado): ${formatarBRL(r.saldo)}`,
    `Transparência: ${r.transparencia_pct}% dos lançamentos com comprovante` +
      (r.sem_comprovante > 0 ? ` (${r.sem_comprovante} sem)` : ""),
  );
  for (const a of r.alertas) linhas.push(`⚠ ${a}`);
  linhas.push("", `Ressalva: ${r.ressalva}`);
  return linhas.join("\n");
}
