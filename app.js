const resultEl     = document.getElementById('result');
const expressionEl = document.getElementById('expression');

let current    = '0';
let previous   = '';
let operator   = null;
let shouldReset = false;

function formatNum(n) {
  const num = parseFloat(n);
  if (isNaN(num)) return n;
  const str = parseFloat(num.toPrecision(10)).toString();
  const parts = str.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

function updateDisplay(animate) {
  resultEl.textContent = formatNum(current);
  resultEl.className   = 'result';

  if (operator && previous !== '') {
    const opDisplay = operator === '^' ? 'xʸ' : operator;
    expressionEl.textContent = `${formatNum(previous)} ${opDisplay}`;
  } else {
    expressionEl.textContent = '';
  }

  if (animate) {
    resultEl.classList.add('result-animate');
    setTimeout(() => resultEl.classList.remove('result-animate'), 200);
  }
}

function calculate(a, op, b) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (op === '+')  return x + y;
  if (op === '−')  return x - y;
  if (op === '×')  return x * y;
  if (op === '÷')  return y === 0 ? 'Error:div0' : x / y;
  if (op === '^')  return Math.pow(x, y);
  return y;
}

function handleAction(action, value) {

  if (action === 'clear') {
    current = '0'; previous = ''; operator = null; shouldReset = false;
    updateDisplay(false);
    return;
  }

  if (action === 'backspace') {
    if (shouldReset) return;
    current = current.length > 1 ? current.slice(0, -1) : '0';
    updateDisplay(false);
    return;
  }

  if (action === 'num') {
    if (current === '0' || shouldReset) {
      current     = value;
      shouldReset = false;
    } else {
      if (current.replace('.', '').replace('-', '').length >= 9) return;
      current += value;
    }
    updateDisplay(false);
    return;
  }

  if (action === 'decimal') {
    if (shouldReset) { current = '0.'; shouldReset = false; updateDisplay(false); return; }
    if (!current.includes('.')) current += '.';
    updateDisplay(false);
    return;
  }

  if (action === 'sign') {
    current = (parseFloat(current) * -1).toString();
    updateDisplay(false);
    return;
  }

  if (action === 'percent') {
    current = (parseFloat(current) / 100).toString();
    updateDisplay(false);
    return;
  }

  if (action === 'sqrt') {
    const n = parseFloat(current);
    if (n < 0) {
      expressionEl.textContent = `√(${formatNum(current)}) =`;
      resultEl.className   = 'result error';
      resultEl.textContent = 'Not a real number';
      current = 'Error'; shouldReset = true;
      return;
    }
    expressionEl.textContent = `√(${formatNum(current)}) =`;
    current      = parseFloat(Math.sqrt(n).toPrecision(10)).toString();
    shouldReset  = true;
    resultEl.className = 'result has-result';
    resultEl.textContent = formatNum(current);
    resultEl.classList.add('result-animate');
    setTimeout(() => resultEl.classList.remove('result-animate'), 200);
    return;
  }

  if (action === 'op') {
    if (operator && !shouldReset) {
      const res = calculate(previous, operator, current);
      if (res === 'Error:div0') {
        resultEl.className   = 'result error';
        resultEl.textContent = 'Cannot divide by 0';
        current = 'Error'; previous = ''; operator = null;
        return;
      }
      current = parseFloat(res.toPrecision(10)).toString();
    }
    previous    = current;
    operator    = value;
    shouldReset = true;
    updateDisplay(false);
    return;
  }

  if (action === 'equals') {
    if (!operator) return;
    const opDisplay = operator === '^' ? 'xʸ' : operator;
    const expr = `${formatNum(previous)} ${opDisplay} ${formatNum(current)}`;
    const res  = calculate(previous, operator, current);

    expressionEl.textContent = expr + ' =';

    if (res === 'Error:div0') {
      resultEl.className   = 'result error';
      resultEl.textContent = 'Cannot divide by 0';
      current = 'Error';
    } else {
      current = parseFloat(res.toPrecision(10)).toString();
      resultEl.className   = 'result has-result';
      resultEl.textContent = formatNum(current);
    }

    previous    = '';
    operator    = null;
    shouldReset = true;

    resultEl.classList.add('result-animate');
    setTimeout(() => resultEl.classList.remove('result-animate'), 200);
  }
}

document.querySelector('.buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const ripple  = document.createElement('span');
  ripple.className = 'ripple';
  const rect    = btn.getBoundingClientRect();
  ripple.style.left = (e.clientX - rect.left  - 30) + 'px';
  ripple.style.top  = (e.clientY - rect.top   - 30) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 400);

  handleAction(btn.dataset.action, btn.dataset.value);
});

document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') handleAction('num', e.key);
  else if (e.key === '.')           handleAction('decimal');
  else if (e.key === '+')           handleAction('op', '+');
  else if (e.key === '-')           handleAction('op', '−');
  else if (e.key === '*')           handleAction('op', '×');
  else if (e.key === '^')           handleAction('op', '^');
  else if (e.key === '/')           { e.preventDefault(); handleAction('op', '÷'); }
  else if (e.key === 'Enter' || e.key === '=') handleAction('equals');
  else if (e.key === 'Escape')      handleAction('clear');
  else if (e.key === 'Backspace')   handleAction('backspace');
  else if (e.key === 'r' || e.key === 'R') handleAction('sqrt');
});

updateDisplay(false);