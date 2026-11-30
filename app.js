'use strict';
const el = id => document.getElementById(id);
const sizes = {'Small':999,'Medium':1399,'Large':1749,'Extra Large':2049};
const crusts = ['Regular','Thin','Thick','Gluten-free'];
const toppings = ['Pepperoni','Mushrooms','Green peppers','Extra cheese','Olives'];
const money = cents => '$' + (cents / 100).toFixed(2);
const fresh = () => ({size:'',crust:'',toppings:[],qty:1});
let order, pizzas, index, stage, reference;
const pizza = () => pizzas[index];
const price = p => p.size ? ((sizes[p.size] + p.toppings.length * 150) * p.qty) : 0;
function node(tag, value, cls) {
  const n = document.createElement(tag);
  n.textContent = value;
  if (cls) n.className = cls;
  return n;
}
function button(label, action) {
  const b = node('button', label);
  b.onclick = action;
  return b;
}
function bubble(message, user=false) {
  const chat = el('chat');
  chat.append(node('p',message,user?'bubble user':'bubble'));
  chat.scrollTop = chat.scrollHeight;
}
const steps = {
  type:['Hi, I’m SliceBot! Would you like your pizza for pickup or delivery?',['Pickup','Delivery']],
  address:['Where should we deliver? Enter a street number and street name.',[]],
  contact:['Please add a Canadian postal code and a 10-digit phone number for the driver.',[]],
  size:['What size pizza would you like?',Object.keys(sizes)],
  crust:['Which crust would you like?',crusts],
  toppings:['Choose toppings, or say “done.” Each topping is $1.50.',[...toppings,'Done']],
  quantity:['How many of this pizza would you like?',['1','2','3']],
  next:['Your pizza is on the ticket. Anything else?',['Add another pizza','Review order']],
  review:['Review your ticket. You can edit any pizza before choosing payment.',['Choose payment']],
  payment:['How would you like to pay?',['Cash','Card in person','Online card (demo)']],
  confirm:['Everything is ready. Shall I place this demo order?',['Confirm order','Review order']],
  complete:['',['Start new order','Modify order','Cancel order']],
  cancel:['Cancel this demo order?',['Yes, cancel','Keep order']],
  cancelled:['Order cancelled.',['Start new order']]
};
const recipes = {
  'Pepperoni classic': ['Large','Regular','Pepperoni'],
  'Garden slice': ['Medium','Thin','Mushrooms','Green peppers','Olives']
};
function choicesFor(next) {
  const choices = steps[next][1].map(label => {
    const selected = next === 'toppings' && pizza().toppings.includes(label);
    const text = next === 'size' ? label + ' · ' + money(sizes[label]) : label;
    const b = button(text, () => submit(selected ? 'Remove ' + label : label));
    if (next === 'toppings' && toppings.includes(label)) b.setAttribute('aria-pressed', String(selected));
    return b;
  });
  if (next === 'size' && !pizza().size) {
    choices.push(node('p','Or start with a favourite','recipeLabel'));
    for (const [name,[size,crust,...extras]] of Object.entries(recipes)) {
      const b = button(name, () => submit([size,crust,...extras].join(', ')));
      b.className = 'recipe';
      b.append(node('small',size+' · '+crust+' crust · '+money(sizes[size]+extras.length*150)));
      choices.push(b);
    }
  }
  return choices;
}
const marks = ['pep','mush','green','cheese','olive'];
function preview() {
  const p = pizza();
  const sample = !p.size;
  const layers = sample ? ['Pepperoni','Green peppers','Olives'] : p.toppings;
  const pie = el('pie');
  pie.replaceChildren();
  pie.dataset.crust = p.crust;
  pie.style.setProperty('--scale', ({Small:.76,Medium:.84,Large:.93,'Extra Large':1}[p.size] || .93));
  for(const name of layers) {
    const k = toppings.indexOf(name);
    for(let i=0;i<7;i++) {
      const angle = (i*137.5+k*72)*Math.PI/180;
      const radius = 8+((i*11+k*7)%34);
      const mark = node('i','','ingredient '+marks[k]);
      mark.style.left = (50+radius*Math.cos(angle))+'%';
      mark.style.top = (50+radius*Math.sin(angle))+'%';
      mark.style.setProperty('--tilt',(i*23+k*17)+'deg');
      pie.append(mark);
    }
  }
  el('caption').textContent = sample ? 'Sample pizza' : 'Pizza '+(index+1)+' · '+p.size+(p.crust?' · '+p.crust+' crust':'');
  const current = ['type','address','contact'].includes(stage)?0:['size','crust','toppings','quantity','next'].includes(stage)?1:['review','payment'].includes(stage)?2:3;
  Array.from(el('progress').children).forEach((step,i)=>{
    step.className = i<current?'past':'';
    if(i===current) step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
  });
}
function show(next, prompt) {
  stage = next;
  bubble(prompt || steps[next][0]);
  el('choices').replaceChildren(...choicesFor(next));
  el('counter').classList.toggle('active',next !== 'type');
  el('status').textContent = '● ' + ({type:'Ready to order',complete:'Order confirmed',cancelled:'Order cancelled'}[next] || 'Ready to help');
  render();
}
function start() {
  order = {type:'',address:'',postal:'',phone:'',pay:''};
  pizzas = [fresh()]; index = 0; reference = '';
  el('chat').replaceChildren();
  show('type');
}
function render() {
  preview();
  const s = el('summary');
  s.replaceChildren();
  document.querySelector('.receiptHead h2').textContent = stage==='complete'?'Final receipt':'Your order';
  const count = pizzas.reduce((sum,p)=>sum+(p.size?p.qty:0),0);
  el('count').textContent = ['complete','cancelled'].includes(stage)?0:count;
  if (order.type) s.append(node('p',[order.type,order.address,order.postal,order.phone].filter(Boolean).join(' · '),'details'));
  if (!count) s.append(node('p','Your pizza will appear here as you build it.','empty'));
  pizzas.forEach((p,i)=>{
    if (!p.size) return;
    const block=node('div','','ticket'), row=node('div','','item');
    row.append(node('strong',p.qty+' × '+p.size+' pizza'),node('b',money(price(p))));
    block.append(row,node('div',[p.crust && p.crust+' crust',...p.toppings].filter(Boolean).join(' • '),'details'));
    if (['review','next','payment','confirm'].includes(stage)) block.append(button('Edit pizza '+(i+1),()=>{index=i;show('size','Editing pizza '+(i+1)+'. Choose its size.');}));
    s.append(block);
  });
  const subtotal=pizzas.reduce((v,p)=>v+price(p),0), fee=order.type==='Delivery'?350:0, tax=Math.round((subtotal+fee)*.13);
  for(const [label,value] of [['Subtotal',subtotal],...(fee?[['Delivery',fee]]:[]),['HST (13%)',tax],['Total',subtotal+fee+tax]]) {
    const row=node('div','',label==='Total'?'line total':'line');
    row.append(node('span',label),node('span',money(value)));s.append(row);
  }
  if(order.pay) s.append(node('small','Payment · '+order.pay));
}
function updatePizza(t) {
  const p=pizza();
  let changed=false;
  const size=[...Object.keys(sizes)].reverse().find(x=>t.includes(x.toLowerCase()));
  const crust=crusts.find(x=>t.replace(/gluten free/g,'gluten-free').includes(x.toLowerCase()));
  if(size){p.size=size;changed=true;}
  if(crust){p.crust=crust;changed=true;}
  let remove=false;
  for(const part of t.split(/\b(remove|take off|without|no|add|with)\b/)){
    if(['remove','take off','without','no','add','with'].includes(part)){remove=!['add','with'].includes(part);continue;}
    for(const top of toppings) if(part.includes(top.toLowerCase().replace(/s$/,''))){
      changed=true;
      if(remove) p.toppings=p.toppings.filter(x=>x!==top);
      else if(!p.toppings.includes(top)) p.toppings.push(top);
    }
  }
  return changed;
}
function submit(raw) {
  const value=raw.trim(); if(!value)return;
  const t=value.toLowerCase();
  bubble(value,true);el('message').value='';
  const retry=()=>show(stage,'I need a little more detail. '+steps[stage][0]);
  if(t.endsWith('?') && /cost|price|how much/.test(t)) return show(stage,'Toppings are $1.50 each. '+steps[stage][0]);
  if(stage==='type'){
    if(!/\b(pickup|delivery)\b/.test(t))return retry();
    order.type=t.includes('delivery')?'Delivery':'Pickup';
    updatePizza(t);
    return show(order.type==='Delivery'?'address':!pizza().size?'size':!pizza().crust?'crust':'toppings');
  }
  if(stage==='address'){
    if(!/\d/.test(t)||!/[a-z]{2}/i.test(t))return retry();
    order.address=value;return show('contact');
  }
  if(stage==='contact'){
    const postal=value.match(/\b[a-z]\d[a-z] ?\d[a-z]\d\b/i),phone=value.match(/\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}/);
    if(postal)order.postal=postal[0].toUpperCase();
    if(phone)order.phone=phone[0];
    if(!order.postal||!order.phone)return show('contact','I still need your '+(!order.postal?'postal code':'phone number')+'.');
    return show(!pizza().size?'size':!pizza().crust?'crust':'toppings');
  }
  if(['size','crust','toppings','review'].includes(stage)){
    if(stage==='review' && /payment|looks good|checkout/.test(t))return show('payment');
    if(stage==='toppings' && /^(plain|no toppings)$/.test(t)) pizza().toppings=[];
    if(stage==='toppings' && /\bdone\b|that's all|no toppings|plain/.test(t))return show('quantity');
    if(!updatePizza(t))return retry();
    if(stage==='size' && pizza().crust && Object.keys(sizes).some(x=>x.toLowerCase()===t))return show('crust');
    if(stage==='review')return show('review','Updated your pizza. Ready to choose payment?');
    return show(!pizza().size?'size':!pizza().crust?'crust':'toppings');
  }
  if(stage==='quantity'){
    const q=Number(t.match(/^(?:just )?(\d+)$/)?.[1]) || ({one:1,'just one':1,two:2,three:3}[t]);
    if(!Number.isSafeInteger(q)||q<1||q>99)return show(stage,'Choose a quantity from 1 to 99.');
    pizza().qty=q;return show('next');
  }
  if(stage==='next'){
    if(/another/.test(t)){index=pizzas.push(fresh())-1;return show('size');}
    if(/review|checkout|everything/.test(t))return show('review');
    return retry();
  }
  if(stage==='payment'){
    if(!/cash|card|debit|credit/.test(t))return retry();
    order.pay=t.includes('cash')?'Cash in person':t.includes('online')?'Simulated online card':'Card in person';
    return show('confirm');
  }
  if(stage==='confirm'){
    if(t.includes('review'))return show('review');
    if(!/^(confirm order|yes,? place my order|place my order)[.!]?$/.test(t))return retry();
    reference ||= '#SL-'+Math.random().toString(36).slice(2,8).toUpperCase();
    return show('complete','Order '+reference+' confirmed! Estimated '+order.type.toLowerCase()+' in '+(order.type==='Delivery'?'30–35':'15–20')+' minutes. This is a demo order.');
  }
  if(t==='start new order')return start();
  if(stage==='complete' && t==='modify order')return show('review');
  if(stage==='complete' && t==='cancel order')return show('cancel');
  if(stage==='cancel' && t==='yes, cancel')return show('cancelled');
  if(stage==='cancel' && t==='keep order')return show('complete','Order '+reference+' is confirmed.');
  return show(stage,'Use the options below to manage your order.');
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();submit(el('message').value);};
el('help').onclick=()=>document.querySelector('dialog').showModal();
el('close').onclick=()=>document.querySelector('dialog').close();
const Speech=window.SpeechRecognition || window.webkitSpeechRecognition;
el('mic').onclick=()=>{
  if(!Speech){bubble('Voice input is unavailable in this browser. Type a message or choose a reply below.');el('message').focus();return;}
  const recognition=new Speech();recognition.lang='en-CA';
  recognition.onstart=()=>{el('status').textContent='● Listening';el('mic').disabled=true;};
  recognition.onresult=e=>{el('message').value=e.results[0][0].transcript;el('message').focus();};
  recognition.onerror=()=>bubble('Microphone unavailable. Type your message or use a quick reply.');
  recognition.onend=()=>{el('mic').disabled=false;el('status').textContent='● Ready';};
  try{recognition.start();}catch{recognition.onerror();}
};
start();
