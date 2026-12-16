# ARA 236 · Campanhas do Bem

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo do ARA 236">

**Arrecadação e mobilização com transparência: meta gigante na tela,
prestação de contas em barras e comprovante de cada lançamento.**

O ARA 236 recebe um JSON local com a meta da campanha, as arrecadações
e as despesas já realizadas, e devolve o **progresso da meta**, quanto
**falta**, ticket médio, **prestação de contas por categoria**, o
**saldo registrado** e um **índice de transparência** (quantos
lançamentos têm comprovante), com alertas quando algo sai do trilho.

> **Ressalva honesta:** o ARA 236 só registra e organiza valores
> informados por você — ele **não processa pagamentos, não guarda
> dinheiro** e não substitui a contabilidade oficial da campanha.
> Receba as doações pelo meio que a sua comunidade já usa e lance os
> valores aqui para prestar contas.

![print da interface](assets/print.png)

## Demo (saída real, determinística e offline)

```text
ARA 236 Campanhas do Bem — Biblioteca do bairro (demo fictícia)
Referência: 2026-12-16 · meta R$ 10.000,00

Arrecadado: R$ 4.750,00 (48% da meta, faltam R$ 5.250,00)
Doações: 8 de 7 doador(es) · ticket médio R$ 593,75 · maior R$ 2.000,00

Prestação de contas (despesas de R$ 4.150,00):
  Livros: R$ 2.700,00 (65% das despesas, 2 item(ns))
  Mobiliário: R$ 1.200,00 (29% das despesas, 1 item(ns))
  Divulgação: R$ 250,00 (6% das despesas, 1 item(ns))
Saldo em caixa (registrado): R$ 600,00
Transparência: 83% dos lançamentos com comprovante (2 sem)
⚠ 2 lançamento(s) sem comprovante — anexe os recibos para a prestação de contas ficar completa.

Ressalva: O ARA 236 só registra e organiza valores informados por você — ele não processa pagamentos, não guarda dinheiro e não substitui a contabilidade oficial da campanha.
```

## Como rodar

Requer Node 22+ (type stripping nativo) — zero dependências:

```bash
./bin/ara236 demo                                  # simulação fictícia
./bin/ara236 analisar exemplo/campanha-exemplo.json
./bin/ara236 grafico assets/grafico.svg
./bin/ara236 serve                                 # http://127.0.0.1:2360
make check                                         # testes + gráfico byte a byte
```

O formato de entrada está em `exemplo/campanha-exemplo.json`: `meta`,
`arrecadacoes` (`doador`, `valor`, `data`, `comprovante`) e `despesas`
(`categoria`, `valor`, `descricao`, `comprovante`).

![gráfico de prestação de contas](assets/grafico.svg)

## API local

| Rota | O que faz |
| --- | --- |
| `GET /api/health` | `{"ok": true, "agente": "ara236", "porta": 2360}` |
| `GET /api/demo` | resultado da simulação fictícia em JSON |
| `POST /api/analisar` | corpo = JSON da campanha; devolve meta, contas e transparência |

## Privacidade

Tudo roda em `127.0.0.1:2360`, sem rede externa, sem CDN e sem
telemetria. Um `token_campanha` na entrada é **mascarado na saída** e
nunca ecoado por inteiro.

## Testes

```bash
node --test tests/*.test.ts
```

Cobrem meta/percentual, doadores e ticket médio, prestação de contas,
transparência, alertas (meta batida, saldo negativo), validações,
mascaramento, formatação em R$, demo/gráfico determinísticos e o
servidor (health/demo/POST/página).

## Licença

MIT © 2026 allyxzs — veja `LICENSE`.
