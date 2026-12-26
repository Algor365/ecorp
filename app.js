const $ = selector => document.querySelector(selector);
const menu = $('#menu');
function toggleMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(!$('#nav').classList.contains('open'));
$('#nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false);
});

const features = [
  ['Confira o caixa do dia','Registre vendas e despesas ao longo do expediente. No fechamento, confira quanto deve haver na gaveta.',[['Abertura','R$ 150,00'],['Vendas em dinheiro','R$ 830,00'],['Despesas','− R$ 50,00'],['Saldo esperado','R$ 930,00']]],
  ['Saiba o que repor','Acompanhe entradas e saídas por produto. Em uma padaria, por exemplo, você pode conferir quantos pacotes de café ainda estão disponíveis.',[['Café • 500 g','24 un.'],['Entrada','+ 12 un.'],['Vendas','− 8 un.'],['Disponível','28 un.']]],
  ['Compare suas vendas','Escolha quais números acompanhar. Veja o movimento por período e descubra o valor médio de cada venda.',[['Período','Hoje'],['Vendas','48'],['Faturamento','R$ 1.200,00'],['Ticket médio','R$ 25,00']]]
];
const tabs = document.querySelectorAll('#solucoes .tabs button');
function select(index) {
  const [title, description, rows] = features[index];
  tabs.forEach((tab,i) => tab.setAttribute('aria-pressed', i === index));
  $('.panel h3').textContent = title;
  $('.panel p').textContent = description;
  $('#sample').innerHTML = '<small>Exemplo ilustrativo</small>' + rows.map(([label,value]) => '<div class="row">'+label+'<b>'+value+'</b></div>').join('');
}
tabs.forEach((tab,i) => tab.onclick = () => select(i));
select(0);

const products = [['Espresso',6],['Pão de queijo',5],['Cappuccino',10]];
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const counts = products.map(() => 0);
const dialog = $('dialog');
const finish = $('#finish');
let completed = false;
const stock = [12, 3, 2];
const balances = [];
function showStock(active) {
  $('#stock').hidden = !active;
  $('#sales').hidden = active;
  $('#stockTab').setAttribute('aria-pressed', active);
  $('#salesTab').setAttribute('aria-pressed', !active);
  update();
}
$('#stockTab').onclick = () => showStock(true);
$('#salesTab').onclick = () => showStock(false);
products.forEach(([name,price],i) => {
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = '<span>'+name+' · '+money(price)+'</span><button aria-label="Remover '+name+'">−</button><b>0</b><button aria-label="Adicionar '+name+'">+</button>';
  row.querySelectorAll('button').forEach((button,j) => button.onclick = () => {
    counts[i] += j ? 1 : -1;
    update();
  });
  $('#items').append(row);

  const balance = document.createElement('div');
  balance.className = 'row';
  balance.innerHTML = '<span>'+name+'<strong></strong></span><b></b><button aria-label="Repor 5 unidades de '+name+'">+5</button>';
  balance.querySelector('button').onclick = () => {
    stock[i] += 5;
    $('#movement').textContent = name+' · Entrada de 5 unidades.';
    update();
  };
  balances.push(balance);
  $('#balances').append(balance);
});
function update() {
  const sum = counts.reduce((total,n,i) => total+n*products[i][1],0);
  document.querySelectorAll('#items .row').forEach((row,i) => {
    row.querySelector('b').textContent = counts[i];
    row.querySelector('button').disabled = !counts[i];
    row.lastElementChild.disabled = counts[i] >= stock[i];
    row.lastElementChild.textContent = stock[i] ? '+' : 'Esgotado';
    balances[i].querySelector('b').textContent = stock[i]+' un.';
    balances[i].querySelector('strong').textContent = !stock[i] ? 'Esgotado' : stock[i] <= 2 ? 'Estoque baixo' : '';
  });
  $('#items').hidden = completed;
  $('#title').textContent = completed ? 'Venda simulada com sucesso' : 'Caixa da cafeteria';
  if (!$('#stock').hidden) $('#title').textContent = 'Estoque da cafeteria';
  $('#hint').textContent = completed ? 'Estoque atualizado. Confira os saldos na aba Estoque.' : 'Selecione os itens de uma venda fictícia.';
  $('#total').textContent = 'Total '+money(sum);
  finish.disabled = !sum;
  finish.textContent = completed ? 'Nova venda' : 'Finalizar venda';
}
function reset() {
  completed = false;
  counts.fill(0);
  update();
}
finish.onclick = () => {
  if (completed) return reset();
  counts.forEach((qty,i) => { stock[i] -= qty; });
  $('#movement').textContent = 'Última venda · '+counts.map((qty,i) => qty ? products[i][0]+' −'+qty : '').filter(Boolean).join(', ');
  completed = true;
  update();
};
$('#demo').onclick = () => { reset(); showStock(false); dialog.showModal(); };
$('#close').onclick = () => dialog.close();
