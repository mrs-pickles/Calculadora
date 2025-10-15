const expEl = document.getElementById('exp');
const isOperator = (c) => "+-x*/".includes(c);
const setExp = (s) => expEl.textContent = s.length ? s : '0';

function append(val){
  let e = expEl.textContent === '0' ? '' : expEl.textContent;
  const last = e.slice(-1);

  if(isOperator(val)){
    if(e === '' && val === '-') { setExp('0-'); return; }
    if(isOperator(last)) e = e.slice(0, -1);
  }
  if(val === '.'){
    const seg = e.split(/[^0-9.]/).pop();
    if(seg.includes('.')) return;
  }
  setExp(e + val);
}
function back(){ const e = expEl.textContent; if(e !== '0') setExp(e.slice(0,-1)); }
function clearAll(){ setExp(''); }

function toTokens(expr){
  const out = []; let i = 0;
  while(i < expr.length){
    const c = expr[i];
    if(c === ' '){ i++; continue; }
    if('+-*/()'.includes(c)){ out.push(c); i++; continue; }
    if(/[0-9.]/.test(c)){
      let num = c; i++;
      while(i < expr.length && /[0-9.]/.test(expr[i])) num += expr[i++];
      if(num.split('.').length > 2) throw Error('Número inválido');
      out.push(num); continue;
    }
    throw Error('Carácter inválido');
  }
  return out;
}
function toRPN(tokens){
  const prec = { '+':1, '-':1, '*':2, '/':2 };
  const out = [], ops = [];
  for(const t of tokens){
    if(!isNaN(t)){ out.push(t); continue; }
    if(t in prec){
      while(ops.length){
        const top = ops[ops.length-1];
        if(top in prec && prec[top] >= prec[t]) out.push(ops.pop()); else break;
      }
      ops.push(t); continue;
    }
    if(t === '('){ ops.push(t); continue; }
    if(t === ')'){
      while(ops.length && ops[ops.length-1] !== '(') out.push(ops.pop());
      if(!ops.length) throw Error('Paréntesis desbalanceados');
      ops.pop(); continue;
    }
    throw Error('Token inválido');
  }
  while(ops.length){
    const op = ops.pop();
    if(op === '(' || op === ')') throw Error('Paréntesis desbalanceados');
    out.push(op);
  }
  return out;
}
function evalRPN(rpn){
  const st = [];
  for(const t of rpn){
    if(!isNaN(t)){ st.push(parseFloat(t)); continue; }
    const b = st.pop(), a = st.pop();
    if(a === undefined || b === undefined) throw Error('Expresión inválida');
    switch(t){
      case '+': st.push(a + b); break;
      case '-': st.push(a - b); break;
      case '*': st.push(a * b); break;
      case '/': st.push(b === 0 ? NaN : a / b); break;
    }
  }
  if(st.length !== 1) throw Error('Expresión inválida');
  return st[0];
}
function formatNumber(n){
  if(!isFinite(n)) return 'Error';
  const rounded = Math.round((n + Number.EPSILON) * 1e10) / 1e10;
  return (""+rounded).replace(/\.0+$|(?<=\..*?)0+$/g, "");
}
function calculate(){
  try{
    let e = expEl.textContent.replace(/x/gi,'*').replace(/÷/g,'/').replace(/\s+/g,'');
    if(e === '') return;
    e = e.replace(/^-/, '0-').replace(/\(-/g,'(0-');
    const tokens = toTokens(e);
    const rpn = toRPN(tokens);
    const res = evalRPN(rpn);
    setExp(formatNumber(res));
  }catch{ setExp('Error'); }
}

document.querySelector('.keys').addEventListener('click', (ev)=>{
  const btn = ev.target.closest('button'); if(!btn) return;
  const action = btn.dataset.action; const val = btn.dataset.val;
  if(action === 'clear') return clearAll();
  if(action === 'back')  return back();
  if(action === 'equal') return calculate();
  if(val !== undefined)  return append(val);
});
window.addEventListener('keydown', (e)=>{
  const k = e.key;
  if(/[0-9]/.test(k)) return append(k);
  if(k === '.') return append('.');
  if(k === '+') return append('+');
  if(k === '-') return append('-');
  if(k === '*') return append('x');
  if(k === '/') return append('/');
  if(k === '(' || k === ')') return append(k);
  if(k === 'Enter' || k === '='){ e.preventDefault(); return calculate(); }
  if(k === 'Backspace') return back();
  if(k.toLowerCase() === 'c') return clearAll();
});
