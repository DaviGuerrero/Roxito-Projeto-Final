"use strict";
const saved = loadCart();
const items = saved.items;
const form = document.querySelector('#checkoutForm');
const feedback = document.querySelector('#checkoutFeedback');
const total = () => items.reduce((sum,i) => sum + prices[i.flavor][i.size]*i.qty,0);
function render(focusIndex, action) {
  const list = document.querySelector('#checkoutItems');
  list.replaceChildren();
  document.querySelector("#whatsappFallback").hidden = true;
  document.querySelector("#checkoutCount").textContent = `${items.reduce((n,i)=>n+i.qty,0)} unidades no pedido`;
  let focusTarget;
  items.forEach((i,index) => {
    const row = document.createElement('div'); row.className = 'checkout-item';
    const img = document.createElement('img'); img.src=images[i.flavor]; img.alt=''; img.loading='lazy'; img.decoding='async';
    const info=document.createElement('div');
    const name=document.createElement('strong'); name.textContent=i.flavor;
    const size=document.createElement('small'); size.textContent=`${i.size} ml · ${money(prices[i.flavor][i.size])} cada`;
    const controls=document.createElement('div'); controls.className='checkout-qty';
    const count=document.createElement('span'); count.textContent=i.qty;
    function control(label,kind,title) {
      const b=document.createElement('button'); b.type='button'; b.textContent=label;
      b.setAttribute('aria-label',`${title}: ${i.flavor}, ${i.size} ml`);
      b.disabled=(kind==='plus' && i.qty>=MAX_QTY)||(kind==='minus' && i.qty===1);
      b.addEventListener('click',()=>{
        if(kind==='remove') items.splice(index,1); else i.qty+=kind==='plus'?1:-1;
        const ok=saveCart(items,saved.notes); render(index,kind);
        feedback.textContent=ok?'Pedido atualizado.':'Pedido atualizado nesta página, mas não foi possível salvar no navegador.';
      });
      if(index===focusIndex && kind===action && !b.disabled) focusTarget=b;
      return b;
    }
    controls.append(control('−','minus','Diminuir'),count,control('+','plus','Aumentar'),control('Remover','remove','Remover'));
    info.append(name,size,controls);
    const price=document.createElement('strong'); price.textContent=money(prices[i.flavor][i.size]*i.qty);
    row.append(img,info,price); list.append(row);
  });
  if(!items.length) list.textContent='Seu pedido está vazio. Volte para escolher os sabores.';
  document.querySelector('#subtotal').textContent=money(total());
  document.querySelector('#checkoutTotal').textContent=money(total());
  form.querySelector('button[type=submit]').disabled=!items.length;
  document.querySelector('#checkoutNotes').textContent=saved.notes?'Observações: '+saved.notes:'';
  if(focusIndex!==undefined) (focusTarget || list.querySelector('button:not(:disabled)') || document.querySelector('.checkout-summary a')).focus({preventScroll:true});
}
render();
document.querySelector('#year').textContent=new Date().getFullYear();
form.addEventListener('input',e=>{e.target.setCustomValidity?.(''); document.querySelector('#whatsappFallback').hidden=true; feedback.textContent='';});
form.addEventListener('invalid',e=>{feedback.textContent='Confira os campos obrigatórios e corrija os dados indicados.';},true);
form.addEventListener('submit',e=>{
  e.preventDefault(); if(!items.length)return;
  for(const input of form.querySelectorAll('input[required]:not([type=radio])')) {
    if(!input.value.trim()) {input.setCustomValidity('Preencha este campo.');input.reportValidity();return;}
  }
  const phone=form.elements.telefone;
  if(!/^(?:55)?[1-9]{2}\d{8,9}$/.test(phone.value.replace(/\D/g,''))) {phone.setCustomValidity('Informe um telefone com DDD válido.');phone.reportValidity();return;}
  const d=new FormData(form); const get=k=>String(d.get(k)||'').trim();
  const msg=['Olá! Quero fazer um pedido na ROXITO 💜',...items.map(i=>`${i.qty} × ${i.flavor} — ${i.size} ml — ${money(prices[i.flavor][i.size]*i.qty)}`),`Total dos produtos: ${money(total())}`,`Nome: ${get('nome')}`,`Telefone: ${get('telefone')}`,get('email')?`E-mail: ${get('email')}`:'',`Entrega: ${get('endereco')}, ${get('numero')} — ${get('bairro')} — ${get('cidade')} — CEP ${get('cep')}`,get('complemento')?`Complemento: ${get('complemento')}`:'',`Pagamento preferido: ${get('pagamento')}`,saved.notes?`Observações: ${saved.notes}`:'','Por favor, confirme a entrega e o valor final.'].filter(Boolean).join('\n');
  const url='https://wa.me/5511987414743?text='+encodeURIComponent(msg);
  const link=document.querySelector('#whatsappFallback'); link.href=url; link.hidden=false;
  feedback.textContent='Confira e envie a mensagem no WhatsApp. O pedido ainda não foi confirmado.';
  window.open(url,'_blank','noopener,noreferrer');
  link.focus({preventScroll:true});
});
