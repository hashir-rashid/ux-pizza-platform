'use strict';

const el = id => document.getElementById(id);
const steps = {
  type: ['Welcome! Would you like pickup or delivery?', ['Pickup', 'Delivery']],
  address: ['What street address should we use for this demo delivery?', []],
  contact: ['Add a Canadian postal code and a 10-digit phone number for the driver.', []],
  size: ['What size pizza would you like?', Object.keys(sizes)],
  crust: ['Choose your crust.', crusts],
  toppings: ['Pick a topping for the whole pizza or choose a half. Tap a selected topping to remove it.', [...toppings, 'Done']],
  quantity: ['How many of this pizza would you like?', ['1', '2', '3']],
  next: ['Your pizza is on the ticket. Add another or review your order?', ['Review order', 'Add another pizza']],
  review: ['Check the ticket. You can edit a pizza, split the bill, or continue to payment.', ['Choose payment', 'Add another pizza']],
  payment: ['How would you like to pay for this demo order?', ['Cash', 'Card in person', 'Online card (demo)']],
  confirm: ['Ready to place this demo order?', ['Confirm order', 'Review order']],
  complete: ['Your demo order is confirmed.', ['Start new order', 'Modify order', 'Cancel order']],
  cancel: ['Cancel this demo order?', ['Yes, cancel', 'Keep order']],
  cancelled: ['Order cancelled.', ['Start new order']]
};
const editableStages = ['next', 'review', 'payment', 'confirm'];
const recipeKey = 'slicebot-recipes-v1';
let order, pizzas, index, stage, reference, side, editing, pendingRecipe, saveTarget;
let saved = readRecipes();
let noticeTimer;
const current = () => pizzas[index];
const totalPrice = () => totals(pizzas, order.type === 'Delivery');
const pizzaStage = () => !current().size ? 'size' : !current().crust ? 'crust' : 'toppings';

function validRecipe(entry) {
  const p = entry?.pizza;
  return typeof entry?.name === 'string' && entry.name.trim() && p && Object.hasOwn(sizes, p.size) &&
    crusts.includes(p.crust) && [p.left, p.right].every(list => Array.isArray(list) &&
      new Set(list).size === list.length && list.every(name => toppings.includes(name)));
}
function readRecipes() {
  try {
    const entries = JSON.parse(localStorage.getItem(recipeKey) || '[]');
    return Array.isArray(entries) ? entries.filter(validRecipe) : [];
  } catch { return []; }
}
function persistRecipes() {
  el('box-count').textContent = saved.length;
  try { localStorage.setItem(recipeKey, JSON.stringify(saved)); return true; }
  catch { return false; }
}
function notify(text) {
  clearTimeout(noticeTimer);
  el('notice').textContent = text;
  noticeTimer = setTimeout(() => { el('notice').textContent = ''; }, 3500);
}
function bubble(message, user = false) {
  const chat = el('chat');
  chat.append(make('p', message, user ? 'bubble user' : 'bubble'));
  chat.scrollTop = chat.scrollHeight;
  if (!user) audioControls.reply(message);
}
function show(next, message = steps[next][0]) {
  stage = next;
  bubble(message);
  paintControls();
  render();
}
function start() {
  order = {type: '', address: '', postal: '', phone: '', pay: ''};
  pizzas = [fresh()];
  index = 0;
  side = 'Whole';
  reference = '';
  editing = false;
  el('guests').value = '1';
  el('message').value = '';
  el('chat').replaceChildren();
  show('type');
}
function paintControls() {
  const picker = el('side-picker');
  picker.hidden = stage !== 'toppings';
  picker.replaceChildren(...sides.map(value => {
    const b = action(value === 'Whole' ? 'Whole pizza' : value + ' half', () => {
      side = value;
      paintControls();
      picker.children[sides.indexOf(value)].focus();
    });
    b.setAttribute('aria-pressed', String(side === value));
    return b;
  }));
  const options = steps[stage][1].map(label => {
    if (stage === 'toppings' && toppings.includes(label)) {
      const on = selected(current(), label, side);
      const b = action(label, () => {
        audioControls.stopListening();
        setTopping(current(), label, side, !on);
        const where = side === 'Whole' ? 'whole pizza' : side.toLowerCase() + ' half';
        bubble(label + (on ? ' removed from the ' : ' added to the ') + where + '.');
        paintControls();
        render();
        el('choices').querySelectorAll('button')[toppings.indexOf(label)].focus();
      });
      b.setAttribute('aria-pressed', String(on));
      return b;
    }
    const text = stage === 'size' ? label + ' · ' + money(sizes[label]) : label;
    return action(text, () => submit(label), ['Done','Review order','Choose payment','Confirm order'].includes(label) ? 'primary' : '');
  });
  el('choices').replaceChildren(...options);
  if (stage === 'toppings') {
    el('choices').prepend(make('small', side === 'Whole' ? '$1.50 per whole topping' : '$0.75 per half topping', 'placement-price'));
  }
}
function beginEdit(i) {
  audioControls.stopListening();
  index = i;
  editing = true;
  side = 'Whole';
  show('size', 'Editing pizza ' + (i + 1) + '. Choose its size. Your existing toppings will carry over.');
  el('counter').focus();
}
function addPizza() {
  index = pizzas.push(fresh()) - 1;
  editing = false;
  side = 'Whole';
  show('size');
}
function row(label, value, className = '') {
  const line = make('div', undefined, 'ticket-line ' + className);
  line.append(make('span', label), make('span', value, 'money'));
  return line;
}
function render() {
  const p = current();
  const count = pizzas.reduce((sum, item) => sum + (item.size ? item.qty : 0), 0);
  const finished = ['complete','cancel','cancelled'].includes(stage);
  el('count').textContent = finished ? 0 : count;
  el('status').textContent = ({complete: 'Order confirmed', cancelled: 'Order cancelled', toppings: 'At the topping station'})[stage] || 'At the counter';
  el('ticket-heading').textContent = stage === 'complete' ? 'Final receipt' : stage === 'cancelled' ? 'Cancelled ticket' : 'Order ticket';
  el('ticket-mode').textContent = order.type || 'Demo';
  el('mobile-build').hidden = stage !== 'toppings';
  if (stage === 'toppings') {
    el('mobile-pie').replaceChildren(drawPizza(p));
    el('mobile-description').textContent = p.size + ' · ' + money(unitPrice(p));
    el('mobile-ticket').textContent = 'View ticket';
  }
  const board = el('preview');
  board.style.setProperty('--scale', ({Small: .76, Medium: .85, Large: .94, 'Extra Large': 1})[p.size] || .94);
  board.replaceChildren(drawPizza(p.size ? p : housePizza(catalogue[0])));
  el('caption').textContent = p.size ? 'Pizza ' + (index + 1) + ' · ' + [p.size, p.crust && p.crust + ' crust'].filter(Boolean).join(' · ') : 'House sample · Pepperoni Classic';
  const phase = ['type','address','contact'].includes(stage) ? 0 :
    ['size','crust','toppings','quantity','next'].includes(stage) ? 1 : ['review','payment'].includes(stage) ? 2 : 3;
  Array.from(el('progress').children).forEach((step, i) => {
    step.classList.toggle('past', i < phase);
    if (i === phase) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
  const summary = el('summary');
  summary.replaceChildren();
  if (finished) {
    summary.append(make('p', stage === 'cancelled' ? 'Cancelled · ' + reference :
      reference + ' · Estimated ' + order.type.toLowerCase() + ' in ' + (order.type === 'Delivery' ? '30–35' : '15–20') + ' minutes', 'delivery-info'));
  }
  const delivery = [order.address, order.postal, order.phone].filter(Boolean).join(' · ');
  if (delivery) summary.append(make('p', delivery, 'details delivery-info'));
  if (!count) summary.append(make('p', 'Your ticket is empty. Pick a recipe or start with SliceBot.', 'empty'));
  pizzas.forEach((item, i) => {
    if (!item.size) return;
    const card = make('div', undefined, 'ticket');
    const line = make('div', undefined, 'ticket-line');
    line.append(make('strong', item.qty + ' × ' + item.size + ' pizza'), make('b', money(unitPrice(item) * item.qty)));
    card.append(line, make('p', [item.crust && item.crust + ' crust', describeToppings(item)].filter(Boolean).join(' · '), 'details'));
    const tools = make('div', undefined, 'ticket-tools');
    if (editableStages.includes(stage)) {
      tools.append(action('Edit', () => beginEdit(i)));
      if (pizzas.length > 1) tools.append(action('Remove', () => {
        pizzas.splice(i, 1);
        index = Math.min(index - Number(i < index), pizzas.length - 1);
        show('review', 'Pizza removed. Review the updated ticket.');
      }));
    }
    if (item.crust && stage !== 'cancelled') tools.append(action('Save recipe', () => openSave(item)));
    if (tools.children.length) card.append(tools);
    summary.append(card);
  });
  const amounts = totalPrice();
  const charges = make('div', undefined, 'amounts');
  charges.append(row('Subtotal', money(amounts.subtotal)));
  if (amounts.fee) charges.append(row('Delivery', money(amounts.fee)));
  charges.append(row('HST (13%)', money(amounts.tax)), row('Total', money(amounts.total), 'total'));
  summary.append(charges);
  if (order.pay) summary.append(make('small', 'Payment · ' + order.pay));
  el('splitter').hidden = !count || stage === 'cancelled';
  updateShares();
  el('print').hidden = stage !== 'complete';
}
function updateShares() {
  const people = Number(el('guests').value) || 1;
  const total = totalPrice().total;
  const low = Math.floor(total / people);
  const remainder = total % people;
  const share = (n, cents) => n + (n === 1 ? ' person pays ' : ' people pay ') + money(cents);
  el('shares').textContent = people === 1 ? '' : remainder ?
    share(remainder, low + 1) + ' · ' + share(people - remainder, low) : money(low) + ' per person';
}
function openSave(p) {
  saveTarget = copyPizza(p);
  saveTarget.qty = 1;
  el('recipe-name').value = '';
  el('recipe-name').setCustomValidity('');
  el('save-dialog').showModal();
  el('recipe-name').focus();
}
function canApplyRecipe() {
  return ['type','size','next','review'].includes(stage) && !editing;
}
function showRecipe(name, p) {
  pendingRecipe = copyPizza(p);
  const detail = el('recipe-detail');
  const title = make('h2', name);
  title.id = 'recipe-title';
  detail.replaceChildren(drawPizza(p), title, make('p', p.size + ' · ' + p.crust + ' crust · ' + money(unitPrice(p))), make('p', describeToppings(p), 'muted'));
  el('use-recipe').disabled = !canApplyRecipe();
  el('use-recipe').textContent = ['next','review'].includes(stage) ? 'Add this pizza' : 'Use this recipe';
  if (!canApplyRecipe()) detail.append(make('p', ['complete','cancel','cancelled'].includes(stage) ?
    'Start a new order to use this recipe.' : 'Finish the current step and add another pizza to use this recipe.', 'muted'));
  el('recipe-dialog').showModal();
}
function renderBox() {
  const list = el('box-list');
  list.replaceChildren();
  if (!saved.length) list.append(make('p', 'Your saved pizzas will appear here. Choose Save recipe on a ticket to keep a favourite.'));
  saved.forEach((entry, i) => {
    const item = make('div', undefined, 'saved-item');
    const actions = make('div', undefined, 'recipe-actions');
    actions.append(action('View recipe', () => {
      el('box-dialog').close();
      showRecipe(entry.name, entry.pizza);
    }), action('Delete', () => {
      saved.splice(i, 1);
      const persisted = persistRecipes();
      renderBox();
      if (!persisted) list.append(make('p', 'This change applies to this session only.'));
    }));
    item.append(make('h3', entry.name), make('p', entry.pizza.size + ' · ' + describeToppings(entry.pizza), 'details'), actions);
    list.append(item);
  });
}
function applyRecipe() {
  if (!canApplyRecipe()) return;
  if (['next','review'].includes(stage)) index = pizzas.push(fresh()) - 1;
  pizzas[index] = copyPizza(pendingRecipe);
  pizzas[index].qty = 1;
  side = 'Whole';
  audioControls.stopListening();
  el('recipe-dialog').close();
  if (order.type) show('toppings', 'Recipe added. Adjust either half, or choose Done to keep it.');
  else show('type', 'Recipe selected. Would you like pickup or delivery?');
  el('counter').focus();
}
function wordMatch(text, phrase) {
  return new RegExp('\\b' + phrase + '\\b', 'i').test(text);
}
function customize(text, defaultSide) {
  const p = current();
  const size = [...Object.keys(sizes)].reverse().find(name => wordMatch(text, name));
  const crust = crusts.find(name => wordMatch(text.replace(/gluten free/g, 'gluten-free'), name));
  if (size) p.size = size;
  if (crust) p.crust = crust;
  let changed = Boolean(size || crust);
  let adding = true;
  for (const part of text.split(/\b(remove|take off|without|no|add|with)\b/)) {
    if (['remove','take off','without','no','add','with'].includes(part)) {
      adding = ['add','with'].includes(part);
      continue;
    }
    for (const clause of part.split(/,|\band\b/)) {
      const placement = /\bleft\b/.test(clause) ? 'Left' : /\bright\b/.test(clause) ? 'Right' :
        /\bwhole\b/.test(clause) ? 'Whole' : defaultSide;
      for (const name of toppings) {
        const pattern = name.endsWith('s') ? name.slice(0, -1) + 's?' : name;
        if (wordMatch(clause, pattern)) {
          setTopping(p, name, placement, adding);
          changed = true;
        }
      }
    }
  }
  return changed;
}
function submit(raw) {
  const value = raw.trim();
  if (!value) return;
  const text = value.toLowerCase().replace(/[.!]+$/, '').trim();
  audioControls.stopListening();
  el('message').value = '';
  bubble(value, true);
  const retry = () => show(stage, 'Try one of the suggested replies. ' + steps[stage][0]);
  if (/\?$/.test(text) && /cost|price|how much/.test(text)) {
    const size = Object.keys(sizes).reverse().find(name => wordMatch(text, name));
    const answer = /total|order/.test(text) ? 'Your total is ' + money(totalPrice().total) + '.' :
      size && !/topping/.test(text) ? 'A ' + size.toLowerCase() + ' pizza starts at ' + money(sizes[size]) + '.' :
      'A whole-pizza topping is $1.50, or $0.75 on one half.';
    return show(stage, answer + ' ' + steps[stage][0]);
  }
  if (stage === 'type') {
    if (!/\b(pick\s?up|delivery)\b/.test(text)) return retry();
    order.type = wordMatch(text, 'delivery') ? 'Delivery' : 'Pickup';
    customize(text, 'Whole');
    return show(order.type === 'Delivery' ? 'address' : pizzaStage());
  }
  if (stage === 'address') {
    if (!/\d/.test(text) || !/[a-z]{2}/.test(text)) return show(stage, 'Include the street number and street name, for example 10 College Street.');
    order.address = value;
    return show('contact');
  }
  if (stage === 'contact') {
    const postal = value.match(/\b[a-z]\d[a-z] ?\d[a-z]\d\b/i);
    const phone = value.match(/(?<!\d)\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}(?!\d)/);
    if (postal) order.postal = postal[0].toUpperCase();
    if (phone) order.phone = phone[0];
    if (!order.postal || !order.phone) return show('contact', 'Please add ' + (!order.postal ? 'the postal code' : 'a 10-digit phone number') + '.');
    return show(pizzaStage());
  }
  if (stage === 'review' && /^(choose payment|everything looks good|looks good|checkout)$/.test(text)) return show('payment');
  if (['next','review'].includes(stage) && /^(add )?another pizza$/.test(text)) return addPizza();
  if (['size','crust','toppings','review'].includes(stage)) {
    if (stage === 'toppings' && /^(done|that['’]s all( for toppings)?|plain|no toppings)$/.test(text)) {
      if (['plain','no toppings'].includes(text)) { current().left = []; current().right = []; }
      return show('quantity');
    }
    if (stage === 'review' && pizzas.length > 1) return show('review', 'Choose Edit beside the pizza you want to change.');
    if (!customize(text, stage === 'toppings' ? side : 'Whole')) return retry();
    if (stage === 'review') return show('review', 'Ticket updated. Ready to choose a payment method?');
    if (stage === 'size' && editing && Object.keys(sizes).some(name => name.toLowerCase() === text)) return show('crust');
    return show(pizzaStage());
  }
  if (stage === 'quantity') {
    const words = {one: 1, two: 2, three: 3};
    const number = text.replace(/^just /, '');
    const qty = /^\d+$/.test(number) ? Number(number) : words[number];
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) return show('quantity', 'Choose a quantity from 1 to 99.');
    current().qty = qty;
    if (editing) { editing = false; return show('review', 'Pizza updated. Check your ticket before continuing.'); }
    return show('next');
  }
  if (stage === 'next') return /review|checkout|everything/.test(text) ? show('review') : retry();
  if (stage === 'payment') {
    if (!/\b(cash|debit|card|credit)\b/.test(text)) return retry();
    order.pay = wordMatch(text, 'cash') ? 'Cash in person' : wordMatch(text, 'online') ? 'Simulated online card' : 'Card in person';
    return show('confirm', 'Your total is ' + money(totalPrice().total) + '. ' + steps.confirm[0]);
  }
  if (stage === 'confirm') {
    if (text === 'review order') return show('review');
    if (!/^(confirm order|yes,? place my order|place my order)$/.test(text)) return retry();
    reference ||= '#SL-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    return show('complete', 'Demo order ' + reference + ' confirmed. Estimated ' + order.type.toLowerCase() +
      ' in ' + (order.type === 'Delivery' ? '30–35' : '15–20') + ' minutes. Your receipt is ready.');
  }
  if (['complete','cancelled'].includes(stage) && text === 'start new order') return start();
  if (stage === 'complete' && text === 'modify order') return show('review');
  if (stage === 'complete' && text === 'cancel order') return show('cancel');
  if (stage === 'cancel' && text === 'yes, cancel') return show('cancelled');
  if (stage === 'cancel' && text === 'keep order') return show('complete', 'Order ' + reference + ' is confirmed.');
  retry();
}

for (const recipe of catalogue) {
  const pizza = housePizza(recipe);
  const card = action('', () => showRecipe(recipe.name, pizza), 'house-card ' + recipe.colour);
  card.append(make('strong', recipe.name), make('small', recipe.size + ' · ' + recipe.crust + ' crust'),
    make('span', money(unitPrice(pizza)), 'menu-price'), drawPizza(pizza));
  el('house-cards').append(card);
}
for (let n = 1; n <= 12; n++) {
  const option = make('option', n + (n === 1 ? ' person' : ' people'));
  option.value = String(n);
  el('guests').append(option);
}
el('guests').onchange = updateShares;
el('open-box').onclick = () => { renderBox(); el('box-dialog').showModal(); };
el('box-count').textContent = saved.length;
el('use-recipe').onclick = applyRecipe;
el('recipe-name').oninput = () => el('recipe-name').setCustomValidity('');
el('save-form').onsubmit = event => {
  event.preventDefault();
  const input = el('recipe-name');
  const name = input.value.trim();
  if (!name || saved.some(entry => entry.name.toLowerCase() === name.toLowerCase())) {
    input.setCustomValidity(name ? 'Choose a different name for this recipe.' : 'Enter a recipe name.');
    input.reportValidity();
    return;
  }
  saved.push({name, pizza: saveTarget});
  const persisted = persistRecipes();
  el('save-dialog').close();
  notify(persisted ? 'Saved to your recipe box.' : 'Saved for this session. Browser storage is unavailable.');
};
el('composer').onsubmit = event => { event.preventDefault(); submit(el('message').value); };
el('help').onclick = () => el('help-dialog').showModal();
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
el('print').onclick = () => window.print();
start();
