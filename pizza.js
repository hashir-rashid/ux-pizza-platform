'use strict';

const sizes = {Small: 999, Medium: 1399, Large: 1749, 'Extra Large': 2049};
const crusts = ['Regular', 'Thin', 'Thick', 'Gluten-free'];
const toppings = ['Pepperoni', 'Mushrooms', 'Green peppers', 'Extra cheese', 'Olives'];
const sides = ['Whole', 'Left', 'Right'];
const money = cents => '$' + (cents / 100).toFixed(2);
const fresh = () => ({size: '', crust: '', left: [], right: [], qty: 1});
const catalogue = [
  {name: 'Pepperoni Classic', size: 'Large', crust: 'Regular', extras: ['Pepperoni'], colour: 'tomato'},
  {name: 'Garden Slice', size: 'Medium', crust: 'Thin', extras: ['Mushrooms', 'Green peppers', 'Olives'], colour: 'pesto'},
  {name: 'Double Melt', size: 'Medium', crust: 'Thick', extras: ['Extra cheese', 'Pepperoni'], colour: 'squash'}
];
function housePizza(recipe) {
  return {...fresh(), size: recipe.size, crust: recipe.crust, left: [...recipe.extras], right: [...recipe.extras]};
}
function copyPizza(p) {
  return {...p, left: [...p.left], right: [...p.right]};
}
function unitPrice(p) {
  return p.size ? sizes[p.size] + 75 * (p.left.length + p.right.length) : 0;
}
function totals(items, delivery) {
  const subtotal = items.reduce((sum, p) => sum + unitPrice(p) * p.qty, 0);
  const fee = delivery && subtotal ? 350 : 0;
  const tax = Math.round((subtotal + fee) * 13 / 100);
  return {subtotal, fee, tax, total: subtotal + fee + tax};
}
function selected(p, name, side) {
  if (side === 'Left') return p.left.includes(name);
  if (side === 'Right') return p.right.includes(name);
  return p.left.includes(name) && p.right.includes(name);
}
function setTopping(p, name, side, add) {
  const halves = side === 'Whole' ? ['left', 'right'] : [side.toLowerCase()];
  for (const half of halves) {
    const list = new Set(p[half]);
    if (add) list.add(name);
    else list.delete(name);
    p[half] = [...list];
  }
}
function describeToppings(p) {
  const whole = toppings.filter(name => selected(p, name, 'Whole'));
  const left = p.left.filter(name => !whole.includes(name));
  const right = p.right.filter(name => !whole.includes(name));
  return [...whole, left.length && 'Left: ' + left.join(', '), right.length && 'Right: ' + right.join(', ')].filter(Boolean).join(' · ') || 'Classic cheese';
}
function make(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function action(label, handler, className) {
  const b = make('button', label, className);
  b.type = 'button';
  b.onclick = handler;
  return b;
}
// Stable positions keep ingredients still while customers compare the two halves.
function drawPizza(p) {
  const pie = make('div', undefined, 'pie');
  pie.dataset.crust = p.crust;
  pie.setAttribute('aria-hidden', 'true');
  for (const half of ['left', 'right']) {
    const side = make('div', undefined, 'pie-half ' + half);
    for (const name of p[half]) {
      const k = toppings.indexOf(name);
      for (let i = 0; i < 4; i++) {
        const angle = ((i * 47 + k * 32 + (half === 'left' ? 19 : 0)) % 148 + 16) * Math.PI / 180;
        const radius = [33, 20, 38, 28][(i + k) % 4];
        const x = Math.sin(angle) * radius * (half === 'left' ? -1 : 1);
        const mark = make('i', undefined, 'ingredient ingredient-' + k);
        mark.style.left = (50 + x) + '%';
        mark.style.top = (50 + Math.cos(angle) * radius) + '%';
        mark.style.setProperty('--angle', (i * 51 + k * 13) + 'deg');
        side.append(mark);
      }
    }
    pie.append(side);
  }
  if (p.left.some(n => !p.right.includes(n)) || p.right.some(n => !p.left.includes(n))) pie.classList.add('split');
  return pie;
}
