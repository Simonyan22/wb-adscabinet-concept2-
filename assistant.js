// AI-ассистент на главной.
// Вариант 2 — чат над дашбордом. Вариант 3 — сводка ассистента + «Спросить AI» у каждого блока и боковая панель.
// Отвечает Claude (capability sample) на данных, которые сейчас показаны в кабинете.
(function () {
  const ic = (p, s) => '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const SPARK = '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18.5 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>';
  const UP = '<path d="M12 19V5M5 12l7-7 7 7"/>';
  const STOP = '<rect x="7" y="7" width="10" height="10" rx="2"/>';
  const X = '<path d="M6 6l12 12M18 6L6 18"/>';
  const REDO = '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 4v5h-5"/>';
  const SUGG = ['Что сейчас происходит в кабинете?', 'Что требует внимания?', 'Где точки роста?', 'Как каналы влияют на продажи?'];
  const SECTIONS = { main: '#/', promotion: '#/tools/promotion', media: '#/tools/media', influence: '#/tools/influence', outdoor: '#/tools/outdoor', stats: '#/stats', finance: '#/finance', goods: '#/goods', strategies: '#/presets' };
  const BTN2 = 'font-als bg-[rgba(74,74,89,0.08)] hover:bg-[rgba(74,74,89,0.12)] inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 rounded-[10px] text-[14px] font-[554] text-black transition-colors';
  const BTN1 = 'font-als bg-[#1f1f22] hover:bg-[#3a3a3f] inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 rounded-[10px] text-[14px] font-[554] text-white transition-colors';

  let samplerP = null;
  const sampler = () => samplerP || (samplerP = (window.claude && window.claude.use ? window.claude.use('sample') : Promise.resolve(null)).catch(() => null));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(t) {
    const lines = esc(t).split('\n'); let out = '', list = null;
    const inl = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const close = () => { if (list) { out += '</' + list + '>'; list = null; } };
    lines.forEach(l => {
      let m;
      if ((m = l.match(/^\s*[-•]\s+(.*)/))) { if (list !== 'ul') { close(); out += '<ul>'; list = 'ul'; } out += '<li>' + inl(m[1]) + '</li>'; }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out += '<ol>'; list = 'ol'; } out += '<li>' + inl(m[1]) + '</li>'; }
      else if (/^#{1,4}\s+/.test(l)) { close(); out += '<p><b>' + inl(l.replace(/^#+\s+/, '')) + '</b></p>'; }
      else if (l.trim()) { close(); out += '<p>' + inl(l) + '</p>'; }
      else close();
    });
    close(); return out;
  }

  // Данные, которые видны в кабинете: блоки дашборда
  const dashSections = () => Array.from(document.querySelectorAll('main section[aria-labelledby]')).filter(s => !s.closest('.wba-sec'));
  function readDashboard(only) {
    const main = document.querySelector('main') || document.body;
    const period = (Array.from(main.querySelectorAll('button')).map(b => b.textContent.trim()).find(t => /\d+\s*[а-я]{3}\s*—/.test(t))) || '';
    let secs = dashSections();
    if (only) { const f = secs.filter(s => (s.querySelector('h2,h3') || {}).textContent === only); if (f.length) secs = f; }
    const parts = secs.map(s => (s.innerText || s.textContent).replace(/\n{2,}/g, '\n').trim()).filter(Boolean);
    const txt = parts.length ? parts.join('\n\n---\n\n') : (main.innerText || main.textContent);
    return { period, page: location.hash || '#/', dashboard: txt.slice(0, 14000) };
  }
  const TOOLS = [
    { name: 'read_dashboard', description: 'Возвращает текст блоков дашборда кабинета, которые сейчас на экране: показатели, вклад каналов, «Требует внимания», возможности роста, кампании. Можно передать section — название блока, чтобы получить только его. Вызывай перед ответом о данных.', inputSchema: { type: 'object', properties: { section: { type: 'string' } } }, execute: i => readDashboard(i && i.section) },
    { name: 'open_section', description: 'Открывает раздел кабинета, если пользователь просит перейти или это явно следующий шаг. Разделы: main, promotion, media, influence, outdoor, stats, finance, goods, strategies.', inputSchema: { type: 'object', properties: { section: { type: 'string', enum: Object.keys(SECTIONS) } }, required: ['section'] }, execute: ({ section }) => { if (!SECTIONS[section]) throw new Error('Нет такого раздела'); setTimeout(() => { location.hash = SECTIONS[section]; }, 600); return { opened: section }; } },
    { name: 'open_create_campaign', description: 'Открывает окно создания новой рекламной кампании. Только если пользователь просит создать или запустить кампанию.', inputSchema: { type: 'object', properties: {} }, execute: () => { setTimeout(() => window.wbOpenCreate && window.wbOpenCreate(), 300); return { opened: true }; } }
  ];
  const BRIEF = 'Ты — AI-ассистент в рекламном кабинете продавца Wildberries (инструменты: Продвижение товаров, Медиа, Инфлюенс, Наружная реклама). Помогаешь понять, что происходит в кабинете: объясняешь показатели, причины изменений и что сделать дальше. ' +
    'Сначала вызови read_dashboard и опирайся только на эти данные; ничего не выдумывай — если данных нет, так и скажи и предложи, где посмотреть. ' +
    'Отвечай по-русски, коротко и по делу: 1–2 предложения вывода, затем до 4 пунктов с конкретными цифрами из дашборда, в конце — один следующий шаг. Без заголовков и таблиц, допустим **жирный** и списки «- ». Обращайся на «вы».';

  // ——— Чат: один движок для блока (вариант 2) и боковой панели (вариант 3)
  function makeChat(opt) {
    const S = { msgs: [], busy: false, ctrl: null, err: '', ctx: '' };
    let host = null;
    function view() {
      const talk = S.msgs.length > 0;
      let h = '<div class="wba' + (talk ? ' talk' : '') + '">';
      if (S.ctx) h += '<div class="wba-ctx font-gs">' + ic(SPARK, 14) + 'Про блок «' + esc(S.ctx) + '»<button type="button" data-ctxoff aria-label="Убрать контекст">' + ic(X, 14) + '</button></div>';
      if (talk) h += '<div class="wba-chat" aria-live="polite">' + S.msgs.map(m => m.role === 'user'
        ? '<div class="wba-me font-gs">' + esc(m.content) + '</div>'
        : '<div class="wba-ai"><span class="wba-av">' + ic(SPARK, 16) + '</span><div class="wba-txt font-gs">' + (m.content ? md(m.content) : '<span class="wba-dots"><i></i><i></i><i></i></span><span class="wba-st">' + esc(m.status || 'Смотрю данные кабинета…') + '</span>') + (m.err ? '<p class="wba-err">' + esc(m.err) + '</p>' : '') + '</div></div>').join('') + '</div>';
      else if (opt.empty) h += opt.empty();
      h += '<form class="wba-form"><input class="wba-in font-gs" type="text" autocomplete="off" placeholder="' + (talk ? 'Задайте уточняющий вопрос' : 'Спросите о кабинете: почему вырос ДРР, что требует внимания…') + '" aria-label="Вопрос ассистенту"' + (S.busy ? ' disabled' : '') + '>' +
        (S.busy ? '<button type="button" class="wba-send" data-stop aria-label="Остановить">' + ic(STOP, 16) + '</button>' : '<button type="submit" class="wba-send" aria-label="Отправить">' + ic(UP, 18) + '</button>') + '</form>';
      h += '<div class="wba-row">' + (talk ? '<button type="button" class="' + BTN2 + '" data-reset>Новый разговор</button>' : SUGG.map(q => '<button type="button" class="' + BTN2 + '" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('')) + '</div>';
      if (S.err) h += '<p class="wba-err">' + esc(S.err) + '</p>';
      return h + '</div>';
    }
    function render(keepFocus) {
      if (!host) return;
      const had = keepFocus || (document.activeElement && host.contains(document.activeElement) && document.activeElement.classList.contains('wba-in'));
      host.innerHTML = view();
      const c = host.querySelector('.wba-chat'); if (c) c.scrollTop = c.scrollHeight;
      if (had) { const i = host.querySelector('.wba-in'); if (i && !i.disabled) i.focus(); }
    }
    async function ask(q) {
      q = (q || '').trim(); if (!q || S.busy) return;
      S.err = '';
      const sample = await sampler();
      if (!sample) { S.err = 'Ассистент недоступен в этом просмотре: ответы Claude работают, когда страница открыта на claude.ai.'; return render(); }
      const history = S.msgs.filter(m => m.content).map(m => ({ role: m.role, content: m.content }));
      S.msgs.push({ role: 'user', content: q });
      const a = { role: 'assistant', content: '', status: 'Смотрю данные кабинета…' }; S.msgs.push(a);
      S.busy = true; S.ctrl = new AbortController(); render(true);
      const input = history.concat({ role: 'user', content: q });
      input[0] = { role: 'user', content: BRIEF + (S.ctx ? ' Пользователь спрашивает про блок дашборда «' + S.ctx + '» — читай его через read_dashboard с section, остальные блоки — если нужно для причин.' : '') + '\n\nВопрос: ' + input[0].content };
      const tools = TOOLS.map(t => Object.assign({}, t, { execute: inp => { a.status = t.name === 'read_dashboard' ? 'Читаю дашборд…' : 'Открываю…'; render(); return t.execute(inp || {}); } }));
      try {
        const r = await sample(input, { tools, cache: false, signal: S.ctrl.signal, onText: ({ text }) => { a.content = text; render(); } });
        a.content = r.text || a.content || 'Не получилось сформулировать ответ — попробуйте переформулировать вопрос.';
      } catch (e) {
        if (e && e.code === 'not_granted') { S.msgs.splice(-2, 2); S.err = 'Нет доступа к ассистенту: разрешите странице обращаться к Claude.'; }
        else if (e && e.name === 'AbortError') { if (!a.content) a.content = 'Остановлено.'; }
        else { a.content = (e && e.text) || a.content; a.err = e && e.code === 'rate_limited' ? 'Слишком много запросов — подождите немного и спросите снова.' : 'Не удалось получить ответ. Попробуйте ещё раз.'; }
      }
      S.busy = false; S.ctrl = null; render(true);
    }
    function reset() { if (S.ctrl) S.ctrl.abort(); S.msgs = []; S.err = ''; S.busy = false; S.ctx = ''; }
    function bind(el) {
      host = el; render();
      if (el._wbaBound) return; el._wbaBound = true;
      el.addEventListener('submit', ev => { if (!ev.target.closest('.wba-form')) return; ev.preventDefault(); const i = el.querySelector('.wba-in'); ask(i && i.value); });
      el.addEventListener('click', ev => {
        const q = ev.target.closest('[data-q]'); if (q && el.contains(q) && q.closest('.wba')) return ask(q.dataset.q);
        if (ev.target.closest('[data-stop]')) { if (S.ctrl) S.ctrl.abort(); return; }
        if (ev.target.closest('[data-reset]')) { reset(); render(true); return; }
        if (ev.target.closest('[data-ctxoff]')) { S.ctx = ''; render(true); }
      });
    }
    return { S, bind, ask, reset, render, unbind: el => { if (host === el) host = null; } };
  }

  // ——— Вариант 2: чат-блок над дашбордом
  const inline = makeChat({});
  window.wbAssistMount = el => el && inline.bind(el);
  window.wbAssistUnmount = el => inline.unbind(el);

  // ——— Вариант 3: боковая панель
  const side = makeChat({ empty: () => '<div class="wbp-empty font-gs"><b>Чем помочь?</b><span>Спросите про любой блок на главной — или нажмите «Спросить AI» у нужного блока.</span></div>' });
  let panel = null;
  function openPanel(q, ctx) {
    if (!panel) {
      panel = document.createElement('aside'); panel.className = 'wbp'; panel.setAttribute('aria-label', 'AI-ассистент');
      panel.innerHTML = '<div class="wbp-head"><span class="wba-av">' + ic(SPARK, 16) + '</span><div class="wbp-tt"><b class="font-als">AI-ассистент</b><span class="font-gs">Отвечаю на данных этой страницы</span></div><button type="button" class="wbp-x" aria-label="Закрыть">' + ic(X, 18) + '</button></div><div class="wbp-body"></div>';
      document.body.appendChild(panel);
      panel.querySelector('.wbp-x').addEventListener('click', closePanel);
      side.bind(panel.querySelector('.wbp-body'));
      requestAnimationFrame(() => panel.classList.add('on'));
    } else panel.classList.add('on');
    document.documentElement.classList.add('wbp-open');
    if (ctx !== undefined && ctx !== side.S.ctx) { side.reset(); side.S.ctx = ctx; side.render(); }
    if (q) side.ask(q); else { const i = panel.querySelector('.wba-in'); if (i) setTimeout(() => i.focus(), 200); }
  }
  function closePanel() { if (panel) panel.classList.remove('on'); document.documentElement.classList.remove('wbp-open'); }
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && panel && panel.classList.contains('on') && !document.querySelector('.ccm-root')) closePanel(); });
  window.wbOpenAssistant = openPanel;

  // «Спросить AI» в заголовке каждого блока дашборда
  let mo = null;
  function addAskButtons() {
    dashSections().forEach(s => {
      const hd = s.querySelector(':scope > div'); const t = s.querySelector('h2,h3');
      if (!hd || !t || hd.querySelector('.wbx-ask')) return;
      hd.classList.add('wbx-hd');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'wbx-ask ' + BTN2.replace('min-h-[36px]', 'min-h-[32px]');
      b.innerHTML = ic(SPARK, 16) + 'Спросить AI';
      b.addEventListener('click', () => openPanel('Разберите блок «' + t.textContent + '»: что здесь происходит и что сделать?', t.textContent));
      hd.appendChild(b);
    });
  }

  // Вариант 3: на пустом фоне — выбор запроса, под ним метрики и вывод ассистента
  const OPTS = [
    ['overview', 'Обзор кабинета', 'Главные показатели', 'Соберите 5 главных показателей кабинета за период и объясните, как идут дела в целом.'],
    ['changes', 'Что изменилось', 'Рост и падение', 'Найдите показатели, которые сильнее всего изменились за период, и объясните почему.'],
    ['attention', 'Требует внимания', 'Риски и сигналы', 'Найдите проблемы и риски, которые могут остановить кампании или снизить продажи.'],
    ['growth', 'Точки роста', 'Где добрать продажи', 'Найдите возможности роста охвата и продаж и оцените их эффект.'],
    ['channels', 'Вклад каналов', 'Продвижение, медиа…', 'Сравните вклад рекламных каналов в продажи и покупателей.']
  ];
  const B = { sel: 'overview', res: {}, st: {}, err: {} };
  let briefHost = null;
  const CHEV = '<path d="M9 6l6 6-6 6"/>';
  const Q3 = [
    ['Что происходит в кабинете?', 'Главные показатели за период', 'Что происходит в кабинете за период? Разберите главные показатели.'],
    ['Что требует внимания?', 'Риски и сигналы', 'Что в кабинете требует внимания: какие проблемы и риски есть сейчас?'],
    ['Где точки роста?', 'Как добрать продажи', 'Где точки роста охвата и продаж и какой эффект они дадут?']
  ];
  function briefView() {
    const period = readDashboard().period;
    return '<div class="wbq-hero"><span class="wbq-ic">' + ic(SPARK, 20) + '</span><div class="wbq-tt"><h2 class="wbq-h font-als">Что хотите узнать о кабинете?</h2>' +
      '<p class="wbq-sub font-gs">Ассистент ответит на данных кабинета' + (period ? ' за ' + esc(period) : '') + '</p></div>' +
      '<button type="button" class="wbq-link font-als" data-open>' + ic(SPARK, 16) + 'Задать свой вопрос</button></div>' +
      '<div class="wbq-steps" aria-label="Готовые запросы">' + Q3.map((x, i) =>
        (i ? '<span class="wbq-chev">' + ic(CHEV, 16) + '</span>' : '') + '<button type="button" class="wbq-step" data-q3="' + i + '"><b class="font-als">' + x[0] + '</b><span class="font-gs">' + x[1] + '</span></button>').join('') + '</div>';
  }
  function briefRender() { if (briefHost) briefHost.innerHTML = briefView(); }
  async function runOpt(k, force) {
    if (!force && (B.st[k] === 'loading' || B.st[k] === 'done')) return briefRender();
    const sample = await sampler();
    if (!sample) { B.st[k] = 'error'; B.err[k] = 'Ассистент недоступен в этом просмотре: ответы Claude работают, когда страница открыта на claude.ai.'; return briefRender(); }
    B.st[k] = 'loading'; briefRender();
    await new Promise(r => setTimeout(r, 300));
    const o = OPTS.find(x => x[0] === k), data = readDashboard();
    const prompt = 'Ты — AI-ассистент рекламного кабинета продавца Wildberries. Задача: ' + o[3] + ' Опирайся только на данные дашборда ниже (период ' + (data.period || 'не указан') + '), бери конкретные цифры, ничего не выдумывай; если данных мало — покажи то, что есть. По-русски, на «вы».\n' +
      'Верни JSON: {"title": "заголовок блока, до 5 слов", "sub": "подзаголовок: сколько показателей и откуда, до 8 слов", "metrics": [3–6 объектов {"name": "показатель или объект, до 5 слов", "note": "пояснение, до 10 слов", "value": "значение как на дашборде", "delta": "изменение или пустая строка", "tone": "good"|"bad"|"warn"|"neutral"}], "insight": "вывод и один следующий шаг, 1–2 предложения", "question": "вопрос для подробного разбора в чате"}.\n\nДАННЫЕ:\n' + data.dashboard;
    try {
      const v = await sample.json(prompt, { cache: true });
      if (!v || !Array.isArray(v.metrics) || !v.metrics.length) throw new Error('bad');
      B.res[k] = { title: String(v.title || o[1]), sub: String(v.sub || ''), insight: String(v.insight || ''), question: String(v.question || o[3]),
        metrics: v.metrics.slice(0, 6).map(m => ({ name: String(m.name || ''), note: String(m.note || ''), value: String(m.value || ''), delta: String(m.delta || ''), tone: ['good', 'bad', 'warn'].includes(m.tone) ? m.tone : 'neutral' })) };
      B.st[k] = 'done';
    } catch (e) {
      B.st[k] = 'error';
      B.err[k] = e && e.code === 'not_granted' ? 'Нет доступа: разрешите странице обращаться к Claude.' : e && e.code === 'rate_limited' ? 'Слишком много запросов — попробуйте чуть позже.' : 'Не удалось собрать метрики.';
    }
    briefRender();
  }
  window.wbBriefMount = el => {
    if (!el) return; briefHost = el; briefRender();
    if (!el._wbbBound) {
      el._wbbBound = true;
      el.addEventListener('click', ev => {
        const q3 = ev.target.closest('[data-q3]'); if (q3) return openPanel(Q3[+q3.dataset.q3][2], '');
        if (ev.target.closest('[data-open]')) return openPanel(null, '');
        if (ev.target.closest('[data-deep]')) { const r = B.res[B.sel]; if (r) openPanel(r.question, ''); }
      });
    }
    addAskButtons();
    mo = new MutationObserver(() => addAskButtons()); mo.observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
  };
  window.wbBriefUnmount = el => {
    if (briefHost === el) briefHost = null;
    if (mo) { mo.disconnect(); mo = null; }
    document.querySelectorAll('.wbx-ask').forEach(b => b.remove());
    closePanel();
  };
})();
