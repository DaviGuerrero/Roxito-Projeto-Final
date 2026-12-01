const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

const mobileMenu = window.matchMedia("(max-width: 760px)");
const pageParts = [document.querySelector("main"), document.querySelector(".footer"), document.querySelector(".announcement"), document.querySelector(".site-header .logo"), document.querySelector(".wa-float"), document.querySelector(".skip-link")];
function setMenu(open, restoreFocus = false) {
  open = open && mobileMenu.matches;
  navigation.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  document.body.classList.toggle("menu-open", open);
  navigation.inert = mobileMenu.matches && !open;
  pageParts.forEach(part => { if (part) part.inert = open; });
  if (restoreFocus) menuButton.focus({ preventScroll: true });
}
menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("open"), true));
navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", () => { if (!mobileMenu.matches) return; setMenu(false); const target = document.querySelector(link.hash); if (target) { target.tabIndex = -1; target.focus({preventScroll:true}); } }));
mobileMenu.addEventListener("change", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (!navigation.classList.contains("open")) return;
  if (event.key === "Escape") setMenu(false, true);
  if (event.key === "Tab") {
    const items = [menuButton, ...navigation.querySelectorAll("a")];
    if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
  }
});
setMenu(false);

document.querySelectorAll(".add-flavor").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector("#flavor").value = button.dataset.flavor;
    updatePrice();
    document.querySelector("#pedido").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.querySelector("#formFeedback").textContent =
      `${button.dataset.flavor} selecionado. Complete os detalhes do pedido.`;
    document.querySelector("#flavor").focus({ preventScroll: true });
  });
});

const orderForm = document.querySelector("#orderForm");

const feedback = document.querySelector("#formFeedback");

const quantityInput = document.querySelector('#quantity');
const minus = document.querySelector('#minusQty');
const plus = document.querySelector('#plusQty');
function updatePrice() {
  const data = new FormData(orderForm);
  const flavor = data.get('flavor');
  const unit = prices[flavor]?.[data.get('size')];
  const qty = Number(data.get('quantity'));
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= 30;
  document.querySelector('#orderFlavor').textContent = flavor;
  document.querySelector('#orderSize').textContent = `${data.get('size')} ml selecionados`;
  document.querySelector('#orderImage').src = images[flavor];
  document.querySelector('#unitPrice').textContent = unit ? money(unit) : '—';
  document.querySelector('#totalPrice').textContent = unit && valid ? money(unit * qty) : '—';
  minus.disabled = valid && qty <= 1; plus.disabled = valid && qty >= 30;
  
  delete feedback.dataset.state;
  feedback.textContent = 'Adicione cada escolha ao seu pedido.';
  document.querySelector('#addCart').disabled = !unit || !valid;
}
function changeQuantity(delta) { quantityInput.value = Math.max(1, Math.min(30, (Number(quantityInput.value) || 1) + delta)); updatePrice(); }
minus.addEventListener('click', () => changeQuantity(-1));
plus.addEventListener('click', () => changeQuantity(1));
orderForm.addEventListener('input', event => { if (event.target.id === 'notes') { saveCart([...cart.values()],event.target.value); return; } updatePrice(); });
updatePrice();

const cart = new Map();
const saved = loadCart();
for (const item of saved.items) cart.set(`${item.flavor}|${item.size}`,item);
document.querySelector("#notes").value = saved.notes;
const cartItems = document.querySelector('#cartItems');
const submitOrder = orderForm.querySelector('[type="submit"]');
const totalCart = () => [...cart.values()].reduce((sum, item) => sum + prices[item.flavor][item.size] * item.qty, 0);
function renderCart(focusKey, focusAction) {
  const persisted = saveCart([...cart.values()],document.querySelector("#notes").value);
  cartItems.replaceChildren();
  let focusTarget;
  if (!cart.size) { const empty = document.createElement('p'); empty.className = 'cart-empty'; empty.textContent = 'Seu pedido está vazio. Escolha um sabor e tamanho acima para começar.'; cartItems.append(empty); }
  for (const [key, item] of cart) {
    const row = document.createElement('div'); row.className = 'cart-item';
    const img = document.createElement('img'); img.src = images[item.flavor]; img.alt = ''; img.loading = "lazy"; img.decoding = "async"; 
    const info = document.createElement('div'); info.className = 'cart-info';
    const name = document.createElement('strong'); name.textContent = item.flavor;
    const details = document.createElement('small'); details.textContent = `${item.size} ml · ${money(prices[item.flavor][item.size])} cada`;
    const subtotal = document.createElement('strong'); subtotal.textContent = money(prices[item.flavor][item.size] * item.qty);
    const controls = document.createElement('div'); controls.className = 'cart-controls';
    const count = document.createElement('span'); count.textContent = item.qty;
    function control(label, action, title) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
      button.setAttribute('aria-label', `${title}: ${item.flavor}, ${item.size} ml`);
      button.disabled = action === 'plus' && item.qty >= MAX_QTY;
      button.addEventListener('click', () => {
        if (action === 'remove' || (action === 'minus' && item.qty === 1)) cart.delete(key);
        else item.qty += action === 'plus' ? 1 : -1;
        renderCart(key, action);
        feedback.textContent = 'Pedido atualizado.';
      });
      if (key === focusKey && action === focusAction) focusTarget = button;
      return button;
    }
    controls.append(control('−','minus','Diminuir'), count, control('+','plus','Aumentar'), control('Remover','remove','Remover'));
    info.append(name, details, subtotal, controls); row.append(img, info); cartItems.append(row);
  }
  const count = [...cart.values()].reduce((sum,item)=>sum+item.qty,0);
  document.querySelector('#cartCount').textContent = `(${count})`;
  const badge = document.querySelector('#navCartCount'); badge.textContent = count; badge.setAttribute('aria-label', `${count} unidades no pedido`);
  if (!persisted) feedback.textContent = 'O navegador não permitiu salvar o pedido.';

  document.querySelector('#cartTotal').textContent = money(totalCart());
  submitOrder.disabled = !cart.size || !persisted; 
  if (focusKey) ((focusTarget && !focusTarget.disabled ? focusTarget : null) || document.querySelector('#addCart')).focus({preventScroll:true});
}
document.querySelector('#addCart').addEventListener('click', () => {
  if (!quantityInput.reportValidity()) return;
  const data = new FormData(orderForm);
  const flavor = data.get('flavor'), size = data.get('size'), qty = Number(data.get('quantity'));
  if (!prices[flavor]?.[size] || !Number.isInteger(qty) || qty < 1 || qty > 30) return;
  const key = `${flavor}|${size}`;
  const existing = cart.get(key);
  if ((existing?.qty || 0) + qty > MAX_QTY) { feedback.dataset.state = "error"; feedback.textContent = "Limite de 30 unidades por sabor e tamanho. Ajuste a quantidade."; return; }
  if (existing) existing.qty += qty; else cart.set(key, {flavor,size,qty});
  renderCart(); feedback.textContent = `${qty} × ${flavor} (${size} ml) adicionado ao pedido!`;
  feedback.dataset.state = 'success';
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('#cartCount').animate?.([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:260});
});
renderCart();
orderForm.noValidate = true;
orderForm.addEventListener('submit', event => {
  event.preventDefault(); if (!cart.size) return;
  try { localStorage.setItem('roxito-cart', JSON.stringify({items:[...cart.values()],notes:document.querySelector('#notes').value.trim()})); location.href='checkout.html'; } catch { feedback.textContent='Não foi possível salvar o pedido. Permita o armazenamento local no navegador.'; }
});

document.querySelector("#year").textContent = new Date().getFullYear();

// GSAP + ScrollTrigger: animações suaves, respeitando a preferência de movimento reduzido.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (window.gsap && window.ScrollTrigger && !reduceMotion) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero-copy > *", {
    opacity: 0, y: 24, duration: 0.8, stagger: 0.1, ease: "power3.out"
  });
  gsap.from(".hero-photo", {
    opacity: 0, scale: 0.92, rotate: 0, duration: 1.1, ease: "power3.out", delay: 0.15
  });

  gsap.utils.toArray(".reveal").forEach(element => {
    if (element.closest(".hero")) return;
    ScrollTrigger.create({
      trigger: element, start: "top 95%", once: true,
      onEnter: () => gsap.fromTo(element, { opacity: 0.85, y: 8 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", clearProps: "opacity,transform" })
    });
  });
}
