// EBG_IMPORTS: lógica do site (carrossel, carrinho, pagamento e abas)

// ===== ATENDENTES DO WHATSAPP =====
// Para trocar número ou mensagem de cada um, edite aqui. txt = mensagem inicial (já codificada para link)
var ATENDENTES=[
  {id:"gabriel",nome:"Gabriel",num:"5511993054705",txt:"Ol%C3%A1%2C%20Gabriel!%20Vim%20pelo%20link%20e%20gostaria%20de%20saber%20mais%20informa%C3%A7%C3%B5es%20sobre%20os%20perfumes."},
  {id:"edson",nome:"Edson",num:"5511946839851",txt:"Ol%C3%A1%2C%20Edson!%20Vim%20pelo%20link%20e%20gostaria%20de%20saber%20mais%20informa%C3%A7%C3%B5es%20sobre%20os%20perfumes."}
];

// ===== PERFUMES =====
// n=nome, m=marca, f=fonte do nome, x=estilo extra da fonte, s=frase, d=descrição, foto=arquivo em img/
var IMPORTADOS=[{"n": "212 VIP Black", "m": "Carolina Herrera", "f": "'Bebas Neue',sans-serif", "x": "letter-spacing:.05em;font-size:clamp(2.6rem,8vw,3.8rem)", "s": "A noite é sua", "d": "Escuro, intenso e feito para a balada. Para quem chega com atitude e quer ser lembrado depois que sai.", "foto": "img/importado-01-carolina-herrera-212-vip-black.jpg"}, {"n": "Good Girl", "m": "Carolina Herrera", "f": "'Pinyon Script',cursive", "x": "font-size:clamp(3rem,9vw,4.6rem)", "s": "Elegante com um toque ousado", "d": "O salto alto virou frasco. Feminino, sofisticado e sedutor, para quem equilibra classe e atrevimento.", "foto": "img/importado-02-carolina-herrera-good-girl.jpg"}, {"n": "Toy Boy", "m": "Moschino", "f": "'Fredoka',sans-serif", "x": "font-weight:600", "s": "Divertido e irreverente", "d": "Um ursinho de frasco e muita personalidade. Jovem, brincalhão e cheio de estilo, chama atenção antes mesmo de ser borrifado.", "foto": "img/importado-03-moschino-toy-boy.jpg"}, {"n": "Le Male Le Parfum", "m": "Jean Paul Gaultier", "f": "'Cinzel',serif", "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Sedutor e magnético", "d": "O torso marcante e o dourado no topo dizem tudo: um masculino de presença forte, para noites e ocasiões especiais.", "foto": "img/importado-04-jean-paul-gaultier-le-male-le-parfum.jpg"}, {"n": "Million Gold For Her", "m": "Rabanne", "f": "'Marcellus',serif", "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Luxo em cada detalhe", "d": "Um frasco que parece joia e um perfume para quem gosta de brilhar. Feminino, sofisticado e feito para ocasiões marcantes.", "foto": "img/importado-05-rabanne-million-gold-for-her.jpg"}, {"n": "Scandal", "m": "Jean Paul Gaultier", "f": "'Abril Fatface',serif", "x": "", "s": "Provocante e glamouroso", "d": "As pernas no topo do frasco já avisam: é um perfume ousado e cheio de personalidade, para quem não passa despercebida.", "foto": "img/importado-06-jean-paul-gaultier-scandal.jpg"}, {"n": "Scandal Pour Homme", "m": "Jean Paul Gaultier", "f": "'Rozha One',serif", "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Realeza com atitude", "d": "A coroa dourada no frasco combina com um masculino confiante, para quem entra querendo ser notado.", "foto": "img/importado-07-jean-paul-gaultier-scandal-pour-homme.jpg"}, {"n": "Paradoxe", "m": "Prada", "f": "'Bodoni Moda',serif", "x": "font-weight:700", "s": "Moderno e sofisticado", "d": "Design triangular e assinatura Prada. Um feminino elegante, atual e refinado, para o dia a dia chique.", "foto": "img/importado-08-prada-paradoxe.jpg"}, {"n": "Fame", "m": "Rabanne", "f": "'Michroma',sans-serif", "x": "font-size:clamp(2rem,6vw,2.8rem)", "s": "Brilho de estrela", "d": "Dourado, preto e muito glamour. Um perfume feminino para quem gosta de ser o centro das atenções.", "foto": "img/importado-09-rabanne-fame.jpg"}, {"n": "Phantom", "m": "Rabanne", "f": "'Orbitron',sans-serif", "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Futurista e marcante", "d": "O robô prateado é um dos frascos mais icônicos. Masculino, moderno e cheio de energia para quem vive à frente do tempo.", "foto": "img/importado-10-rabanne-phantom.jpg"}, {"n": "212 VIP Men", "m": "Carolina Herrera", "f": "'Archivo Black',sans-serif", "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Urbano e confiante", "d": "Estilo nova-iorquino e energia de festa. Um masculino jovem e descolado, para quem está sempre na lista.", "foto": "img/importado-11-carolina-herrera-212-vip-men.jpg"}, {"n": "212 VIP Rosé", "m": "Carolina Herrera", "f": "'Josefin Sans',sans-serif", "x": "font-weight:300;letter-spacing:.12em;text-transform:uppercase;font-size:clamp(1.7rem,5vw,2.4rem)", "s": "Charme leve e feminino", "d": "Rosado, delicado e cheio de charme. Um feminino para quem gosta de uma pegada moderna e confiante.", "foto": "img/importado-12-carolina-herrera-212-vip-rose.jpg"}];
var ARABES=[{"n": "Fakhar Lattafa Black", "m": "Lattafa", "f": "'Cinzel Decorative',serif", "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Orgulho e tradição", "d": "O prateado trabalhado na caixa e no frasco passa elegância e tradição. Um perfume de presença refinada, para quem gosta de ser visto com classe.", "foto": "img/arabe-01-lattafa-fakhar-lattafa-black.jpg"}, {"n": "Asad (Tradicional)", "m": "Lattafa", "f": "'Forum',serif", "x": "font-size:clamp(1.9rem,5.5vw,2.7rem)", "s": "Força de leão", "d": "O leão dourado domina a embalagem. Um árabe de personalidade forte e marcante, para quem quer chegar mostrando confiança.", "foto": "img/arabe-02-lattafa-asad-tradicional.jpg"}, {"n": "9 PM", "m": "Afnan", "f": "'Oswald',sans-serif", "x": "font-weight:600;letter-spacing:.06em;font-size:clamp(2.4rem,7vw,3.4rem)", "s": "Para a noite começar", "d": "Preto, prata e atitude de quem sai à noite. Um perfume masculino para encontros, festas e programas depois do pôr do sol.", "foto": "img/arabe-03-afnan-9-pm.jpg"}, {"n": "Asad Elixir", "m": "Lattafa", "f": "'Cinzel Decorative',serif", "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Intenso e misterioso", "d": "A versão toda preta do leão. Mais sombria e envolvente, para quem prefere um perfume de presença profunda.", "foto": "img/arabe-04-lattafa-asad-elixir.jpg"}, {"n": "Vulcan Feu", "m": "French Avenue", "f": "'Metamorphous',serif", "x": "font-size:clamp(2rem,6vw,3rem)", "s": "Ousado e hipnótico", "d": "A serpente dourada envolve o frasco turquesa e mostra que não é um perfume comum. Para quem gosta de se destacar.", "foto": "img/arabe-05-french-avenue-vulcan-feu.jpg"}, {"n": "Liquid Brun", "m": "French Avenue", "f": "'DM Serif Display',serif", "x": "font-size:clamp(2.2rem,6.5vw,3.2rem)", "s": "Quente e sofisticado", "d": "Tons de bronze, dourado e cristal. Um perfume de visual luxuoso e clima acolhedor, para ocasiões especiais.", "foto": "img/arabe-06-french-avenue-liquid-brun.jpg"}, {"n": "Club de Nuit Intense Man", "m": "Armaf", "f": "'Jost',sans-serif", "x": "font-weight:500;letter-spacing:.03em;font-size:clamp(1.7rem,5vw,2.5rem)", "s": "Noite, intensidade e estilo", "d": "Frasco preto com pingente e cristais. Um dos árabes mais conhecidos, para quem gosta de projeção e personalidade.", "foto": "img/arabe-07-armaf-club-de-nuit-intense-man.jpg"}, {"n": "Club de Nuit Iconic", "m": "Armaf", "f": "'Tenor Sans',sans-serif", "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)", "s": "Azul profundo, estilo marcante", "d": "Frasco azul com detalhes prateados e pingente. Um visual que chama atenção e combina com quem gosta de se destacar.", "foto": "img/arabe-08-armaf-club-de-nuit-iconic.jpg"}, {"n": "Club de Nuit Urban Man Elixir", "m": "Armaf", "f": "'Saira Stencil One',sans-serif", "x": "font-size:clamp(1.5rem,4.5vw,2.2rem)", "s": "Urbano e intenso", "d": "Estética urbana, preto e camuflado na caixa. Para o homem moderno que gosta de um perfume com presença forte.", "foto": "img/arabe-09-armaf-club-de-nuit-urban-man-elixir.jpg"}];

// ===== CARROSSEL =====
function carrossel(id,lista,cls){
  var box=document.getElementById(id);
  box.innerHTML='<div class="trilho" tabindex="0" aria-label="Carrossel de perfumes"></div><div class="ctrl"><button class="seta" aria-label="Perfume anterior">‹</button><div class="pontos"></div><button class="seta" aria-label="Próximo perfume">›</button></div>';
  var tr=box.querySelector(".trilho"),pt=box.querySelector(".pontos"),bs=box.querySelectorAll(".seta");
  lista.forEach(function(p,i){
    var s=document.createElement("article");s.className="slide";s.setAttribute("aria-label",p.n);
    s.innerHTML='<div class="foto'+(cls?' '+cls:'')+'"><img src="'+p.foto+'" alt="Frasco e caixa do perfume '+p.n+', '+p.m+'"></div>'+
    '<div><p class="mrc">'+p.m+'</p><h3 class="nome" style="font-family:'+p.f+';'+p.x+'">'+p.n+'</h3><p class="sub">'+p.s+'</p><p>'+p.d+'</p><div class="cta-linha"><button type="button" class="btn js-add" data-k="'+p.m+'|'+p.n+'">Adicionar ao carrinho</button><a class="btn vazado" href="#compras">Ver carrinho</a></div></div>';
    tr.appendChild(s);
    var b=document.createElement("button");b.setAttribute("aria-label","Ir para "+p.n);
    b.onclick=function(){tr.scrollTo({left:i*tr.clientWidth,behavior:"smooth"})};pt.appendChild(b);
  });
  function marca(){var i=Math.round(tr.scrollLeft/(tr.clientWidth||1));[].forEach.call(pt.children,function(b,k){b.setAttribute("aria-current",k===i)})}
  tr.addEventListener("scroll",marca);marca();
  bs[0].onclick=function(){tr.scrollBy({left:-tr.clientWidth,behavior:"smooth"})};
  bs[1].onclick=function(){tr.scrollBy({left:tr.clientWidth,behavior:"smooth"})};
  tr.addEventListener("keydown",function(e){if(e.key==="ArrowRight")tr.scrollBy({left:tr.clientWidth,behavior:"smooth"});if(e.key==="ArrowLeft")tr.scrollBy({left:-tr.clientWidth,behavior:"smooth"})});
}
carrossel("car-importados",IMPORTADOS);
carrossel("car-arabes",ARABES,"ar");

// ===== PREÇOS DE RESERVA =====
// Usados só se a função do Netlify não responder. Os preços oficiais ficam em netlify/functions/precos.json
var PRECOS={"212 VIP Black": 349,"Good Girl": 349,"Toy Boy": 349,"Le Male Le Parfum": 349,"Million Gold For Her": 349,"Scandal": 349,"Scandal Pour Homme": 349,"Paradoxe": 349,"Fame": 349,"Phantom": 349,"212 VIP Men": 349,"212 VIP Rosé": 349,"Fakhar Lattafa Black": 229,"Asad (Tradicional)": 229,"9 PM": 229,"Asad Elixir": 229,"Vulcan Feu": 229,"Liquid Brun": 229,"Club de Nuit Intense Man": 229,"Club de Nuit Iconic": 229,"Club de Nuit Urban Man Elixir": 229};
var PRECO_PADRAO=0;
// ===== PAGAMENTO =====
// O pagamento é criado pela função do Netlify (netlify/functions/checkout.js).
// Se ela falhar, o pedido vai para o WhatsApp do atendente. Link fixo opcional para mostrar após o pedido:
var LINK_PAGAMENTO="";
var INSTAGRAM_URL="https://www.instagram.com/ebg_imports?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==";
document.querySelectorAll(".js-ig").forEach(function(a){a.href=INSTAGRAM_URL;a.target="_blank";a.rel="noopener"});

// ===== CARRINHO =====
var TODOS=IMPORTADOS.map(function(p){p.c="i";return p}).concat(ARABES.map(function(p){p.c="a";return p}));
var POR={};TODOS.forEach(function(p){p.k=p.m+"|"+p.n;p.pr=PRECOS[p.n]||PRECO_PADRAO;POR[p.k]=p});
var cart={};try{cart=JSON.parse(localStorage.getItem("ebg_cart")||"{}")}catch(e){cart={}}
var filtro="t",feito=null,dados={nome:"",cep:"",at:ATENDENTES[Math.floor(Math.random()*ATENDENTES.length)].id},tmr;
var elP=document.getElementById("prods"),elC=document.getElementById("carrinho"),fab=document.getElementById("fab"),nb=document.getElementById("nb"),toast=document.getElementById("toast");
function R(v){return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function salvar(){try{localStorage.setItem("ebg_cart",JSON.stringify(cart))}catch(e){}}
function itens(){return Object.keys(cart).filter(function(k){return POR[k]&&cart[k]>0})}
function total(){return itens().reduce(function(t,k){return t+POR[k].pr*cart[k]},0)}
function qtd(){return itens().reduce(function(t,k){return t+cart[k]},0)}
function aviso(m){toast.textContent=m;toast.classList.add("on");clearTimeout(tmr);tmr=setTimeout(function(){toast.classList.remove("on")},1700)}
function desenharProds(){elP.innerHTML=TODOS.filter(function(p){return filtro==="t"||p.c===filtro}).map(function(p){return '<div class="prod"><img src="'+p.foto+'" alt="'+p.n+'"><div><small>'+p.m+'</small><b>'+p.n+'</b><span class="pr">'+R(p.pr)+'</span><button type="button" class="btn js-add" data-k="'+p.k+'">Adicionar</button></div></div>'}).join("")}
function desenharCarrinho(){
  var a=document.getElementById("cnome");
  if(a){dados.nome=a.value;dados.cep=document.getElementById("ccep").value;var q=document.querySelector('input[name="at"]:checked');if(q)dados.at=q.value}
  if(feito){elC.innerHTML=feito;return}
  var ks=itens();
  if(!ks.length){elC.innerHTML='<h3>Seu carrinho</h3><p class="mut">Ainda vazio. Adicione perfumes para começar.</p>';return}
  elC.innerHTML='<h3>Seu carrinho</h3>'+ks.map(function(k){var p=POR[k];return '<div class="item"><div><b>'+p.n+'</b><br><small class="mut">'+p.m+' · '+R(p.pr)+'</small></div><div class="qtd"><button type="button" data-d="-1" data-k="'+k+'" aria-label="Diminuir">−</button><span>'+cart[k]+'</span><button type="button" data-d="1" data-k="'+k+'" aria-label="Aumentar">+</button></div></div>'}).join("")+
  '<div class="total"><span>Total</span><span>'+R(total())+'</span></div>'+
  '<label class="t" for="cnome">Seu nome</label><input type="text" id="cnome" autocomplete="name">'+
  '<label class="t" for="ccep">CEP ou cidade de entrega</label><input type="text" id="ccep" autocomplete="postal-code">'+
  '<label class="t">Quem vai te atender?</label><div class="pg">'+ATENDENTES.map(function(a){return '<label><input type="radio" name="at" value="'+a.id+'">'+a.nome+'</label>'}).join("")+'</div>'+
  '<button type="button" class="btn" id="fechar" style="width:100%;margin-top:18px">Finalizar pedido</button>'+
  '<p class="aviso">Você será levado ao Mercado Pago para pagar com Pix ou cartão. Depois do pagamento, combinamos a entrega pelo WhatsApp.</p>';
  document.getElementById("cnome").value=dados.nome;document.getElementById("ccep").value=dados.cep;
  [].forEach.call(document.querySelectorAll('input[name="at"]'),function(x){x.checked=(x.value===dados.at)});
}
function fabState(){var n=qtd();if(n&&(location.hash||"#inicio")!=="#compras"){fab.hidden=false;fab.textContent="Carrinho ("+n+") · "+R(total())}else fab.hidden=true}
function atualizar(){desenharCarrinho();nb.textContent=qtd()?" ("+qtd()+")":"";fabState()}
function fechar(){
  var inp=document.getElementById("cnome"),nome=(inp.value||"").trim();
  if(!nome){aviso("Informe seu nome para continuar");inp.focus();return}
  var cep=(document.getElementById("ccep").value||"").trim();
  var atv=document.querySelector('input[name="at"]:checked'),at=ATENDENTES.filter(function(x){return atv&&x.id===atv.value})[0]||ATENDENTES[0];
  var linhas=itens().map(function(k){var p=POR[k];return "• "+cart[k]+"x "+p.m+" "+p.n+" – "+R(p.pr*cart[k])});
  dados.nome=nome;dados.cep=cep;dados.at=at.id;
  try{localStorage.setItem("ebg_pedido",JSON.stringify({linhas:linhas,total:total(),nome:nome,at:at.id}))}catch(e){}
  elC.innerHTML='<h3>Gerando seu pagamento…</h3><p class="mut">Você será levado ao Mercado Pago para pagar com Pix ou cartão.</p>';
  fetch("/.netlify/functions/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({itens:itens().map(function(k){return {k:k,q:cart[k]}}),nome:nome,cep:cep,at:at.id})})
    .then(function(r){return r.json()})
    .then(function(d){if(d&&d.url){window.location.href=d.url}else{throw new Error("sem link")}})
    .catch(function(){feito=null;desenharCarrinho();aviso("Pagamento automático indisponível. Vamos finalizar pelo WhatsApp.");fecharWhats()});
}
function fecharWhats(){
  var nome=(document.getElementById("cnome").value||"").trim();
  if(!nome){aviso("Informe seu nome para continuar");document.getElementById("cnome").focus();return}
  var cep=(document.getElementById("ccep").value||"").trim();
  var linhas=itens().map(function(k){var p=POR[k];return "• "+cart[k]+"x "+p.m+" "+p.n+" – "+R(p.pr*cart[k])});
  var atv=document.querySelector('input[name="at"]:checked'),at=ATENDENTES.filter(function(x){return atv&&x.id===atv.value})[0]||ATENDENTES[0];var msg="Olá, "+at.nome+"! Quero fazer este pedido na EBG_IMPORTS:\n"+linhas.join("\n")+"\n\nTotal: "+R(total())+"\nNome: "+nome+(cep?"\nCEP/cidade: "+cep:"")+"\n\nPode me enviar o link de pagamento do Mercado Pago?";
  var url="https://wa.me/"+at.num+"?text="+encodeURIComponent(msg);
  window.open(url,"_blank","noopener");
  feito='<h3>Pedido pronto</h3><p>Abrimos o WhatsApp do '+at.nome+' com o resumo do pedido. Se não abriu, <a href="'+url+'" target="_blank" rel="noopener" style="color:var(--ouro)">toque aqui</a>.</p><ol class="como"><li>Envie a mensagem para o '+at.nome+'.</li><li>Receba o link do Mercado Pago e escolha Pix ou cartão ali.</li><li>Pague e envie o comprovante. Depois enviamos o código de rastreio.</li></ol>'+(LINK_PAGAMENTO?'<a class="btn" href="'+LINK_PAGAMENTO+'" target="_blank" rel="noopener" style="width:100%">Ir para o pagamento</a>':'')+'<button type="button" class="btn vazado" id="novo" style="width:100%;margin-top:12px">Fazer novo pedido</button>';
  desenharCarrinho();
}
document.addEventListener("click",function(e){
  var b=e.target.closest("[data-k]");
  if(b){var k=b.getAttribute("data-k");
    if(b.classList.contains("js-add")){cart[k]=(cart[k]||0)+1;aviso("Adicionado: "+POR[k].n)}
    else{cart[k]=(cart[k]||0)+parseInt(b.getAttribute("data-d"),10);if(cart[k]<=0)delete cart[k]}
    feito=null;salvar();atualizar();return}
  var f=e.target.closest("[data-f]");
  if(f){filtro=f.getAttribute("data-f");[].forEach.call(document.querySelectorAll("[data-f]"),function(x){x.setAttribute("aria-pressed",x===f)});desenharProds();return}
  if(e.target.id==="fechar")fechar();
  if(e.target.id==="novo"){cart={};feito=null;salvar();atualizar()}
});
window.addEventListener("hashchange",fabState);
// ===== Volta do Mercado Pago (?pagamento=sucesso | pendente | falha)
(function(){
  var st=new URLSearchParams(location.search).get("pagamento");if(!st)return;
  var ped=null;try{ped=JSON.parse(localStorage.getItem("ebg_pedido")||"null")}catch(e){}
  var at=(ped&&ATENDENTES.filter(function(x){return x.id===ped.at})[0])||ATENDENTES[0];
  history.replaceState(null,"",location.pathname+"#compras");
  if(st==="sucesso"||st==="pendente"){
    var ok=st==="sucesso";
    var msg="Olá, "+at.nome+"! "+(ok?"Acabei de pagar":"Iniciei o pagamento do")+" meu pedido pelo Mercado Pago:\n"+(ped?ped.linhas.join("\n")+"\n\nTotal: "+R(ped.total)+"\nNome: "+ped.nome:"")+"\n\nPodemos combinar a entrega?";
    cart={};salvar();
    feito='<h3>'+(ok?"Pagamento recebido!":"Pagamento em análise")+'</h3><p>'+(ok?"Obrigado pela compra!":"Assim que o Mercado Pago confirmar, seu pedido segue.")+' Avise o '+at.nome+' no WhatsApp para combinarmos a entrega.</p><a class="btn" href="https://wa.me/'+at.num+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener" style="width:100%">Avisar o '+at.nome+'</a><button type="button" class="btn vazado" id="novo" style="width:100%;margin-top:12px">Fazer novo pedido</button>';
  }else{aviso("Pagamento não concluído. Seu carrinho continua salvo.")}
})();
desenharProds();atualizar();
// Preços oficiais vêm do servidor (netlify/functions/precos.json), para a página e o pagamento nunca divergirem
fetch("/.netlify/functions/checkout").then(function(r){return r.json()}).then(function(d){
  if(d&&d.precos){TODOS.forEach(function(p){if(d.precos[p.k]!=null)p.pr=d.precos[p.k]});desenharProds();atualizar()}
}).catch(function(){});

// ===== MODAL: escolher com quem falar no WhatsApp (abre ao clicar em qualquer botão de WhatsApp)
var modal=document.getElementById("atend");
document.getElementById("atops").innerHTML=ATENDENTES.map(function(a){return '<a class="btn" href="https://wa.me/'+a.num+'?text='+a.txt+'" target="_blank" rel="noopener">Falar com o '+a.nome+'</a>'}).join("");
function abrirAtend(){modal.hidden=false;modal.querySelector(".btn").focus()}
function fecharAtend(){modal.hidden=true}
document.addEventListener("click",function(e){
  var w=e.target.closest(".js-wa");if(w){e.preventDefault();abrirAtend();return}
  if(e.target.id==="atend"||e.target.id==="fx")fecharAtend();
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")fecharAtend()});

// ===== ABAS (#inicio, #importados, #arabes, #compras, #como, #oferta, #duvidas) =====
var abas=[].slice.call(document.querySelectorAll(".aba")),links=document.querySelectorAll("nav a");
function ir(){
  var h=(location.hash||"#inicio").slice(1);if(!abas.some(function(a){return a.id===h}))h="inicio";
  abas.forEach(function(a){a.hidden=a.id!==h});
  links.forEach(function(l){if(l.getAttribute("href")==="#"+h)l.setAttribute("aria-current","page");else l.removeAttribute("aria-current")});
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",ir);ir();
