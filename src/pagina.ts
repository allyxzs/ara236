// pagina.ts — UI do ARA 236: preto com verde-lima, meta herói gigante
// e prestação de contas em barras.
export function paginaHtml(): string {
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 236 · Campanhas do Bem</title>
<style>
:root{--fundo:#070a04;--vidro:rgba(38,54,16,.45);--borda:rgba(163,230,53,.3);
--texto:#f4f8e8;--suave:#b3c48d;--lima:#a3e635;--lima2:#65a30d}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:var(--texto);
background:radial-gradient(900px 520px at 85% -10%,#2c4a08,transparent),var(--fundo)}
header{display:flex;justify-content:space-between;align-items:center;padding:22px 34px}
.marca{font-weight:800}.marca b{color:var(--lima)}
nav{display:flex;gap:8px}nav span{padding:7px 16px;border:1px solid var(--borda);
border-radius:999px;color:var(--suave);font-size:14px}
nav span.ativo{background:var(--lima);color:#1a2e05;font-weight:800}
main{max-width:1180px;margin:0 auto;padding:8px 34px 48px}
.cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:26px;
padding:26px;backdrop-filter:blur(10px);box-shadow:0 18px 50px rgba(0,0,0,.5)}
.rotulo{text-transform:uppercase;letter-spacing:.18em;font-size:12px;color:var(--suave)}
.meta{font-size:96px;font-weight:800;line-height:1.02;color:var(--lima);
text-shadow:0 0 40px rgba(163,230,53,.35)}
.meta small{font-size:36px;color:var(--suave)}
.barra{height:18px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin:18px 0 10px}
.barra i{display:block;height:100%;border-radius:99px;
background:linear-gradient(90deg,var(--lima2),var(--lima))}
.grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;margin-top:22px}
.numero{font-size:42px;font-weight:800}
.conta{display:grid;grid-template-columns:170px 1fr 190px;align-items:center;gap:16px;padding:12px 0}
.conta .trilho{height:26px;border-radius:9px;background:rgba(255,255,255,.07);overflow:hidden}
.conta .trilho i{display:block;height:100%;background:linear-gradient(90deg,var(--lima2),var(--lima));border-radius:9px}
.conta .valor{text-align:right;font-weight:800;color:var(--lima)}
h2{margin:34px 0 14px;font-size:26px}.nota{color:var(--suave);font-size:14px}
.ressalva{border:1px dashed var(--borda);border-radius:18px;padding:16px 20px;color:var(--suave)}
textarea{width:100%;min-height:130px;background:rgba(0,0,0,.4);color:var(--texto);
border:1px solid var(--borda);border-radius:16px;padding:14px;font-family:monospace}
button{background:var(--lima);color:#1a2e05;border:0;border-radius:999px;
padding:12px 26px;font-weight:800;cursor:pointer;margin-top:12px}
@media(max-width:760px){.meta{font-size:58px}.conta{grid-template-columns:110px 1fr 130px}}
</style></head><body>
<header><div class="marca">ARA <b>236</b> · Campanhas do Bem</div>
<nav><span class="ativo">Meta</span><span>Prestação de contas</span><span>Transparência</span></nav></header>
<main>
<section class="cartao">
<div class="rotulo" id="campanha">Campanha</div>
<div class="meta" id="arrecadado">R$ –</div>
<div class="barra"><i id="barra" style="width:0%"></i></div>
<p class="nota" id="resumo">Carregando a simulação local…</p>
</section>
<section class="grade">
<div class="cartao"><div class="rotulo">Doações</div><div class="numero" id="doacoes">–</div>
<p class="nota" id="doadores"></p></div>
<div class="cartao"><div class="rotulo">Saldo registrado</div><div class="numero" id="saldo">–</div>
<p class="nota">arrecadado menos despesas lançadas</p></div>
<div class="cartao"><div class="rotulo">Transparência</div><div class="numero" id="transparencia">–</div>
<p class="nota" id="comprovantes"></p></div>
</section>
<h2>Prestação de contas</h2>
<section class="cartao" id="contas"></section>
<p class="ressalva" id="ressalva" style="margin-top:22px"></p>
<h2>Analisar a sua campanha</h2>
<section class="cartao"><p class="nota">Cole o JSON da campanha (meta,
arrecadacoes, despesas). O cálculo acontece aqui, em 127.0.0.1 — nenhum
pagamento passa por esta página.</p>
<textarea id="entrada" spellcheck="false"></textarea>
<button onclick="analisar()">Fechar as contas</button>
<pre id="saida" class="nota"></pre></section>
</main>
<script>
const brl=v=>'R$ '+v.toFixed(2).replace('.',',').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.');
function render(r){
 document.getElementById('campanha').textContent=r.campanha+' · meta de '+brl(r.meta);
 document.getElementById('arrecadado').innerHTML=brl(r.arrecadado)+' <small>'+r.pct_meta+'%</small>';
 document.getElementById('barra').style.width=Math.min(100,r.pct_meta)+'%';
 document.getElementById('resumo').textContent=(r.faltam>0?'faltam '+brl(r.faltam)+' · ':'meta batida · ')+
  'ticket médio '+brl(r.ticket_medio)+' · maior doação '+brl(r.maior_doacao)+
  ' · referência '+r.data_referencia+(r.alertas.length?' · ⚠ '+r.alertas.join(' '):'');
 document.getElementById('doacoes').textContent=r.doacoes;
 document.getElementById('doadores').textContent=r.doadores_unicos+' doador(es) únicos';
 document.getElementById('saldo').textContent=brl(r.saldo);
 document.getElementById('transparencia').textContent=r.transparencia_pct+'%';
 document.getElementById('comprovantes').textContent=r.sem_comprovante?
  r.sem_comprovante+' lançamento(s) sem comprovante':'todos os lançamentos com comprovante';
 const maior=Math.max(...r.prestacao_contas.map(c=>c.total),1);
 document.getElementById('contas').innerHTML=r.prestacao_contas.length?
  r.prestacao_contas.map(c=>'<div class="conta"><span>'+c.categoria+'</span>'+
   '<span class="trilho"><i style="width:'+c.total/maior*100+'%"></i></span>'+
   '<span class="valor">'+brl(c.total)+' · '+c.pct_das_despesas+'%</span></div>').join('')
  :'<p class="nota">Nenhuma despesa registrada ainda.</p>';
 document.getElementById('ressalva').textContent='Ressalva: '+r.ressalva;
}
fetch('/api/demo').then(r=>r.json()).then(render);
async function analisar(){
 const saida=document.getElementById('saida');
 try{
  const corpo=JSON.parse(document.getElementById('entrada').value);
  const resp=await fetch('/api/analisar',{method:'POST',
   headers:{'content-type':'application/json'},body:JSON.stringify(corpo)});
  const dados=await resp.json();
  if(!resp.ok) throw new Error(dados.erro||'erro');
  render(dados); saida.textContent='Contas fechadas acima.';
 }catch(e){ saida.textContent='Não deu: '+e.message; }
}
</script></body></html>
`;
}
