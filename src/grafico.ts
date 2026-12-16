// grafico.ts — prestação de contas em barras (demo), determinístico.
import { formatarBRL } from "./campanha.ts";
import { executarDemo } from "./demo.ts";

export function graficoSvg(): string {
  const r = executarDemo();
  const categorias = r.prestacao_contas;
  const maior = Math.max(...categorias.map((c) => c.total), 1);
  const altura = 130 + 68 * categorias.length;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${altura}" viewBox="0 0 880 ${altura}">`,
    `<rect width="100%" height="100%" fill="#0a0f05"/>`,
    `<text x="36" y="48" font-family="sans-serif" font-size="24" font-weight="bold" fill="#f2f7e4">Prestação de contas por categoria (demo)</text>`,
    `<text x="36" y="80" font-family="sans-serif" font-size="17" fill="#a8bf7a">Arrecadado ${formatarBRL(r.arrecadado)} de ${formatarBRL(r.meta)} (${r.pct_meta}% da meta) · saldo ${formatarBRL(r.saldo)}</text>`,
  ];
  categorias.forEach((c, i) => {
    const y = 112 + i * 68;
    const w = (c.total / maior) * 470;
    partes.push(
      `<text x="36" y="${y + 24}" font-family="sans-serif" font-size="18" fill="#e6f0cf">${c.categoria}</text>`,
      `<rect x="230" y="${y}" width="${w.toFixed(1)}" height="32" rx="10" fill="#a3e635"/>`,
      `<text x="${(242 + w).toFixed(1)}" y="${y + 24}" font-family="sans-serif" font-size="18" fill="#a3e635">${formatarBRL(c.total)} (${c.pct_das_despesas}%)</text>`,
    );
  });
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
