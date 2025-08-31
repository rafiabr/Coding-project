(function () {
  const prevEl = document.getElementById('prev');
  const currEl = document.getElementById('curr');
  const keys = document.querySelector('.keys');
  const themeToggle = document.getElementById('themeToggle');
  const historyToggle = document.getElementById('historyToggle');
  const historyPanel = document.getElementById('historyPanel');
  const historyList = document.getElementById('historyList');

  const state = {
    prev: '',
    curr: '0',
    op: null,
    justEvaluated: false,
    history: []
  };

  const format = (numStr) => {
    if (!isFinite(Number(numStr))) return 'Error';
    const n = Number(numStr);
    if (Math.abs(n) >= 1e12 || (Math.abs(n) !== 0 && Math.abs(n) < 1e-9)) {
      return n.toExponential(8).replace(/\.?0+e/,'e');
    }
    return parseFloat(n.toFixed(10)).toString();
  };

  const updateDisplay = () => {
    currEl.textContent = state.curr;
    prevEl.textContent = state.op && state.prev !== '' ? `${state.prev} ${state.op}` : '';
  };

  const clearAll = () => {
    state.prev = '';
    state.curr = '0';
    state.op = null;
    state.justEvaluated = false;
    updateDisplay();
  };

  const deleteOne = () => {
    if (state.justEvaluated) return;
    if (state.curr.length <= 1 || (state.curr.length === 2 && state.curr.startsWith('-'))) {
      state.curr = '0';
    } else {
      state.curr = state.curr.slice(0, -1);
    }
    updateDisplay();
  };

  const appendNumber = (d) => {
    if (state.justEvaluated) {
      state.curr = d === '.' ? '0.' : d;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }
    if (d === '.') {
      if (state.curr.includes('.')) return;
      state.curr += '.';
    } else {
      if (state.curr === '0') state.curr = d;
      else state.curr += d;
    }
    updateDisplay();
  };

  const chooseOp = (op) => {
    if (state.curr === 'Error') return;
    if (state.op && state.prev !== '' && !state.justEvaluated) {
      evaluate();
    }
    state.op = op;
    state.prev = state.curr;
    state.curr = '0';
    state.justEvaluated = false;
    updateDisplay();
  };

  const compute = (aStr, bStr, op) => {
    const a = Number(aStr), b = Number(bStr);
    if (!isFinite(a) || !isFinite(b)) return 'Error';
    let res;
    switch (op) {
      case '+': res = a + b; break;
      case '-': res = a - b; break;
      case '×': res = a * b; break;
      case '÷': if (b === 0) return 'Error'; res = a / b; break;
      case '%': res = a % b; break;
      default: return 'Error';
    }
    return format(String(res));
  };

  const evaluate = () => {
    if (!state.op || state.prev === '') return;
    const result = compute(state.prev, state.curr, state.op);
    if (result !== 'Error') {
      state.history.unshift(`${state.prev} ${state.op} ${state.curr} = ${result}`);
      renderHistory();
    }
    state.curr = result;
    state.prev = '';
    state.op = null;
    state.justEvaluated = true;
    updateDisplay();
  };

  const toggleNeg = () => {
    if (state.curr === '0' || state.curr === 'Error') return;
    state.curr = state.curr.startsWith('-') ? state.curr.slice(1) : '-' + state.curr;
    updateDisplay();
  };

  const renderHistory = () => {
    historyList.innerHTML = '';
    state.history.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      historyList.appendChild(li);
    });
  };

  // Event Button Calculator
  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.num) appendNumber(btn.dataset.num);
    else if (btn.dataset.dot) appendNumber('.');
    else if (btn.dataset.op) chooseOp(btn.dataset.op);
    else if (btn.dataset.action === 'equals') evaluate();
    else if (btn.dataset.action === 'ac') clearAll();
    else if (btn.dataset.action === 'del') deleteOne();
    else if (btn.dataset.action === 'neg') toggleNeg();
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    const { key } = e;
    if (/\d/.test(key)) { appendNumber(key); return; }
    if (key === '.') { appendNumber('.'); return; }
    if (key === 'Enter' || key === '=') { e.preventDefault(); evaluate(); return; }
    if (key === 'Backspace') { deleteOne(); return; }
    if (key.toLowerCase() === 'c') { clearAll(); return; }
    if (key === 'n') { toggleNeg(); return; }

    if (['+', '-', '*', '/', '%'].includes(key)) {
      const map = { '*':'×', '/':'÷', '+':'+', '-':'-', '%':'%' };
      chooseOp(map[key]); 
      return;
    }
  });

  // Theme switch
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    themeToggle.textContent = document.body.classList.contains('light') ? '☀️' : '🌙';
  });

  // History panel toggle
  historyToggle.addEventListener('click', () => {
    historyPanel.classList.toggle('active');
  });

  // init
  updateDisplay();
})();

