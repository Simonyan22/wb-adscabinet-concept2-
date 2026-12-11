/* Дополнения к концепту по итогам исследования «Почему крупные селлеры выбирают внешние сервисы».
   Набор изменений, фильтры портфеля, пороги на Главной, бюджет по уровням, цель и автономность,
   журнал с источником правки, брендовые исключения в CPC, расписание, автоисключение кластеров,
   заметки и теги, утренняя сводка, черновик правок ассистента. Всё на клиенте, данные иллюстративные. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');
  const num = s => { const m = String(s || '').replace(/ /g, ' ').match(/-?\d[\d ]*(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(/ /g, '').replace(',', '.')) : NaN; };
  const hash = s => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const mem = {};
  const store = {
    get(k, d) { try { const v = localStorage.getItem('rs:' + k); return v ? JSON.parse(v) : (k in mem ? mem[k] : d); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem('rs:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const NEW = ''; // метка «Новое · из исследования» убрана по решению дизайна

  /* ---------- стили ---------- */
  const css = `
  .rs-new{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:7px;background:#EAF7F0;color:#17693A;font-size:12px;font-weight:600;white-space:nowrap;vertical-align:middle}
  .rs-sec{background:#F0F0F2;border-radius:24px;padding:4px;font-family:Inter,system-ui,sans-serif;color:#1B1B1F}
  html.bg-w .rs-sec{background:#F0F0F2}
  .rs-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:12px 12px 8px;flex-wrap:wrap}
  .rs-hd h2{margin:0;font-size:18px;line-height:24px;font-weight:600;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .rs-hd p{margin:2px 0 0;font-size:14px;line-height:20px;color:#6E6E7A}
  .rs-card{background:#fff;border-radius:20px;padding:16px 20px;display:flex;flex-direction:column;gap:12px}
  .wbm .cp-card.rs-attn{padding:12px 16px;gap:8px}
  .rs-attn-h{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:0;font:inherit;color:#1B1B1F;text-align:left;cursor:pointer}
  .rs-attn-h b{font-size:16px;line-height:24px;font-weight:600;white-space:nowrap}
  .rs-attn-sum{flex:1;min-width:0;font-size:13px;color:#6E6E7A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rs-attn-chev{display:inline-grid;color:#6E6E7A;transition:transform .15s}.rs-attn.closed .rs-attn-chev{transform:rotate(-90deg)}
  .rs-attn-n{display:inline-grid;place-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#FFE9D6;color:#B4540A;font-size:12px;font-weight:600}
  .rs-attn-l{display:flex;flex-direction:column;gap:4px}
  .rs-attn-i{display:flex;gap:12px;align-items:center;padding:8px 12px;border-radius:12px;background:#FFF6EA;font-size:14px;line-height:20px}
  .rs-attn-ic{flex:none;display:inline-grid;place-content:center;width:20px;height:20px;border-radius:50%;background:#F08A24;color:#fff;font-weight:700;font-size:12px}
  .rs-attn-imp{margin-left:8px;font-size:12px;line-height:16px;font-weight:600;color:#B4540A}
  .rs-attn-d{font-size:13px;line-height:18px;color:#5E5E69;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rs-attn-i .rs-btn{flex:none}
  .wbm .cp-card.rs-incard{padding:20px 0 0;border-radius:0;border-top:1px solid #ECECF0;background:none}
  .wbm .cp-card.rs-incard .cp-h2{font-size:16px;line-height:24px}
  .wbm .cp-body2 > section.cp-grp.rs-fcnear{padding-top:0;margin-top:-8px}
  .wbm .mb .rs-mbm{min-width:300px}.wbm .mb .rs-mbm button{color:#1B1B1F}
  .wbm .dr.rs-massdr .dr-card{display:none}.wbm .dr.rs-massdr h3.rs-hid{display:none}
  .rs-ai{position:fixed;bottom:20px;z-index:45;display:flex;align-items:center;gap:10px;height:46px;padding:0 8px 0 14px;border:0;border-radius:999px;background:rgba(255,255,255,.96);box-shadow:0 8px 28px rgba(20,20,30,.14),0 0 0 1px rgba(20,20,30,.06);font:500 13px Inter,system-ui,sans-serif;color:#5E5E69;cursor:pointer}
  .rs-ai i{position:relative;width:40px;height:24px;border-radius:12px;background:#D9D9E0;transition:background .15s}.rs-ai i::after{content:'';position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:left .15s}
  .rs-ai.on i{background:#9C45FD}.rs-ai.on i::after{left:18px}.rs-ai:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  /* Сетка главной: 8 колонок, отступ 8 px; тоггл рядом с «AI помощь» */
  .rs-gridov{position:fixed;top:0;bottom:0;z-index:40;display:none;grid-template-columns:repeat(8,minmax(0,1fr));column-gap:8px;pointer-events:none}
  .rs-gridov.on{display:grid}
  .rs-gridov i{background:rgba(156,69,253,.07);box-shadow:inset 1px 0 0 rgba(156,69,253,.28),inset -1px 0 0 rgba(156,69,253,.28)}
  .rs-noai .wbm .td.aicol,.rs-noai .wbm .ai-peek-w,.rs-noai .rs-airow{display:none!important}
  /* выбранная кампания в левом списке — как в Продвижении: серый фон строки */
  html body .wbm .sp .sp-left .tr.cur.cur,html body .wbm .sp .sp-left .tr.cur.cur:hover{background:#EFEFF3!important}
  .rs-pcust > button:not(.rs-pc){background:transparent!important}.rs-pcust > .rs-pc{background:#f0f0f2}.rs-pc:hover{background:#F9FAFB}
  /* «Состав кампании» под выбранной кампанией — серый как у острова «Стратегии роста» на Обзоре */
  html body .wbm .sp .ms-tree{background:#F7F7F9}html body .wbm .sp .ms-tree .ms-node:hover{background:#EFEFF3}
  /* иконки в шапке: как «Профиль» — круг 36px, фон появляется при наведении и при открытом меню */
  header button[aria-label="Уведомления"],header button[aria-label="Новости и справочный центр"]{width:36px;height:36px;border-radius:999px;display:flex!important;align-items:center;justify-content:center;background:transparent;transition:background-color .15s}
  header button[aria-label="Уведомления"]:hover,header button[aria-label="Новости и справочный центр"]:hover,header button[aria-label="Новости и справочный центр"][aria-expanded="true"]{background:#dcdce1}
  header button[aria-label="Уведомления"]:focus-visible,header button[aria-label="Новости и справочный центр"]:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  header div:has(> button[aria-label="Уведомления"]){gap:4px!important}
  .wbm .ms-tree.rs-hidtree{display:none!important}.wbm .seg.rs-hidseg{display:none!important}
  .rs-dt{display:flex;flex-direction:column;gap:12px;padding:16px 20px 20px;background:#F7F7F9;box-shadow:inset 3px 0 0 #1B1B1F;font-family:Inter,system-ui,sans-serif;color:#1B1B1F;cursor:default}
  .rs-dt-h{font-size:16px;line-height:22px;font-weight:600}
  .rs-dt-r{display:flex;flex-direction:column;gap:2px}
  .rs-dt-ro{display:flex;align-items:center;gap:12px;height:34px;padding:0;border:0;background:none;font:inherit;font-size:14px;color:#1B1B1F;text-align:left;cursor:pointer}
  .rs-dt-ro i{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px #E2E2E7;background:#fff;flex:none;transition:box-shadow .12s}
  .rs-dt-ro:hover i{box-shadow:inset 0 0 0 2px #6A2ECF}.rs-dt-ro.on i{box-shadow:inset 0 0 0 2px #9C45FD,inset 0 0 0 5px #fff,inset 0 0 0 10px #9C45FD}
  .rs-dt-ro:focus-visible{outline:2px solid #9C45FD;outline-offset:2px;border-radius:6px}
  .rs-dt-sep{height:1px;background:#E4E4EA}
  .rs-dt-tb{display:flex;align-items:center;gap:16px;font-size:14px}
  .rs-dt-tb button{border:0;background:none;padding:0;font:inherit;font-size:14px;color:#8E8E99;cursor:pointer}.rs-dt-tb button.p{color:#9C45FD;font-weight:500}.rs-dt-tb button.dis{color:#B5B5BE;cursor:default}.rs-dt-tb [data-dflt]{color:#1B1B1F}
  .rs-dt-l{display:flex;flex-direction:column;gap:2px}
  .rs-dt-i{display:flex;align-items:center;gap:12px;min-height:34px;font-size:14px;cursor:pointer;border-radius:8px}
  .rs-dt-i span:nth-of-type(1){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .rs-dt-m{font-size:13px;color:#8E8E99;font-variant-numeric:tabular-nums}
  .rs-dtag{display:inline-flex;align-items:center;height:24px;margin-left:10px;padding:0 10px;border-radius:12px;background:#F3EBFF;color:#6B2BD9;font:500 13px Inter,system-ui,sans-serif;white-space:nowrap}
  .rs-sideov{position:fixed;inset:0;background:rgba(20,20,26,.32);z-index:1250;animation:rsIn .15s ease}
  .rs-side{position:fixed;top:8px;right:8px;bottom:8px;width:min(480px,calc(100vw - 16px));z-index:1260;background:#fff;border-radius:24px;box-shadow:0 16px 48px rgba(0,0,0,.18);display:flex;flex-direction:column;outline:0;font:400 14px/20px Inter,system-ui,sans-serif;color:#1B1B1F;animation:rsSide .2s ease}
  @keyframes rsSide{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
  .rs-side .rs-sh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:24px 24px 12px}.rs-side h3{margin:0 0 4px;font-size:22px;line-height:28px;font-weight:700}
  .rs-side .rs-sb{flex:1;overflow:auto;padding:8px 24px 24px;display:flex;flex-direction:column;gap:20px}
  .rs-side .rs-sf{display:flex;justify-content:flex-end;gap:8px;padding:16px 24px;border-top:1px solid #ECECF0}
  .rs-dgr{display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;line-height:20px;cursor:pointer}
  .rs-push{background:#F2F2F5;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:18px}.rs-push .ph{display:flex;gap:6px;align-items:center;font-size:12px;color:#6E6E7A}.rs-push .ic{display:inline-grid;place-content:center;width:18px;height:18px;border-radius:5px;background:linear-gradient(135deg,#CB11AB,#481173);color:#fff;font-size:8px;font-weight:700}
  .rs-dgbtn svg{flex:none}.rs-sep2{width:1px;height:20px;background:#E4E4EA;margin:0 4px}
  .rs-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
  @media (max-width:1100px){.rs-grid3{grid-template-columns:1fr}}
  .rs-k{font-size:13px;line-height:18px;color:#6E6E7A}.rs-b{font-size:24px;line-height:30px;font-weight:600;letter-spacing:-.2px}
  .rs-popt{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:8px 10px;border:0;border-radius:8px;background:none;font:inherit;font-size:14px;line-height:20px;color:#1B1B1F;text-align:left;cursor:pointer}.rs-popt:hover{background:#F2F2F5}.rs-popt-n{color:#8E8E99;font-variant-numeric:tabular-nums}
  /* единый чекбокс — как в таблице прототипа (.wbm .cb), компактный 20px; в самой таблице остаётся 24px */
  input[type=checkbox]{-webkit-appearance:none!important;appearance:none!important;width:20px!important;min-width:20px!important;height:20px!important;padding:0!important;margin:0;flex:none;border:0!important;border-radius:6px!important;background:#fff!important;box-shadow:inset 0 0 0 2px #E2E2E7!important;display:inline-grid!important;place-content:center;cursor:pointer;transition:background-color .12s ease,box-shadow .12s ease;vertical-align:middle;opacity:1}
  input[type=checkbox]:hover{box-shadow:inset 0 0 0 2px #6A2ECF!important}
  input[type=checkbox]:checked,input[type=checkbox]:indeterminate{background:#9C45FD!important;box-shadow:inset 0 0 0 2px #9C45FD!important}
  input[type=checkbox]:checked:hover{background:#6A2ECF!important;box-shadow:inset 0 0 0 2px #6A2ECF!important}
  input[type=checkbox]:checked::after{content:'';width:4px;height:9px;border:solid #fff;border-width:0 2px 2px 0;border-radius:0 0 1px 0;transform:translate(0,-1px) rotate(45deg)}
  input[type=checkbox]:indeterminate::after{content:'';width:10px;height:2px;border-radius:1px;background:#fff}
  input[type=checkbox]:disabled{opacity:.4;cursor:not-allowed}
  input[type=checkbox]:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  .wbm .tr input.cb[type=checkbox]{width:24px!important;min-width:24px!important;height:24px!important;border-radius:7px!important}
  .wbm .tr input.cb[type=checkbox]:checked::after{width:5px;height:10px}
  .wbm .dr input.cb[type=checkbox]{width:24px!important;min-width:24px!important;height:24px!important;border-radius:7px!important}
  .wbm .dr input.cb[type=checkbox]:checked::after{width:5px;height:10px}
  .rs-tlist{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow:auto}.rs-tlist .rs-popt{cursor:pointer}
  .rs-tsug{display:inline-flex;align-items:center;height:26px;padding:0 9px;border-radius:6px;border:1px dashed #D4C2F5;background:#fff!important;color:#6B2BD9!important;font-family:inherit;font-size:12px!important;line-height:16px;font-weight:600!important;cursor:pointer}.rs-tsug:hover{background:#F3EBFF}
  .rs-preason{display:block;margin-top:2px;font-size:12px;line-height:16px;font-weight:500;color:#8E8E99}
  .rs-chip{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:10px;border:1px solid #E4E4EA;background:#fff;font:inherit;font-size:13px;font-weight:500;color:#1B1B1F;cursor:pointer;white-space:nowrap}
  .wbm .rs-chip,.wbm .rs-btn,.wbm .rs-link,.wbm .rs-seg button{font-size:13px!important;line-height:18px}
  .wbm .rs-btn:not(.sm){font-size:14px!important}
  .rs-chip:hover{background:#F6F6F8}.rs-chip.on{background:#F3EBFF;border-color:#9C45FD;color:#5B1FB8}
  .rs-chip input{width:64px;height:24px;border:0;border-radius:6px;background:#F2F2F5;padding:0 6px;font:inherit;font-size:13px;text-align:right;outline:0}
  .rs-chip input:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #9C45FD}
  .rs-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 14px;border:0;border-radius:10px;background:#F2F2F5;font:inherit;font-size:14px;font-weight:500;color:#1B1B1F;cursor:pointer;white-space:nowrap}
  .rs-btn:hover{background:#E8E8ED}.rs-btn.p{background:#9C45FD;color:#fff}.rs-btn.p:hover{background:#8A32EE}.rs-btn.sm{height:30px;padding:0 10px;font-size:13px}
  .rs-btn[disabled]{opacity:.45;cursor:not-allowed}
  .rs-link{border:0;background:none;padding:0;font:inherit;font-size:14px;font-weight:500;color:#2F4BD8;cursor:pointer}.rs-link:hover{text-decoration:underline}
  .rs-tbl{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
  .rs-tbl th{text-align:left;font-size:12px;font-weight:500;color:#6E6E7A;padding:8px 10px;border-bottom:1px solid #EFEFF3;white-space:nowrap}
  .rs-tbl td{padding:12px 10px;border-bottom:1px solid #F2F2F5;vertical-align:top;line-height:20px}
  .rs-tbl tr:last-child td{border-bottom:0}
  .rs-tbl tr.warn td{background:#FFF8EE}.rs-tbl tr.skip td{background:#FAFAFC;color:#8E8E99}
  .rs-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px;vertical-align:middle;background:#F59E0B}.rs-dot.r{background:#E5484D}
  .rs-sub{font-size:12px;line-height:16px;color:#6E6E7A}
  .rs-red{color:#B42318;font-weight:600}.rs-grn{color:#17693A;font-weight:600}.rs-org{color:#8A4500;font-weight:600}
  .rs-src{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:6px;font-size:12px;font-weight:600;white-space:nowrap}
  .rs-src.me{background:#F2F2F5;color:#5E5E69}.rs-src.auto{background:#F3EBFF;color:#6B2BD9}.rs-src.ai{background:#E8EEFF;color:#2F4BD8}.rs-src.ext{background:#FFF1DE;color:#8A4500}
  .rs-seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:4px;background:#F2F2F5;border-radius:12px}
  .rs-seg button{height:32px;padding:0 12px;border:0;border-radius:9px;background:transparent;font:inherit;font-size:13px;font-weight:500;color:#5E5E69;cursor:pointer}
  .rs-seg button.on{background:#fff;color:#1B1B1F;box-shadow:0 1px 2px rgba(20,20,30,.08)}
  .rs-sw{position:relative;width:36px;height:22px;flex:none;border:0;border-radius:11px;background:#E1E1E6;cursor:pointer;padding:0;transition:background .15s}
  .rs-sw::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:left .15s}
  .rs-sw.on{background:#9C45FD}.rs-sw.on::after{left:16px}
  .rs-row{display:flex;align-items:center;gap:12px;justify-content:space-between}
  .rs-days{display:flex;gap:4px}.rs-days i{flex:1;height:10px;border-radius:3px;background:#22A356}.rs-days i.o{background:#F59E0B}
  .rs-bar{position:relative;height:10px;border-radius:5px;background:#ECECF0}.rs-bar>i{display:block;height:10px;border-radius:5px;background:#9C45FD}.rs-bar>b{position:absolute;top:-4px;width:2px;height:18px;background:#1B1B1F}
  /* портфель */
  .rs-pf{display:flex;flex-direction:column;gap:8px;padding:0 24px 12px;background:#fff}
  html.bg-w .wbm section.list .rs-pf{padding:0 16px 12px}
  .sp-left [data-rs=pf]{display:none!important}
  .rs-pf .rs-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .rs-pf .rs-fl{flex-wrap:nowrap}.rs-pf .rs-left{display:flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0;overflow-x:auto;scrollbar-width:none;padding:2px 0}.rs-pf .rs-left::-webkit-scrollbar{display:none}.rs-pf .rs-left.rs-ovf{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 40px),transparent)}.rs-pf .rs-left.rs-ovf.rs-end{-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(to left,#000 calc(100% - 40px),transparent)}
  .rs-pf .rs-right{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
  .rs-pf .rs-cnt{font-size:13px;color:#6E6E7A}
  .rs-pf .rs-ghost{border-style:dashed;color:#6B2BD9}
  .rs-pf .rs-sep{width:1px;height:20px;background:#E4E4EA;margin:0 2px}
  .rs-qf{position:relative}.rs-qx{display:none;border:0;background:none;padding:0 0 0 2px;margin-right:-4px;font:inherit;font-size:12px;color:#8E8E99;cursor:pointer}.rs-qf:hover .rs-qx,.rs-qf:focus-within .rs-qx{display:inline}.rs-qx:hover{color:#1B1B1F}
  .wbm section.list.rs-promo > .tbar .flt-btn{display:none!important}
  .rs-tag{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:6px;background:#F3EBFF;color:#6B2BD9;font-size:11px;font-weight:600;margin-right:4px}
  .rs-pop{position:fixed;z-index:1200;width:340px;padding:16px;border-radius:16px;background:#fff;box-shadow:0 12px 32px rgba(20,20,30,.18),0 0 0 1px rgba(20,20,30,.06);display:flex;flex-direction:column;gap:10px;font-family:Inter,system-ui,sans-serif;color:#1B1B1F}
  .rs-pop textarea,.rs-pop input[type=text]{width:100%;box-sizing:border-box;border:0;border-radius:10px;background:#F2F2F5;padding:10px 12px;font:inherit;font-size:14px;outline:0;resize:vertical}
  .rs-pop textarea:focus,.rs-pop input[type=text]:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #9C45FD}
  /* модальное окно */
  .rs-ov{position:fixed;inset:0;z-index:1100;background:rgba(27,27,31,.44);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;color:#1B1B1F;animation:rsIn .16s ease}
  @keyframes rsIn{from{opacity:0}to{opacity:1}}
  @keyframes rsToast{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:none}}
  .rs-dlg{width:min(1000px,100%);max-height:min(760px,100%);display:flex;flex-direction:column;background:#fff;border-radius:24px;box-shadow:0 24px 64px rgba(20,20,30,.28);overflow:hidden;animation:rsPop .22s cubic-bezier(.2,.8,.2,1)}
  @keyframes rsPop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
  .rs-dh{display:flex;align-items:flex-start;gap:16px;padding:20px 24px 16px;border-bottom:1px solid #F0F0F3}
  .rs-dh h3{margin:0;font-size:20px;line-height:28px;font-weight:600}
  .rs-x{width:36px;height:36px;flex:none;border:0;border-radius:10px;background:#F2F2F5;cursor:pointer;font-size:18px;line-height:1}
  .rs-x:hover{background:#E8E8ED}
  .rs-steps{display:flex;gap:6px;align-items:center;font-size:13px;color:#8E8E99;margin-left:auto;white-space:nowrap}
  .rs-steps b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#F2F2F5;font-size:12px;color:#5E5E69}
  .rs-steps .on{color:#1B1B1F;font-weight:600}.rs-steps .on b{background:#9C45FD;color:#fff}.rs-steps .ok b{background:#22A356;color:#fff}
  .rs-db{flex:1 1 auto;min-height:0;overflow:auto;padding:20px 24px;display:flex;flex-direction:column;gap:16px}
  .rs-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  .rs-tile{background:#F6F6F8;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}
  .rs-tile.p{background:#F3EBFF}.rs-tile.o{background:#FFF6EA}.rs-tile.g{background:#EAF7F0}.rs-tile.r{background:#FDEBEC}
  .rs-df{display:flex;align-items:center;gap:10px;padding:14px 24px;border-top:1px solid #F0F0F3;flex-wrap:wrap}
  .rs-df .sp{flex:1 1 auto}
  .rs-note{font-size:13px;line-height:18px;color:#5E5E69}
  .rs-spin{width:36px;height:36px;border-radius:50%;border:3px solid #EFE6FD;border-top-color:#9C45FD;animation:rsSp .8s linear infinite;margin:40px auto 8px}
  @keyframes rsSp{to{transform:rotate(360deg)}}
  /* Главная · Ключевые метрики: hover как у строк таблиц инструментов */
  main [role=button][aria-label*=": перейти к"]:hover{background:#FAFAFC!important;--tw-ring-shadow:0 0 #0000!important;box-shadow:none!important}
  main [role=button][aria-label*=": перейти к"]:active{background:#F5F5F8!important}
  .rs-toast{position:fixed;top:84px;right:24px;max-width:420px;animation:rsToast .2s ease;z-index:1300;padding:12px 18px;border-radius:12px;background:#1B1B1F;color:#fff;font:500 14px/20px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.2)}
  /* расписание */
  .rs-hm{display:grid;grid-template-columns:28px repeat(24,minmax(0,1fr));gap:2px;user-select:none}
  .rs-hm span{font-size:11px;color:#8E8E99;text-align:center;line-height:14px}
  .rs-hm i{height:20px;border-radius:4px;cursor:pointer;background:#ECECF0}
  .rs-hm i.on{background:var(--c)}
  .rs-heat{display:flex;gap:6px;align-items:center;font-size:12px;color:#6E6E7A}
  .rs-heat i{display:inline-block;width:14px;height:10px;border-radius:3px}
  .rs-cp{display:flex;flex-direction:column;gap:16px}
  .rs-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  @container (max-width:760px){.rs-2{grid-template-columns:1fr}}
  .rs-rule{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #F2F2F5;font-size:14px}
  .rs-rule:last-child{border-bottom:0}.rs-rule .t{flex:1 1 auto}
  .rs-rule input{width:56px;height:28px;border:0;border-radius:8px;background:#F2F2F5;text-align:right;padding:0 6px;font:inherit;font-size:13px}
  .rs-notes{display:flex;flex-direction:column;gap:8px}
  .rs-n{padding:10px 12px;border-radius:12px;background:#F6F6F8;font-size:14px;line-height:20px}
  .rs-n .rs-sub{margin-top:2px}
  .rs-ta{width:100%;box-sizing:border-box;min-height:64px;border:0;border-radius:12px;background:#F2F2F5;padding:10px 12px;font:inherit;font-size:14px;outline:0;resize:vertical}
  .rs-ta:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #9C45FD}
  .rs-in{height:32px;border:0;border-radius:8px;background:#F2F2F5;padding:0 10px;font:inherit;font-size:13px;outline:0}
  .rs-in:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #9C45FD}
  .rs-dg{display:flex;flex-direction:column;gap:8px}
  .rs-dg .it{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#F6F6F8}
  .wba-row .rs-ask{display:inline-flex;align-items:center;gap:6px}
  `;
  const st = document.createElement('style'); st.id = 'rs-css'; st.textContent = css; document.head.appendChild(st);

  const toast = msg => { const t = el(`<div class="rs-toast" role="status">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };

  /* ---------- журнал правок (общий для экранов) ---------- */
  const journal = {
    all() { return store.get('journal', []); },
    add(items) { const j = this.all(); store.set('journal', [...items, ...j].slice(0, 200)); }
  };

  /* =====================================================================
     1. НАБОР ИЗМЕНЕНИЙ: предпросмотр → применение → отчёт → откат
     ===================================================================== */
  function openChangeSet(o) {
    const rows = o.rows.map((r, i) => ({ ...r, i, on: !r.skip }));
    const ov = el(`<div class="rs-ov" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><div class="rs-dlg"></div></div>`);
    const dlg = ov.firstElementChild;
    let stage = 'preview', report = null;
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });

    const steps = () => {
      const s = ['Предпросмотр', 'Применение', 'Отчёт'], idx = stage === 'preview' ? 0 : stage === 'applying' ? 1 : 2;
      return `<div class="rs-steps">${s.map((t, i) => `<span class="${i < idx ? 'ok' : i === idx ? 'on' : ''}"><b>${i < idx ? '✓' : i + 1}</b> ${t}</span>`).join('<span>—</span>')}</div>`;
    };
    const head = sub => `<div class="rs-dh"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><h3>${esc(o.title)}</h3><span class="rs-k">${esc(sub)}</span></div>${steps()}<button class="rs-x" data-a="close" aria-label="Закрыть">×</button></div>`;

    function render() {
      const sel = rows.filter(r => r.on), skipped = rows.filter(r => r.skip);
      if (stage === 'preview') {
        const reasons = {}; skipped.forEach(r => { reasons[r.skip] = (reasons[r.skip] || 0) + 1; });
        dlg.innerHTML = head(o.source || 'Проверьте масштаб и исключения до применения') + `
        <div class="rs-db">
          <div class="rs-tiles">
            <div class="rs-tile p"><span class="rs-k">Будет изменено</span><span class="rs-b">${sel.length}</span><span class="rs-sub">${esc(o.unit || 'изменений')}</span></div>
            <div class="rs-tile o"><span class="rs-k">Пропущено</span><span class="rs-b">${skipped.length}</span><span class="rs-sub">${Object.entries(reasons).map(([k, v]) => `${v} — ${esc(k.charAt(0).toLowerCase() + k.slice(1))}`).join('<br>') || 'нет'}</span></div>
            <div class="rs-tile"><span class="rs-k">${esc((o.spend && o.spend.label) || 'Расход в день')}</span><span class="rs-b" style="font-size:20px">${esc((o.spend && o.spend.value) || 'без изменений')}</span><span class="rs-sub">${esc((o.spend && o.spend.sub) || '')}</span></div>
            <div class="rs-tile"><span class="rs-k">${esc((o.forecast && o.forecast.label) || 'Прогноз')}</span><span class="rs-b" style="font-size:20px">${esc((o.forecast && o.forecast.value) || '—')}</span><span class="rs-sub">${esc((o.forecast && o.forecast.sub) || '')}</span></div>
          </div>
          <table class="rs-tbl"><thead><tr><th style="width:28px"><input type="checkbox" data-a="all" aria-label="Включить все" ${sel.length === rows.length - skipped.length ? 'checked' : ''}></th><th>Объект</th><th>Что меняем</th><th>Было → станет</th><th>Почему</th><th>Статус</th></tr></thead>
          <tbody>${rows.map(r => `<tr class="${r.skip ? 'skip' : ''}">
            <td><input type="checkbox" data-a="row" data-i="${r.i}" aria-label="Включить ${esc(r.name)}" ${r.on ? 'checked' : ''} ${r.skip ? 'disabled' : ''}></td>
            <td><b style="font-weight:500">${esc(r.name)}</b>${r.meta ? `<div class="rs-sub">${esc(r.meta)}</div>` : ''}</td>
            <td>${esc(r.change)}</td>
            <td style="white-space:nowrap">${esc(r.before || '—')} → <b style="font-weight:600">${esc(r.after || '—')}</b></td>
            <td class="rs-sub" style="font-size:13px;line-height:18px">${esc(r.why || '')}</td>
            <td>${r.skip ? `<span class="rs-src ext">Пропущено</span><div class="rs-sub" style="margin-top:4px">${esc(r.skip)}</div>` : r.on ? '<span class="rs-src auto" style="background:#EAF7F0;color:#17693A">Будет применено</span>' : '<span class="rs-src me">Не выбрано</span>'}</td></tr>`).join('')}</tbody></table>
        </div>
        <div class="rs-df"><label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" data-a="rule">Сохранить как правило и применять такие наборы раз в час</label><span class="sp"></span>
          <button class="rs-btn" data-a="close">Отмена</button><button class="rs-btn p" data-a="apply" ${sel.length ? '' : 'disabled'}>Применить ${sel.length}</button></div>`;
      } else if (stage === 'applying') {
        dlg.innerHTML = head('Применяем изменения…') + `<div class="rs-db" style="align-items:center;justify-content:center;min-height:260px"><div class="rs-spin"></div><div class="rs-note">Отправляем ${rows.filter(r => r.on).length} изменений в аукцион</div></div>`;
      } else if (stage === 'report') {
        const ok = report.ok, bad = report.bad;
        dlg.innerHTML = head(report.undone ? 'Изменения отменены' : `Применено ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} · запись в журнале кампаний`) + `
        <div class="rs-db">
          <div class="rs-tiles">
            <div class="rs-tile ${report.undone ? '' : 'g'}"><span class="rs-k">${report.undone ? 'Возвращено' : 'Успешно'}</span><span class="rs-b ${report.undone ? '' : 'rs-grn'}">${ok.length}</span><span class="rs-sub">${report.undone ? 'параметры как до применения' : 'ставки обновятся в аукционе за 5 минут'}</span></div>
            <div class="rs-tile ${bad.length ? 'r' : ''}"><span class="rs-k">С ошибкой</span><span class="rs-b ${bad.length ? 'rs-red' : ''}">${bad.length}</span><span class="rs-sub">${bad.length ? 'причины ниже, можно повторить' : 'нет'}</span></div>
            <div class="rs-tile"><span class="rs-k">Пропущено до применения</span><span class="rs-b">${rows.filter(r => r.skip).length}</span><span class="rs-sub">видно в предпросмотре</span></div>
            <div class="rs-tile"><span class="rs-k">Откат</span><span class="rs-b" style="font-size:20px">${report.undone ? 'выполнен' : '24 часа'}</span><span class="rs-sub">${report.undone ? '' : 'одной кнопкой для всего набора'}</span></div>
          </div>
          ${bad.length ? `<div><b style="font-size:15px">Не применено</b><table class="rs-tbl" style="margin-top:6px"><thead><tr><th>Объект</th><th>Изменение</th><th>Причина</th><th></th></tr></thead><tbody>${bad.map(r => `<tr class="warn"><td>${esc(r.name)}</td><td>${esc(r.change)}: ${esc(r.after)}</td><td class="rs-sub" style="font-size:13px">${esc(r.err)}</td><td><button class="rs-btn sm" data-a="retry" data-i="${r.i}">Повторить</button></td></tr>`).join('')}</tbody></table></div>` : ''}
          ${report.rule ? '<div class="rs-note">Правило сохранено: такие наборы будут собираться раз в час и ждать подтверждения в уведомлениях и на Обзоре.</div>' : ''}
        </div>
        <div class="rs-df"><span class="sp"></span>${report.undone ? '' : `<button class="rs-btn" data-a="undo">Откатить все ${ok.length}</button>`}<button class="rs-btn p" data-a="close">Готово</button></div>`;
      }
    }
    dlg.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'close') close();
      if (a === 'apply') {
        const rule = !!dlg.querySelector('[data-a=rule]:checked');
        stage = 'applying'; render();
        try { o.onApply && o.onApply(rows.filter(r => r.on)); } catch (err) { /* прототип */ }
        setTimeout(() => {
          const sel = rows.filter(r => r.on);
          const errIdx = sel.length >= 3 ? sel.reduce((m, r) => hash(r.name + r.change) > hash(m.name + m.change) ? r : m, sel[0]).i : -1;
          const bad = sel.filter(r => r.i === errIdx).map(r => ({ ...r, err: o.errorReason || 'Объект изменили вручную во время применения — повторите' }));
          report = { ok: sel.filter(r => r.i !== errIdx), bad, rule };
          journal.add(report.ok.map(r => ({ id: r.id || '', name: r.name, text: `${r.change}: ${r.before || '—'} → ${r.after || '—'}`, src: o.src || 'me', at: Date.now() })));
          stage = 'report'; render();
        }, 900);
      }
      if (a === 'retry') { const i = +b.dataset.i; const r = report.bad.find(x => x.i === i); report.bad = report.bad.filter(x => x.i !== i); if (r) report.ok.push(r); render(); toast('Изменение применено'); }
      if (a === 'undo') { report.undone = true; render(); toast('Набор изменений отменён'); }
    });
    dlg.addEventListener('change', e => {
      const b = e.target; if (!b.dataset) return;
      if (b.dataset.a === 'row') { rows[+b.dataset.i].on = b.checked; render(); }
      if (b.dataset.a === 'all') { rows.forEach(r => { if (!r.skip) r.on = b.checked; }); render(); }
    });
    render(); document.body.appendChild(ov);
    setTimeout(() => { const f = dlg.querySelector('[data-a=apply]'); f && f.focus(); }, 30);
  }
  window.rsOpenChangeSet = openChangeSet;
  /* Массовые правки без окна: применяем сразу, итог и отмена — в уведомлении */
  function applyQuick(o) {
    const ok = o.rows.filter(r => !r.skip), sk = o.rows.filter(r => r.skip);
    try { o.onApply && o.onApply(ok); } catch (err) { /* прототип */ }
    journal.add(ok.map(r => ({ id: r.id || '', name: r.name, text: `${r.change}: ${r.before || '—'} → ${r.after || '—'}`, src: o.src || 'me', at: Date.now() })));
    const reasons = {}; sk.forEach(r => { reasons[r.skip] = (reasons[r.skip] || 0) + 1; });
    const skTxt = Object.entries(reasons).map(([k, v]) => `${k.charAt(0).toLowerCase() + k.slice(1)}${v > 1 ? ` (${v})` : ''}`).join('; ');
    $$('.rs-toast').forEach(t => t.remove());
    const t = el(`<div class="rs-toast" role="status" style="display:flex;gap:16px;align-items:center;max-width:720px"><span>${esc(o.done || 'Готово')}${sk.length ? `<br><span style="color:#BDBDC7;font-size:13px">Пропущено ${sk.length}: ${esc(skTxt)}</span>` : ''}</span>${o.undo === false ? '' : '<button type="button" style="flex:none;border:0;background:none;color:#C9B8FF;font:600 14px Inter,system-ui,sans-serif;cursor:pointer">Отменить</button>'}</div>`);
    document.body.appendChild(t);
    const b = t.querySelector('button'); if (b) b.addEventListener('click', () => { try { o.onUndo && o.onUndo(); } catch (e) {} t.remove(); toast('Изменения отменены'); });
    setTimeout(() => t.remove(), sk.length ? 7000 : 5000);
  }


  /* ---------- чтение таблицы списка ---------- */
  const headers = root => $$('.tr.th > *', root).map(c => c.innerText.trim().split('\n')[0]);
  function cell(row, name, root) {
    const hs = headers(root); const i = hs.findIndex(h => h.startsWith(name)); if (i < 0) return '';
    const c = row.children[i]; return c ? c.innerText.trim().split('\n')[0] : '';
  }
  function info(r, root) {
    const t = r.innerText, a = r.querySelector('.ename,.pname');
    return {
      name: a ? a.textContent.trim() : t.split('\n')[0], id: (t.match(/ID\s*(\d+)/) || t.match(/Арт\.\s*(\d+)/) || [])[1] || '',
      prod: r.classList.contains('prow'), paused: /Приостановлена/.test(t), cpm: /\bCPM\b/.test(t),
      budget: cell(r, 'Остаток бюджета', root), limit: cell(r, 'Дневной лимит', root), spend: cell(r, 'Затраты', root), ddr: cell(r, 'Доля затрат', root)
    };
  }
  function selected() {
    const root = $('.wbm section.list'); if (!root) return [];
    const rs = $$('.tr:not(.th)', root).filter(r => { const cb = r.querySelector('.cb'); return cb && cb.checked; });
    const camps = rs.filter(r => !r.classList.contains('prow')).map(r => info(r, root));
    rs.filter(r => r.classList.contains('prow') && !r.classList.contains('open')).forEach(r => camps.push({ ...info(r, root), name: info(r, root).name + ' — все кампании товара' }));
    return camps;
  }
  const SKIP = {
    budget: ['Кампанией управляет внешний сервис через API', 'Кампания на модерации'],
    limit: ['Лимит ниже минимального для кампании — нужно от 500 ₽', 'Кампанией управляет внешний сервис через API'],
    zones: ['Нельзя выключить последнюю зону показов', 'Кампания на модерации'],
    bid: ['Ставка уже на минимуме WB', 'Ставкой управляет внешний сервис через API'],
    status: ['Нет остатков товара на складах', 'Бюджет кампании 0 ₽ — сначала пополните']
  };
  const kindOf = t => /Бюджет/i.test(t) ? 'budget' : /лимит/i.test(t) ? 'limit' : /Зон/i.test(t) ? 'zones' : /Став|Кластер|биддер/i.test(t) ? 'bid' : 'status';
  // действия из кабинета применяются всегда: случайных пропусков («управляет внешний сервис» и т. п.) нет
  const skipFor = () => null; void SKIP;

  /* ---------- перехват массовых действий прототипа ---------- */
  let bypass = false;
  document.addEventListener('click', e => {
    if (bypass) return;
    const btn = e.target.closest('button'); if (!btn) return;
    // шторка массового действия: «Сохранить»
    const dr = btn.closest('.dr');
    if (dr && /^\s*(Сохранить|Применить|Пополнить на|Установить|Изменить|Поднять|Снизить)/.test(btn.textContent) && !btn.closest('[role=menu]') && /Выбрано\s+\d+/.test(dr.innerText)) {
      const sel = selected(); if (!sel.length) return;
      e.preventDefault(); e.stopPropagation();
      const title = ((dr.querySelector('.dr-t') || dr.querySelector('h1,h2') || {}).textContent || 'Массовое изменение').trim();
      const kind = kindOf(title);
      const vals = $$('input', dr).filter(i => (i.type === 'text' || i.type === 'number') && i.value).map(i => i.value);
      const amount = num(vals[0]);
      const rows = sel.map(r => {
        let before = kind === 'limit' ? r.limit : r.budget, after = vals.length ? vals[0] + (/₽/.test(vals[0]) ? '' : ' ₽') : 'новые настройки';
        if (kind === 'budget' && !isNaN(amount)) { const b = num(r.budget); after = isNaN(b) ? '+' + fmt(amount) + ' ₽' : fmt(b + amount) + ' ₽'; }
        if (kind === 'zones') { before = 'текущие зоны'; after = 'как в шторке'; }
        return { name: r.name, id: r.id, meta: r.id ? 'ID ' + r.id : '', change: title.replace(/ кампании$/, ''), before: before || '—', after, why: kind === 'budget' && !isNaN(amount) ? 'Пополнение с единого счёта' : '', skip: null };
      });
      const n = rows.filter(r => !r.skip).length;
      applyQuick({ undo: false, done: kind === 'budget' && !isNaN(amount) ? `Бюджет пополнен на ${fmt(amount)} ₽ у каждой из ${n} ${n === 1 ? 'кампании' : 'кампаний'}` : `${title.replace(/ кампании$/, '')}: применено к ${n} ${n === 1 ? 'кампании' : 'кампаниям'}`,
        title: `${title}: ${sel.length} ${sel.length === 1 ? 'кампания' : sel.length < 5 ? 'кампании' : 'кампаний'}`,
        source: 'Массовое действие из списка Продвижения', unit: 'кампаний', rows,
        spend: kind === 'budget' && !isNaN(amount) ? { label: 'Спишется с единого счёта', value: fmt(amount * n) + ' ₽', sub: `${n} × ${fmt(amount)} ₽` } : { label: 'Затронет расход', value: kind === 'limit' ? 'да' : 'нет', sub: kind === 'limit' ? 'дневные лимиты выбранных кампаний' : '' },
        forecast: { label: 'Кампании без показов', value: kind === 'status' ? '—' : '0', sub: 'после применения' },
        onApply: on => {
          // кампании с бюджетом на товаре: пополнение уходит в общий бюджет товара
          if (kind === 'budget' && !isNaN(amount)) { const byArt = {}; on.forEach(r => { if (pbLocked(r.id)) { const a = campToArt[r.id]; byArt[a] = (byArt[a] || 0) + amount; } }); Object.entries(byArt).forEach(([a, add]) => { const c = pbAll()[a] || {}; pbSet(a, { ...c, total: (c.total || 0) + add }); }); if (Object.keys(byArt).length) setTimeout(ensureProductBudget, 50); }
          // снять выбор с пропущенных и исключённых строк, чтобы прототип применил только набор
          const keep = new Set(on.map(r => r.id));
          const root = $('.wbm section.list');
          $$('.tr.nested', root).forEach(r => { const i = info(r, root), cb = r.querySelector('.cb'); if (cb && cb.checked && i.id && !keep.has(i.id)) cb.click(); });
          setTimeout(() => { const b2 = $$('.dr button').find(b => /^\s*(Сохранить|Применить|Пополнить на|Установить|Изменить|Поднять|Снизить)/.test(b.textContent)) || btn; bypass = true; try { b2.click(); } finally { bypass = false; } }, 60);
        }
      });
      return;
    }
    // меню «Статус» в панели массовых действий
    const mw = btn.closest('.mb-w');
    if (mw && !btn.hasAttribute('aria-haspopup') && /Запустить|Приостановить|Завершить/.test(btn.textContent)) {
      const sel = selected(); if (!sel.length) return;
      e.preventDefault(); e.stopPropagation();
      const target = /Запустить/.test(btn.textContent) ? 'Активна' : /Приостановить/.test(btn.textContent) ? 'Приостановлена' : 'Завершена';
      applyQuick({ undo: false, done: `Статус «${target}»: ${sel.length} ${sel.length === 1 ? 'кампания' : sel.length < 5 ? 'кампании' : 'кампаний'}`, 
        title: `Статус: ${target.toLowerCase()} · ${sel.length} кампаний`, source: 'Массовое действие из списка Продвижения', unit: 'кампаний',
        rows: sel.map(r => ({ name: r.name, id: r.id, meta: r.id ? 'ID ' + r.id : '', change: 'Статус', before: r.paused ? 'Приостановлена' : 'Активна', after: target, skip: target === 'Активна' ? skipFor(r, 'status') : null, why: target === 'Активна' && r.paused ? 'Была на паузе' : '' })),
        onApply: () => { bypass = true; try { btn.click(); } finally { bypass = false; } }
      });
    }
  }, true);

  /* ---------- панель массовых действий: тег ---------- */
  function ensureMassBar() {
    const mb = $('.wbm .mb'); if (!mb || mb.querySelector('.rs-mbtag')) return;
    const b = el(`<button class="mb-b rs-mbtag" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4a1 1 0 011-1h8l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.5"/></svg>Тег</button>`);
    const ref = mb.querySelector('.mb-w') || mb.lastElementChild; mb.insertBefore(b, ref ? ref.nextSibling : null);
    b.addEventListener('click', ev => {
      ev.stopPropagation();
      const sel = selected(); const r = b.getBoundingClientRect();
      const addTag = v => { const tags = store.get('tags', {}); sel.forEach(s => { const k = s.id || s.name; tags[k] = [...new Set([...(tags[k] || []), v])]; }); store.set('tags', tags); toast(`Тег «${v}» добавлен: ${sel.length}`); paintTags(); };
      const pp = popover(r.left, r.top - 200, `<b>Тег для ${sel.length} ${sel.length === 1 ? 'объекта' : 'объектов'}</b>${allTags().length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${allTags().map(x => `<button class="rs-tsug" data-pick="${esc(x.t)}">+ ${esc(x.t)}</button>`).join('')}</div>` : ''}<input type="text" data-k="tag" placeholder="Новый тег: новый год, хит, Анна"><div class="rs-sub">Теги видны в списке и работают как фильтр. Можно задать ответственного: «Анна».</div><div class="rs-row" style="justify-content:flex-end"><button class="rs-btn p" data-ok>Добавить</button></div>`, pop => {
        const v = pop.querySelector('[data-k=tag]').value.trim(); if (!v) return; addTag(v);
      });
      pp.style.top = Math.max(12, r.top - pp.offsetHeight - 8) + 'px';
      pp.addEventListener('click', e2 => { const k = e2.target.closest('[data-pick]'); if (k) { addTag(k.dataset.pick); pp.remove(); } });
    });
  }

  function popover(x, y, html, onOk) {
    $$('.rs-pop').forEach(p => p.remove());
    const p = el(`<div class="rs-pop" role="dialog">${html}</div>`);
    document.body.appendChild(p);
    const w = 340, left = Math.max(12, Math.min(x, innerWidth - w - 12)), top = Math.max(12, Math.min(y, innerHeight - p.offsetHeight - 12));
    p.style.left = left + 'px'; p.style.top = top + 'px';
    const first = p.querySelector('input,textarea'); first && first.focus();
    const off = e => { if (!p.contains(e.target)) { p.remove(); document.removeEventListener('mousedown', off, true); } };
    setTimeout(() => document.addEventListener('mousedown', off, true), 0);
    p.addEventListener('click', e => { if (e.target.closest('[data-ok]')) { onOk(p); p.remove(); document.removeEventListener('mousedown', off, true); } });
    p.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { onOk(p); p.remove(); } if (e.key === 'Escape') p.remove(); });
    return p;
  }

  /* =====================================================================
     2. ПОРТФЕЛЬ: виды, фильтры по порогам, список ID, теги
     ===================================================================== */
  const pf = Object.assign({ pause: '', tags: [] }, store.get('pf', { ddr: { on: false, v: 10 }, spend: { on: false, v: 2000 }, ids: [], tag: '', view: 'all' }));
  if (pf.tag) { pf.tags = [...new Set([...(pf.tags || []), pf.tag])]; } delete pf.tag; if (!Array.isArray(pf.tags)) pf.tags = [];
  // все созданные теги: из меток объектов, по частоте
  const allTags = () => { const c = {}; Object.values(store.get('tags', {})).flat().forEach(t => { c[t] = (c[t] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru')).map(([t, n]) => ({ t, n })); };
  // причины приостановки (демо-данные прототипа; в продукте приходят с бэкенда)
  const PAUSE = { budget: 'Закончился бюджет', stock: 'Закончились остатки', limit: 'Достигнут дневной лимит', manual: 'Приостановлено вручную' };
  const PAUSE_BY_ID = { 41779586: 'limit', 41829519: 'budget', 41829520: 'stock', 41779652: 'stock', 41779651: 'stock', 41738807: 'budget', 41738836: 'manual', 41738852: 'manual', 41738872: 'budget' };
  // демо-данные под причины: у кампаний «бюджет» остаток 0 ₽, у товара «остатки» — 0 шт
  const DEMO_ZERO_STOCK = ['208730871'];
  // сколько было в бюджете у обнулённых демо-кампаний — вычитаем из суммы кампаний товара
  const DEMO_BUDGET_CUT = { 170119985: 1000, 299579257: 3000, 6801245: 2000 };
  const pauseReason = id => PAUSE_BY_ID[id] || 'manual';
  // причина по данным строки: 0 ₽ в остатке бюджета → бюджет; 0 шт у товара → остатки; иначе — вручную
  const budgetLeft = (r, root) => { const bi = headers(root).findIndex(h => h.startsWith('Остаток бюджета')), c = r.children[bi], bv = c && c.querySelector('.bcell .bv'); return bv ? num(bv.textContent) : NaN; };
  // дневной лимит: у кампании задан лимит и расход за сегодня его достиг (в прототипе нет расхода за сегодня — демо-отметка)
  const limitReached = r => PAUSE_BY_ID[(r.innerText.match(/ID\s*(\d+)/) || [])[1]] === 'limit';
  const reasonOf = (r, root, stockZero) => budgetLeft(r, root) === 0 ? 'budget' : stockZero ? 'stock' : limitReached(r) ? 'limit' : 'manual';
  function applyPauseDemo(root) {
    const bi = headers(root).findIndex(h => h.startsWith('Остаток бюджета')); if (bi < 0) return;
    $$('.tblwrap .tr.nested', root).forEach(r => {
      const id = (r.innerText.match(/ID\s*(\d+)/) || [])[1]; if (PAUSE_BY_ID[id] !== 'budget' || !isPaused(r)) return;
      const bc = r.children[bi] && r.children[bi].querySelector('.bcell'), bv = bc && bc.querySelector('.bv'); if (!bv) return;
      const t = [...bv.childNodes].find(n => n.nodeType === 3); if (t && t.nodeValue !== '0 ₽') t.nodeValue = '0 ₽';
      if (bc.getAttribute('aria-label') !== 'Бюджет: 0 ₽') bc.setAttribute('aria-label', 'Бюджет: 0 ₽');
    });
    $$('.tblwrap .tr.prow', root).forEach(r => {
      const art = (r.innerText.match(/Арт\.\s*(\d+)/) || [])[1]; if (!DEMO_ZERO_STOCK.includes(art)) return;
      const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n, after = false;
      while ((n = w.nextNode())) { if (/Остаток/.test(n.nodeValue)) { after = true; continue; } if (after && /^\s*[\d\s]+\s*$/.test(n.nodeValue)) { if (n.nodeValue !== '0') n.nodeValue = '0'; break; } }
    });
  }
  const stockOf = p => { const m = p && p.innerText.match(/Остаток\s*([\d\s]+)\s*шт/); return m ? num(m[1]) : NaN; };
  const isPaused = r => /Приостановлена/.test((r.querySelector('.badge') || {}).textContent || '');
  const pauseCount = k => Object.values(PAUSE_BY_ID).filter(v => k === 'all' || v === k).length;
  const VIEWS = [
    { k: 'all', l: 'Все', set: () => { pf.ddr.on = false; pf.spend.on = false; pf.ids = []; pf.tags = []; pf.pause = ''; } },
    { k: 'ddr', l: 'Доля затрат выше порога', set: () => { pf.ddr.on = true; pf.spend.on = false; pf.ids = []; pf.tags = []; pf.pause = ''; } },
    { k: 'spend', l: 'Крупный расход', set: () => { pf.ddr.on = false; pf.spend.on = true; pf.ids = []; pf.tags = []; pf.pause = ''; } },
    { k: 'mine', l: 'Мои: Анна', set: () => { pf.ddr.on = false; pf.spend.on = false; pf.ids = []; pf.tags = ['Анна']; pf.pause = ''; } }
  ];
  const savedViews = () => store.get('views', []);
  // быстрые фильтры: сохранённый набор условий строки фильтров
  const quickList = () => store.get('quick', []);
  const pick = x => ({ ddr: { ...x.ddr }, spend: { ...x.spend }, pause: x.pause || '', tags: [...(x.tags || [])], ids: [...(x.ids || [])] });
  const quickActive = q => JSON.stringify(pick(q.pf)) === JSON.stringify(pick(pf));
  const hasCond = x => x.ddr.on || x.spend.on || x.pause || (x.tags || []).length || (x.ids || []).length;
  const quickSummary = x => [x.ddr.on && `Доля затрат > ${x.ddr.v} %`, x.spend.on && `Затраты > ${fmt(x.spend.v)} ₽`, x.pause && (x.pause === 'all' ? 'Приостановленные' : PAUSE[x.pause]), (x.tags || []).length && `Теги: ${x.tags.join(', ')}`, (x.ids || []).length && `ID и артикулы: ${x.ids.length}`].filter(Boolean).join(' · ');
  function pfBar() {
    const sv = savedViews(), tags = [...new Set(Object.values(store.get('tags', {})).flat())];
    return `<div class="rs-pf" data-rs="pf">
      <!-- строка «Виды» скрыта по решению дизайна; механика видов осталась в коде -->
      <div class="rs-line rs-fl">
        <div class="rs-left">${quickList().map((q, i) => `<span class="rs-chip rs-qf ${quickActive(q) ? 'on' : ''}" data-qf="${i}" role="button" tabindex="0" title="${esc(quickSummary(q.pf))}">${esc(q.name)}<button class="rs-qx" data-qx="${i}" aria-label="Удалить быстрый фильтр ${esc(q.name)}">✕</button></span>`).join('')}${quickList().length ? '<span class="rs-sep"></span>' : ''}
        <label class="rs-chip ${pf.ddr.on ? 'on' : ''}"><input type="checkbox" data-f="ddr" ${pf.ddr.on ? 'checked' : ''}>Доля затрат &gt; <input type="text" inputmode="decimal" data-fv="ddr" value="${pf.ddr.v}" aria-label="Порог доли затрат"> %</label>
        <label class="rs-chip ${pf.spend.on ? 'on' : ''}"><input type="checkbox" data-f="spend" ${pf.spend.on ? 'checked' : ''}>Затраты &gt; <input type="text" inputmode="numeric" data-fv="spend" value="${pf.spend.v}" aria-label="Порог затрат"> ₽</label>
        ${pf.ids.length ? `<button class="rs-chip on" data-ids title="${esc(pf.ids.join(', '))}">ID и артикулы: ${pf.ids.length} ✕</button>` : ''}
        <button class="rs-chip ${pf.pause ? 'on' : ''}" data-pausef>${pf.pause ? `${pf.pause === 'all' ? 'Приостановленные: все' : PAUSE[pf.pause]} ✕` : 'Приостановленные ▾'}</button>
        <button class="rs-chip ${pf.tags.length ? 'on' : ''}" data-tagf>${pf.tags.length ? `${pf.tags.length === 1 ? 'Тег' : 'Теги'}: ${esc(pf.tags.join(', '))} ✕` : 'Тег или ответственный ▾'}</button>
        </div>
        <span class="rs-right"><span class="rs-cnt" data-cnt></span>
        <button class="rs-chip rs-ghost" data-qnew>+ Быстрый фильтр</button>
        <button class="rs-chip" data-allf><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Все фильтры</button></span>
      </div>
      <datalist id="rs-tags">${tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist>
    </div>`;
  }
  // фильтры портфеля действуют только на «Продвижение › Продвигаемые товары»
  const onPromoted = () => { if (!/#\/tools\/promotion/.test(location.hash)) return false; const t = [...document.querySelectorAll('.wbm [role=tab]')].find(x => /Продвигаемые товары/.test(x.textContent)); return !t || t.getAttribute('aria-selected') === 'true'; };
  const unhide = () => $$('.wbm [data-rsh]').forEach(r => { r.style.removeProperty('display'); delete r.dataset.rsh; });
  // поиск: список ID или артикулов, вставленный или введённый в строку поиска, превращается в фильтр
  const parseIds = v => (v || '').split(/[\s,;]+/).filter(x => /^\d{4,}$/.test(x));
  function setIds(ids) { pf.ids = ids; pf.view = ''; store.set('pf', pf); const b = $('.wbm [data-rs=pf]'); b && b.remove(); ensurePortfolio(); applyFilter(); }
  const clearSearch = inp => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(inp, ''); inp.dispatchEvent(new Event('input', { bubbles: true })); };
  document.addEventListener('paste', e => {
    const inp = e.target.closest && e.target.closest('.wbm .srch-in'); if (!inp || !onPromoted()) return;
    const ids = parseIds((e.clipboardData || window.clipboardData).getData('text'));
    if (ids.length < 2) return;
    e.preventDefault(); setIds([...new Set(ids)]); toast(`Найдём по списку: ${ids.length} ID и артикулов`);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const inp = e.target.closest && e.target.closest('.wbm .srch-in'); if (!inp || !onPromoted()) return;
    const ids = parseIds(inp.value); if (ids.length < 2) return;
    e.preventDefault(); clearSearch(inp); setIds([...new Set(ids)]);
  }, true);
  function ensureSearchHint() {
    const lf = $('.wbm .rs-pf .rs-left'); if (lf) { const o = lf.scrollWidth > lf.clientWidth + 1, end = o && lf.scrollLeft + lf.clientWidth >= lf.scrollWidth - 2; if (lf.classList.contains('rs-ovf') !== o) lf.classList.toggle('rs-ovf', o); if (lf.classList.contains('rs-end') !== end) lf.classList.toggle('rs-end', end); if (!lf.dataset.sc) { lf.dataset.sc = 1; lf.addEventListener('scroll', () => ensureSearchHint(), { passive: true }); lf.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { lf.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false }); } }
    const sl = $('.wbm section.list'); if (sl && sl.classList.contains('rs-promo') !== onPromoted()) sl.classList.toggle('rs-promo', onPromoted());
    const inp = $('.wbm section.list .srch-in'); if (!inp) return;
    const ph = onPromoted() ? 'Артикул, название, ID — можно вставить список' : 'Артикул, название товара или кампании';
    if (inp.placeholder !== ph) inp.placeholder = ph;
  }
  function applyFilter() {
    const root = $('.wbm section.list'); if (!root || root.closest('.sp-left') || !onPromoted()) { unhide(); return; }
    // фильтр по кампаниям: раскрываем свёрнутые товары, чтобы их кампании попали в выборку
    if (pf.pause) $$('.tr.prow .pchev[aria-expanded="false"]', root).forEach(b => b.click());
    applyPauseDemo(root);
    const rows = $$('.tblwrap .tr:not(.th)', root); if (!rows.length) return;
    const tags = store.get('tags', {});
    const test = r => {
      const i = info(r, root);
      if (pf.ddr.on && !(num(i.ddr) > pf.ddr.v)) return false;
      if (pf.spend.on && !(num(i.spend) > pf.spend.v)) return false;
      if (pf.ids.length && !pf.ids.some(x => r.innerText.includes(x))) return false;
      if (pf.tags.length && !(tags[i.id] || tags[i.name] || []).some(t => pf.tags.includes(t))) return false;
      if (pf.pause) { if (!r.classList.contains('nested') || !isPaused(r)) return false; if (pf.pause !== 'all') { let p = r.previousElementSibling; while (p && !p.classList.contains('prow')) p = p.previousElementSibling; if (reasonOf(r, root, stockOf(p) === 0) !== pf.pause) return false; } }
      return true;
    };
    let shown = 0, total = 0, group = [];
    const flush = () => {
      if (!group.length) return;
      const [p, ...kids] = group, km = kids.map(test), pm = test(p), any = pm || km.some(Boolean);
      p.style.display = any ? '' : 'none'; if (any) delete p.dataset.rsh; else p.dataset.rsh = '1';
      kids.forEach((k, j) => { const sh = (km[j] || (pm && !pf.ids.length && !pf.tags.length && !pf.pause)) && any; k.style.display = sh ? '' : 'none'; if (sh) delete k.dataset.rsh; else k.dataset.rsh = '1'; });
      total++; if (any) shown++; group = [];
    };
    rows.forEach(r => { if (r.classList.contains('prow') || !r.classList.contains('nested')) { flush(); group = [r]; } else group.push(r); });
    flush();
    const c = $('[data-cnt]', root); if (c) c.textContent = (pf.ddr.on || pf.spend.on || pf.ids.length || pf.tags.length || pf.pause) ? `${shown} из ${total} товаров` : '';
  }
  function paintPauseReasons() {
    if (!onPromoted()) { $$('.rs-preason').forEach(n => n.remove()); return; }
    $$('.wbm section.list .tr.nested').forEach(r => {
      const bd = r.querySelector('.badge'); if (!bd) return;
      const id = (r.innerText.match(/ID\s*(\d+)/) || [])[1];
      let n = r.querySelector('.rs-preason');
      if (!isPaused(r) || !id) { n && n.remove(); return; }
      const root = r.closest('section.list'); let p = r.previousElementSibling; while (p && !p.classList.contains('prow')) p = p.previousElementSibling;
      const t = PAUSE[reasonOf(r, root, stockOf(p) === 0)];
      const line = bd.parentElement;
      if (!n) { n = el('<span class="rs-preason"></span>'); line.insertAdjacentElement('afterend', n); }
      if (n.textContent !== t) n.textContent = t;
    });
  }
  function paintTags() {
    const tags = store.get('tags', {});
    $$('.wbm section.list .tr:not(.th)').forEach(r => {
      const t = r.innerText, id = (t.match(/ID\s*(\d+)/) || t.match(/Арт\.\s*(\d+)/) || [])[1];
      const a = r.querySelector('.ename,.pname'); if (!a) return;
      const list = tags[id] || tags[a.textContent.trim()] || [];
      let box = r.querySelector('.rs-tags');
      if (!list.length) { box && box.remove(); return; }
      const html = list.map(x => `<span class="rs-tag">${esc(x)}</span>`).join('');
      if (!box) { box = el('<div class="rs-tags" style="display:flex;flex-wrap:wrap;gap:2px"></div>'); a.insertAdjacentElement('afterend', box); }
      if (box.innerHTML !== html) box.innerHTML = html;
    });
  }
  function ensurePortfolio() {
    const root = $('.wbm section.list'); if (!root || root.closest('.sp-left')) return;
    if (!onPromoted()) { const b0 = root.querySelector('[data-rs=pf]'); b0 && b0.remove(); return; }
    const tbar = root.querySelector(':scope > .tbar'); if (!tbar) return;
    let bar = root.querySelector('[data-rs=pf]');
    if (!bar) {
      bar = el(pfBar()); tbar.insertAdjacentElement('afterend', bar);
      bar.addEventListener('click', e => {
        const v = e.target.closest('[data-v]'), sv = e.target.closest('[data-sv]');
        if (v) { VIEWS.find(x => x.k === v.dataset.v).set(); pf.view = v.dataset.v; save(); }
        if (sv) { const s = savedViews()[+sv.dataset.sv]; Object.assign(pf, JSON.parse(JSON.stringify(s.pf)), { view: 's' + sv.dataset.sv }); save(); }
        if (e.target.closest('[data-save]')) { const r = e.target.getBoundingClientRect(); popover(r.left, r.bottom + 8, '<b>Сохранить вид</b><input type="text" data-k="n" placeholder="Название, например «Новый год: ДРР > 12%»"><div class="rs-sub">Вид сохраняет фильтры, пороги, список ID и тег. Им можно поделиться с командой.</div><div class="rs-row" style="justify-content:flex-end"><button class="rs-btn p" data-ok>Сохранить</button></div>', p => { const n = p.querySelector('[data-k=n]').value.trim(); if (!n) return; const list = savedViews(); list.push({ name: n, pf: JSON.parse(JSON.stringify({ ...pf, view: undefined })) }); store.set('views', list); pf.view = 's' + (list.length - 1); save(); toast('Вид сохранён'); }); }
        if (e.target.closest('[data-ids]')) { pf.ids = []; pf.view = ''; save(); return; }
        const qx = e.target.closest('[data-qx]');
        if (qx) { e.stopPropagation(); const list = quickList(), q = list[+qx.dataset.qx]; list.splice(+qx.dataset.qx, 1); store.set('quick', list); save(); toast(`Быстрый фильтр «${q.name}» удалён`); return; }
        const qf = e.target.closest('[data-qf]');
        if (qf) { const q = quickList()[+qf.dataset.qf]; if (quickActive(q)) Object.assign(pf, { ddr: { ...pf.ddr, on: false }, spend: { ...pf.spend, on: false }, pause: '', tags: [], ids: [] }); else Object.assign(pf, pick(q.pf)); pf.view = ''; save(); return; }
        if (e.target.closest('[data-allf]')) { const fb = root.querySelector('.tbar .flt-btn'); fb && fb.click(); return; }
        if (e.target.closest('[data-qnew]')) {
          const r = e.target.getBoundingClientRect();
          if (!hasCond(pf)) { popover(r.left, r.bottom + 8, '<b>Быстрый фильтр</b><div class="rs-sub">Сначала задайте условия в строке фильтров — например «Затраты &gt; 2 000 ₽» и тег. Затем сохраните их здесь одной кнопкой.</div>', () => {}); return; }
          popover(r.left - 160, r.bottom + 8, `<b>Быстрый фильтр</b><input type="text" data-k="n" placeholder="Название, например «Дорогие на паузе»"><div class="rs-sub">Сохраним условия: ${esc(quickSummary(pf))}</div><div class="rs-row" style="justify-content:flex-end"><button class="rs-btn p" data-ok>Сохранить</button></div>`, p => { const n = p.querySelector('[data-k=n]').value.trim() || quickSummary(pf).split(' · ')[0]; const list = quickList(); list.push({ name: n, pf: pick(pf) }); store.set('quick', list); save(); toast(`Быстрый фильтр «${n}» сохранён`); });
          return;
        }
        if (e.target.closest('[data-pausef]')) {
          if (pf.pause) { pf.pause = ''; pf.view = ''; save(); return; }
          const r = e.target.getBoundingClientRect();
          const opt = (k, l) => `<button class="rs-popt" data-pr="${k}"><span>${l}</span><span class="rs-popt-n">${pauseCount(k)}</span></button>`;
          const p = popover(r.left, r.bottom + 8, `<b>Приостановленные кампании</b><div style="display:flex;flex-direction:column;gap:2px">${opt('all', 'Все')}${opt('budget', PAUSE.budget)}${opt('stock', PAUSE.stock)}${opt('limit', PAUSE.limit)}${opt('manual', PAUSE.manual)}</div>`, () => {});
          p.addEventListener('click', ev => { const b = ev.target.closest('[data-pr]'); if (!b) return; pf.pause = b.dataset.pr; pf.view = ''; p.remove(); save(); });
        }
        if (e.target.closest('[data-tagf]')) {
          if (pf.tags.length) { pf.tags = []; pf.view = ''; save(); return; }
          const r = e.target.getBoundingClientRect(), list = allTags();
          const body = list.length ? `<div class="rs-tlist">${list.map(x => `<label class="rs-popt"><span style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" class="cb" data-tg="${esc(x.t)}" ${pf.tags.includes(x.t) ? 'checked' : ''}><span class="rs-tag" style="height:22px;font-size:12px">${esc(x.t)}</span></span><span class="rs-popt-n">${x.n}</span></label>`).join('')}</div>` : '<div class="rs-sub">Тегов пока нет. Их можно добавить в панели массовых действий или на странице кампании.</div>';
          const p = popover(r.left, r.bottom + 8, `<b>Тег или ответственный</b>${body}${list.length ? '<div class="rs-row" style="justify-content:space-between"><span class="rs-sub">Можно выбрать несколько</span><button class="rs-btn p" data-ok>Показать</button></div>' : ''}`, pp => { pf.tags = [...pp.querySelectorAll('[data-tg]:checked')].map(x => x.dataset.tg); pf.view = ''; save(); });
        }
      });
      bar.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-qf]')) { e.preventDefault(); e.target.click(); } });
      bar.addEventListener('change', e => { const f = e.target.dataset.f; if (f) { pf[f].on = e.target.checked; pf.view = ''; save(); } });
      bar.addEventListener('input', e => { const f = e.target.dataset.fv; if (f) { const v = num(e.target.value); if (!isNaN(v)) { pf[f].v = v; store.set('pf', pf); applyFilter(); } } });
      bar.addEventListener('click', e => { if (e.target.matches('[data-fv]')) e.preventDefault(); }, true);
    }
    function save() { store.set('pf', pf); bar.remove(); ensurePortfolio(); applyFilter(); }
  }

  /* =====================================================================
     3. ОБЗОР: отклонения по порогам, бюджет кабинета, черновик ассистента, утренняя сводка
     ===================================================================== */
  const th = store.get('th', { ddr: 10, spend: 2000, drop: 20, days: 2 });
  const DEV = [
    { id: '41829552', name: 'ТЕСТ масс 1', obj: 'Сноуборд MSEASFREE Twin · CPC · поиск и рекомендации', m: 'ddr', v: 14.6, d: '+4,8 п.п. к прошлой неделе', why: 'Позиция в поиске упала с 6 до 18 — конкуренты подняли ставки', act: 'Снизить ставку в рекомендациях на 15 %', change: 'Ставка, рекомендации', before: '18 ₽', after: '15 ₽' },
    { id: '41829551', name: 'ТЕСТ масс 4', obj: 'Сноуборд MSEASFREE Twin · CPC · поиск', m: 'spend', v: 3120, d: '+35 % к прошлой неделе', why: 'Ставку в поиске изменил внешний сервис через API в 14:02: 32 → 48 ₽ — выше вашего потолка 45 ₽', act: 'Вернуть 32 ₽', change: 'Ставка, поиск', before: '48 ₽', after: '32 ₽', ext: true },
    { id: '41829550', name: 'ТЕСТ масс 2', obj: 'Сноуборд MSEASFREE Twin · CPC', m: 'days', v: 1.5, d: 'лимит 2 000 ₽ заканчивается к 17:00', why: 'Остаток бюджета 3 000 ₽ при расходе около 2 000 ₽ в день, автопополнение выключено', act: 'Пополнить на 10 000 ₽', change: 'Бюджет', before: '3 000 ₽', after: '13 000 ₽' },
    { id: '41779586', name: 'Кампания от 11.11.2026', obj: 'Сноуборд MSEASFREE Twin · CPC', m: 'drop', v: 41, d: 'на паузе 3 дня', why: 'Товар продаётся, а кампания на паузе — позиция в поиске 18', act: 'Запустить', change: 'Статус', before: 'Приостановлена', after: 'Активна' },
    { id: '41779601', name: 'Мешок CPC 12.11.2026', obj: 'Мешок для обуви, чёрный · CPC · поиск', m: 'ddr', v: 12.4, d: '+4,3 п.п.', why: 'Конверсия в заказ упала с 3,2 до 1,9 % — проверьте цену и фото', act: 'Снизить ставку на 10 %', change: 'Ставка, поиск', before: '26 ₽', after: '23 ₽' },
    { id: '41779622', name: 'Сумка CPC 08.11.2026', obj: 'Сумка для сменки JZ Brain · CPC', m: 'ddr', v: 16.0, d: '+0,9 п.п.', why: 'Позиция 23 не окупает ставку; в рекомендациях у похожих товаров доля затрат ниже', act: 'Оставить только рекомендации', change: 'Зоны показов', before: 'Поиск, рекомендации', after: 'Рекомендации' },
    { id: '41779655', name: 'Сноуборд CPC 12.11.2026', obj: 'Сноуборд MSEASFREE универсальный · CPC', m: 'spend', v: 2940, d: '+38 %', why: 'Расход вырос после включения автобиддера на 1–2 позицию', act: 'Удерживать 3–10 позицию', change: 'Автобиддер', before: '1–2 поз.', after: '3–10 поз.' },
    { id: '41779640', name: 'Лопатки поиск 09.11.2026', obj: 'Лопатки пластиковые, 7 шт · CPM', m: 'drop', v: 24, d: '−24 % показов', why: 'Остаток 6 шт. на складах — товар показывается реже', act: 'Приостановить до поставки', change: 'Статус', before: 'Активна', after: 'Приостановлена' }
  ];
  const METRIC = {
    ddr: { l: 'Доля затрат', fmt: v => String(v).replace('.', ',') + ' %', cmp: v => v > th.ddr },
    spend: { l: 'Затраты в день', fmt: v => fmt(v) + ' ₽', cmp: v => v > th.spend },
    drop: { l: 'Показы', fmt: v => '−' + v + ' %', cmp: v => v > th.drop },
    days: { l: 'Бюджета хватит', fmt: v => String(v).replace('.', ',') + ' дня', cmp: v => v < th.days }
  };
  const devSel = new Set(['41829552', '41829551', '41829550']);
  function devSection() {
    const rows = DEV.filter(r => METRIC[r.m].cmp(r.v));
    const chip = (k, pre, post) => `<label class="rs-chip">${pre} <input type="text" inputmode="decimal" data-th="${k}" value="${th[k]}" aria-label="${pre}"> ${post}</label>`;
    return `<section class="rs-sec" data-rs="dev"><div class="rs-hd"><div><h2>Отклонения по вашим порогам · ${rows.length} ${NEW}</h2><p>Только то, что вышло за ваши пороги. Причина и действие — в строке, несколько строк применяются одним набором.</p></div>
      <button class="rs-chip rs-dgbtn ${dgGet().on ? 'on' : ''}" data-dgopen><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>Дневной итог в WB Partners · ${esc(dgLabel(dgGet()))}</button>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;flex-basis:100%">${chip('ddr', 'Доля затрат &gt;', '%')}${chip('spend', 'Затраты &gt;', '₽/день')}${chip('drop', 'Падение показов &gt;', '%')}${chip('days', 'Бюджета &lt;', 'дн.')}</div></div>
      <div class="rs-card" style="padding:8px 12px">
      ${rows.length ? `<table class="rs-tbl"><thead><tr><th style="width:28px"></th><th>Кампания</th><th>Отклонение</th><th>Причина</th><th style="width:250px">Действие</th></tr></thead><tbody>
      ${rows.map(r => `<tr class="${r.ext ? 'warn' : ''}"><td><input type="checkbox" data-dsel="${r.id}" aria-label="Выбрать ${esc(r.name)}" ${devSel.has(r.id) ? 'checked' : ''}></td>
        <td><b style="font-weight:500">${esc(r.name)}</b><div class="rs-sub">${esc(r.obj)} · ID ${r.id}</div></td>
        <td><span class="rs-dot ${r.m === 'ddr' || r.m === 'days' ? 'r' : ''}"></span>${METRIC[r.m].l} <b class="rs-red">${METRIC[r.m].fmt(r.v)}</b><div class="rs-sub" style="padding-left:16px">${esc(r.d)}</div></td>
        <td style="font-size:13px;line-height:18px;color:#3A3A44">${r.ext ? '<span class="rs-src ext" style="margin-bottom:4px">Конфликт правок</span><br>' : ''}${esc(r.why)}</td>
        <td><button class="rs-btn sm" data-dact="${r.id}">${esc(r.act)}</button></td></tr>`).join('')}
      </tbody></table>
      <div class="rs-row" style="padding:10px 8px 6px"><span class="rs-k" data-dcount>Выбрано ${[...devSel].filter(id => rows.some(r => r.id === id)).length}</span><button class="rs-btn p" data-dapply>Проверить и применить выбранные</button></div>`
        : '<div class="rs-note" style="padding:20px 8px">При текущих порогах отклонений нет.</div>'}
      </div></section>`;
  }
  /* дневной итог в приложение WB Partners */
  const DG_RULES = [
    { k: 'ddr', l: () => `Доля затрат выше ${String(th.ddr).replace('.', ',')} %`, g: 'Пороги' },
    { k: 'spend', l: () => `Затраты выше ${fmt(th.spend)} ₽ в день`, g: 'Пороги' },
    { k: 'drop', l: () => `Показы упали больше чем на ${th.drop} %`, g: 'Пороги' },
    { k: 'days', l: () => `Бюджета осталось меньше чем на ${String(th.days).replace('.', ',')} дн.`, g: 'Пороги' },
    { k: 'pause', l: () => 'Кампания приостановилась: бюджет, остатки или дневной лимит', g: 'События' },
    { k: 'ext', l: () => 'Внешний сервис изменил ставку или бюджет', g: 'События' },
    { k: 'ai', l: () => 'Ассистент подготовил черновик правок', g: 'События' },
    { k: 'sum', l: () => 'Итоги дня: затраты, заказы, доля затрат', g: 'Сводка' }
  ];
  const dgGet = () => { const d = store.get('digest', {}); return { on: d.on !== false, when: d.when || 'morning', time: d.time && /^\d{1,2}:\d{2}$/.test(d.time) ? d.time : (d.when === 'evening' ? '20:00' : '09:00'), rules: Array.isArray(d.rules) ? d.rules : ['ddr', 'spend', 'days', 'pause', 'ext', 'sum'] }; };
  const dgLabel = d => d.on ? `${d.when === 'evening' ? 'Вечером' : 'Утром'} в ${d.time} · правил: ${d.rules.length}` : 'Выключен';
  function openDigestDrawer(onSave) {
    const d = dgGet();
    $$('.rs-side, .rs-sideov').forEach(x => x.remove());
    const ov = el('<div class="rs-sideov"></div>');
    const groups = [...new Set(DG_RULES.map(r => r.g))];
    const dr = el(`<aside class="rs-side" role="dialog" aria-modal="true" aria-label="Дневной итог" tabindex="-1">
      <div class="rs-sh"><div><h3>Дневной итог</h3><div class="rs-k">Пуш-уведомление в приложение WB Partners</div></div><button class="rs-x" data-x aria-label="Закрыть">×</button></div>
      <div class="rs-sb">
        <div class="rs-row"><b style="font-size:15px">Присылать дневной итог</b><button class="rs-sw ${d.on ? 'on' : ''}" data-on aria-pressed="${d.on}" aria-label="Присылать дневной итог"></button></div>
        <div data-body style="display:flex;flex-direction:column;gap:20px;${d.on ? '' : 'opacity:.45;pointer-events:none'}">
          <div style="display:flex;flex-direction:column;gap:8px"><b style="font-size:14px">Когда</b>
            <div class="rs-seg" data-when><button class="${d.when === 'morning' ? 'on' : ''}" data-w="morning">Утром · итог за вчера</button><button class="${d.when === 'evening' ? 'on' : ''}" data-w="evening">Вечером · итог за день</button></div>
            <label class="rs-k" style="display:flex;gap:8px;align-items:center">Время <input class="rs-in" data-time value="${esc(d.time)}" style="width:64px;height:30px" aria-label="Время отправки"> по Москве</label></div>
          <div style="display:flex;flex-direction:column;gap:6px"><b style="font-size:14px">Что присылать</b><span class="rs-k">Пороги берутся из блока «Отклонения по вашим порогам»</span>
            ${groups.map(g => `<div class="rs-k" style="margin-top:8px;font-weight:600;color:#1B1B1F">${g}</div>${DG_RULES.filter(r => r.g === g).map(r => `<label class="rs-dgr"><input type="checkbox" data-r="${r.k}" ${d.rules.includes(r.k) ? 'checked' : ''}><span>${esc(r.l())}</span></label>`).join('')}`).join('')}</div>
          <div style="display:flex;flex-direction:column;gap:8px"><b style="font-size:14px">Так это выглядит</b><div class="rs-push" data-prev></div></div>
        </div>
      </div>
      <div class="rs-sf"><button class="rs-btn" data-x>Отмена</button><button class="rs-btn p" data-save>Сохранить</button></div></aside>`);
    document.body.appendChild(ov); document.body.appendChild(dr); dr.focus();
    const cur = () => ({ on: dr.querySelector('[data-on]').classList.contains('on'), when: (dr.querySelector('[data-w].on') || {}).dataset?.w || 'morning', time: dr.querySelector('[data-time]').value.trim() || '09:00', rules: $$('[data-r]:checked', dr).map(x => x.dataset.r) });
    const prev = () => { const c = cur(), n = DEV.filter(r => METRIC[r.m].cmp(r.v) && c.rules.includes(r.m)).length + (c.rules.includes('pause') ? 2 : 0) + (c.rules.includes('ext') ? 1 : 0);
      dr.querySelector('[data-prev]').innerHTML = `<div class="ph"><span class="ic">WB</span><b>WB Partners</b><span style="margin-left:auto">${esc(c.time)}</span></div><b>Дневной итог${c.when === 'evening' ? ' за сегодня' : ' за вчера'}</b><div>${c.rules.includes('sum') ? 'Затраты 182 400 ₽, доля затрат 11,6 %. ' : ''}${n ? `${n} ${n === 1 ? 'кампания требует' : n < 5 ? 'кампании требуют' : 'кампаний требуют'} внимания — откройте, чтобы применить действия.` : 'Всё в норме, действий не нужно.'}</div>`; };
    prev();
    const close = () => { ov.remove(); dr.remove(); document.removeEventListener('keydown', onK, true); };
    const onK = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onK, true); ov.addEventListener('click', close);
    dr.addEventListener('input', prev); dr.addEventListener('change', prev);
    dr.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) { close(); return; }
      const sw = e.target.closest('[data-on]'); if (sw) { const on = !sw.classList.contains('on'); sw.classList.toggle('on', on); sw.setAttribute('aria-pressed', on); const b = dr.querySelector('[data-body]'); b.style.opacity = on ? '' : '.45'; b.style.pointerEvents = on ? '' : 'none'; prev(); return; }
      const w = e.target.closest('[data-w]'); if (w) { const t = dr.querySelector('[data-time]'), was = (dr.querySelector('[data-w].on') || {}).dataset?.w; $$('[data-w]', dr).forEach(x => x.classList.toggle('on', x === w)); if (w.dataset.w !== was && (t.value === '09:00' || t.value === '20:00')) t.value = w.dataset.w === 'evening' ? '20:00' : '09:00'; prev(); return; }
      if (e.target.closest('[data-save]')) { const c = cur(); if (c.on && !c.rules.length) { toast('Выберите хотя бы одно правило'); return; } store.set('digest', c); close(); toast(c.on ? `Дневной итог: ${c.when === 'evening' ? 'вечером' : 'утром'} в ${c.time} в WB Partners` : 'Дневной итог выключен'); onSave && onSave(); }
    });
  }
  const devRow = r => ({ name: r.name, id: r.id, meta: 'ID ' + r.id, change: r.change, before: r.before, after: r.after, why: r.why });

  /* черновик ассистента: 41 правка + 8 пропусков */
  function draftRows(target) {
    const camps = [['ТЕСТ масс 1', '41829552'], ['ТЕСТ масс 4', '41829551'], ['ТЕСТ масс 2', '41829550'], ['Сноуборд CPC 12.11.2026', '41779655'], ['Мешок CPC 12.11.2026', '41779601'], ['Сумка CPC 08.11.2026', '41779622'], ['Липпер поиск 07.11.2026', '41779630'], ['Держатели поиск 05.11.2026', '41779612'], ['Автодержатель поиск 03.11.2026', '41779608'], ['Лопатки поиск 09.11.2026', '41779640'], ['Телефон I15 поиск 06.11.2026', '41779618'], ['Инструмент CPC 04.11.2026', '41779611']];
    const cl = ['сноуборд', 'сноуборд мужской', 'сноуборд 160', 'мешок для обуви', 'мешок для сменки', 'сумка для сменки', 'липпер', 'держатель проводов', 'автодержатель', 'лопатки для песка', 'игровой телефон', 'чистка наушников'];
    const MIN = [3, 11, 15, 23, 30, 38], API = [];
    const out = []; let up = 0;
    for (let i = 0; i < 49; i++) {
      const [n, id] = camps[i % camps.length], q = cl[(i * 5) % cl.length], h = hash(n + q + i);
      const skipMin = MIN.includes(i), skipApi = API.includes(i);
      const isUp = !skipMin && !skipApi && up < 29 && (i % 5 !== 1 || 49 - i <= 29 - up);
      const b = skipMin ? 15 : 18 + (h % 40);
      const ddr = isUp ? 4 + (h % 50) / 10 : target + 1 + (h % 80) / 10;
      const nb = isUp ? Math.round(b * 1.12) : Math.max(15, Math.round(b * 0.85));
      if (isUp) up++;
      out.push({ name: n, id, meta: `кластер «${q}»`, change: 'Ставка в кластере', before: b + ' ₽', after: (skipMin ? b : nb) + ' ₽', why: isUp ? `Доля затрат ${ddr.toFixed(1).replace('.', ',')} % — есть запас до цели ${target} %` : `Доля затрат ${ddr.toFixed(1).replace('.', ',')} % при цели ${target} %`, skip: skipMin ? 'Ставка уже на минимуме WB' : skipApi ? 'Ставкой управляет внешний сервис через API' : null, up: isUp });
    }
    return out;
  }
  const draftStats = () => { const r = draftRows(store.get('target', 10)); const ok = r.filter(x => !x.skip); return { n: ok.length, up: ok.filter(x => x.up).length, down: ok.filter(x => !x.up).length, skip: r.length - ok.length }; };
  function openDraft() {
    const target = store.get('target', 10), rows = draftRows(target), n = rows.filter(r => !r.skip).length, plural = n % 10 === 1 && n % 100 !== 11 ? 'правка' : 'правок';
    openChangeSet({ title: `Черновик ассистента: удержать долю затрат ${target} % по 12 товарам`, source: 'Подготовил ассистент Medina сегодня в 11:00 · ничего не применено без вашего подтверждения', unit: 'ставок в кластерах', src: 'ai', rows,
      spend: { label: 'Расход в день', value: '182 → 203 тыс. ₽', sub: '+11 % · в пределах цели кабинета' }, forecast: { label: 'Доля затрат по выборке', value: '11,4 → ' + String(target).replace('.', ',') + ' %', sub: `заказы +14 % за 7 дней · ${n} ${plural}` } });
  }
  window.rsOpenDraft = openDraft;

  function cabSection() {
    const b = store.get('cab', { goal: 2500000, mode: 'soft' }), spent = 1620000, fc = 2310000, all = 184000;
    const pct = Math.min(100, spent / b.goal * 100), mark = Math.min(100, fc / b.goal * 100);
    return `<section class="rs-sec" data-rs="cab"><div class="rs-hd"><div><h2>Бюджет кабинета ${NEW}</h2><p>Цель расходов на месяц, прогноз и предел — для всех кампаний кабинета</p></div></div>
      <div class="rs-grid3" style="grid-template-columns:minmax(0,1fr)">
        <div class="rs-card">
          <div class="rs-row"><b style="font-size:16px">Бюджет кабинета на декабрь</b><button class="rs-link" data-pb style="font-size:13px">По товарам →</button></div>
          <div class="rs-row" style="align-items:flex-end"><div><div class="rs-k">Потрачено из цели <input class="rs-in" data-goal value="${fmt(b.goal)}" style="width:110px;height:26px" aria-label="Цель расходов на месяц"> ₽</div><div class="rs-b">${fmt(spent)} ₽</div></div><div style="text-align:right"><div class="rs-k">Прогноз к 31 декабря</div><b class="${fc > b.goal ? 'rs-red' : 'rs-grn'}">${fmt(fc)} ₽</b></div></div>
          <div class="rs-bar"><i style="width:${pct}%"></i><b style="left:${mark}%"></b></div>
          <div class="rs-row" style="background:#FFF6EA;border-radius:12px;padding:10px 12px"><span style="font-size:13px">Если все кампании открутят дневные лимиты сегодня</span><b style="white-space:nowrap">+${fmt(all)} ₽</b></div>
          <div class="rs-row"><div><div class="rs-k">Предел расходов</div><div class="rs-sub" data-msub>${b.mode === 'soft' ? 'Можно превысить на 10 %, если доля затрат в цели' : 'Кампании остановятся, когда цель будет достигнута'}</div></div><div class="rs-seg" data-mode><button class="${b.mode === 'soft' ? 'on' : ''}" data-m="soft">Мягкий</button><button class="${b.mode === 'hard' ? 'on' : ''}" data-m="hard">Жёсткий</button></div></div>
        </div>
      </div></section>`;
  }
  function ctlSection() {
    return `<section class="rs-sec" data-rs="ctl"><div class="rs-hd"><div><h2>Автоматизация ${NEW}</h2><p>Черновик правок от ассистента — ничего не применяется без вашего подтверждения</p></div></div>
      <div class="rs-grid3" style="grid-template-columns:minmax(0,1fr)">
        <div class="rs-card">
          <div class="rs-row"><b style="font-size:16px">Черновик ассистента</b><span class="rs-src ai">Готовить черновик</span></div>
          <div style="font-size:15px;line-height:22px">Подготовил <b>${draftStats().n} правку ставок</b>, чтобы удержать долю затрат <input class="rs-in" data-target value="${store.get('target', 10)}" style="width:44px;height:26px;text-align:right" aria-label="Целевая доля затрат"> % по 12 товарам. ${draftStats().skip} правок пропущено: ставка уже на минимуме WB.</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="rs-chip" style="cursor:default">Повысить · ${draftStats().up}</span><span class="rs-chip" style="cursor:default">Снизить · ${draftStats().down}</span><span class="rs-chip" style="cursor:default">Пропущено · ${draftStats().skip}</span></div>
          <div style="display:flex;gap:8px;margin-top:auto"><button class="rs-btn p" data-draft>Открыть черновик</button><button class="rs-btn" data-rules>Правила</button></div>
        </div>
      </div></section>`;
  }
  function openProductBudgets() {
    const P = [['Сноуборд MSEASFREE Twin, голубой', 4, 120000, 88600, 70, 'soft', 3.6], ['Мешок для обуви, чёрный', 2, 40000, 21300, 60, 'soft', 8.1], ['Сноуборд MSEASFREE универсальный, белый', 3, 90000, 79400, 65, 'hard', 12.4], ['Лопатки пластиковые, 7 шт', 2, 30000, 14200, 50, 'soft', 6.2], ['Сумка для сменки JZ Brain, 15 л', 1, 25000, 22800, 80, 'hard', 16.0], ['Липпер для телефона', 2, 20000, 9100, 55, 'soft', 7.4]];
    const ov = el(`<div class="rs-ov" role="dialog" aria-modal="true" aria-label="Бюджет по товарам"><div class="rs-dlg"><div class="rs-dh"><div><h3>Бюджет по товарам</h3><span class="rs-k">Задайте бюджет на товар — Medina разделит его между поиском и рекомендациями по доле затрат</span></div><span style="margin-left:auto"></span><button class="rs-x" data-a="close" aria-label="Закрыть">×</button></div>
      <div class="rs-db"><table class="rs-tbl"><thead><tr><th>Товар</th><th>Бюджет на месяц, ₽</th><th>Потрачено</th><th>Поиск / рекомендации</th><th>Предел</th><th style="text-align:right">Доля затрат</th></tr></thead><tbody>
      ${P.map((p, i) => `<tr><td><b style="font-weight:500">${esc(p[0])}</b><div class="rs-sub">${p[1]} ${p[1] === 1 ? 'кампания' : p[1] < 5 ? 'кампании' : 'кампаний'}</div></td><td><input class="rs-in" data-pbv="${i}" value="${fmt(p[2])}" style="width:100px" aria-label="Бюджет ${esc(p[0])}"></td><td>${fmt(p[3])} ₽<div class="rs-sub ${p[3] / p[2] > .85 ? 'rs-org' : ''}">${Math.round(p[3] / p[2] * 100)} %${p[3] / p[2] > .85 ? ' · темп выше плана' : ''}</div></td><td><div style="display:flex;height:8px;border-radius:4px;overflow:hidden;width:140px"><i style="width:${p[4]}%;background:#9C45FD"></i><i style="width:${100 - p[4]}%;background:#D7C2FB"></i></div><div class="rs-sub" style="margin-top:4px">${p[4]} % / ${100 - p[4]} % · авто</div></td><td><span class="rs-src ${p[5] === 'hard' ? 'ext' : 'me'}">${p[5] === 'hard' ? 'Жёсткий' : 'Мягкий'}</span></td><td style="text-align:right" class="${p[6] > 10 ? 'rs-red' : ''}">${String(p[6]).replace('.', ',')} %</td></tr>`).join('')}
      </tbody></table><div class="rs-note">Бюджет товара делится между его кампаниями автоматически. Лимиты можно загрузить из Excel — шаблон с текущими значениями.</div></div>
      <div class="rs-df"><button class="rs-btn">Загрузить из Excel</button><span class="sp"></span><button class="rs-btn" data-a="close">Отмена</button><button class="rs-btn p" data-a="save">Проверить изменения</button></div></div></div>`);
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (e.target === ov || (a && a.dataset.a === 'close')) ov.remove();
      if (a && a.dataset.a === 'save') {
        const rows = P.map((p, i) => { const v = num($(`[data-pbv="${i}"]`, ov).value); return v !== p[2] ? { name: p[0], meta: `${p[1]} кампании`, change: 'Бюджет товара на месяц', before: fmt(p[2]) + ' ₽', after: fmt(v) + ' ₽', why: 'Распределится между кампаниями автоматически' } : null; }).filter(Boolean);
        if (!rows.length) { toast('Бюджеты не менялись'); return; }
        ov.remove(); applyQuick({ undo: false, done: `Бюджеты обновлены: ${rows.length} ${rows.length === 1 ? 'товар' : rows.length < 5 ? 'товара' : 'товаров'}`, title: 'Бюджеты товаров', source: 'Бюджет по товарам', unit: 'товаров', rows });
      }
    });
  }
  function openDigest() {
    const ov = el(`<div class="rs-ov" role="dialog" aria-modal="true" aria-label="Утренняя сводка"><div class="rs-dlg" style="width:min(640px,100%)"><div class="rs-dh"><div><h3>Сводка на 4 декабря, 9:00</h3><span class="rs-k">Пример: приходит в приложение WB Partners</span></div><span style="margin-left:auto"></span><button class="rs-x" data-a="close" aria-label="Закрыть">×</button></div>
      <div class="rs-db"><div class="rs-tile p" style="flex-direction:row;justify-content:space-between;align-items:center"><span style="font-size:15px">Вчера: затраты <b>182 400 ₽</b>, доля затрат <b>11,6 %</b> (+0,8 п.п.)</span></div>
      <div class="rs-dg">${DEV.slice(0, 5).map(r => `<div class="it"><span class="rs-dot ${r.m === 'ddr' ? 'r' : ''}" style="margin-top:6px"></span><div style="flex:1"><b style="font-weight:600">${esc(r.name)}</b> · ${METRIC[r.m].l.toLowerCase()} ${METRIC[r.m].fmt(r.v)}<div class="rs-sub" style="margin-top:2px">${esc(r.why)}</div></div><span class="rs-btn sm" style="cursor:default">${esc(r.act)}</span></div>`).join('')}</div>
      <div class="rs-note">Остальные 43 товара в норме — их в сводке нет.</div></div>
      <div class="rs-df"><span class="sp"></span><button class="rs-btn p" data-a="close">Понятно</button></div></div></div>`);
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (e.target === ov || a) ov.remove(); });
  }
  function openRules() {
    const r = store.get('rules', [{ on: true, t: 'Если доля затрат выше цели 2 дня подряд — снизить ставку на 10 %' }, { on: true, t: 'Если вчера расход меньше 500 ₽ — поднять ставку на 20 %' }, { on: false, t: 'Если расход 0 ₽ — поднять ставку на 50 %' }, { on: true, t: 'Если остаток товара меньше 7 дней продаж — приостановить кампанию' }]);
    const ov = el(`<div class="rs-ov" role="dialog" aria-modal="true" aria-label="Правила ассистента"><div class="rs-dlg" style="width:min(680px,100%)"><div class="rs-dh"><div><h3>Правила ассистента</h3><span class="rs-k">Проверяются раз в час. Найденные правки собираются в черновик и ждут подтверждения</span></div><span style="margin-left:auto"></span><button class="rs-x" data-a="close" aria-label="Закрыть">×</button></div>
      <div class="rs-db"><div>${r.map((x, i) => `<div class="rs-rule"><button class="rs-sw ${x.on ? 'on' : ''}" data-ri="${i}" aria-pressed="${x.on}" aria-label="Правило ${i + 1}"></button><span class="t">${esc(x.t)}</span></div>`).join('')}</div>
      <input class="rs-in" data-newrule style="height:40px;font-size:14px" placeholder="Своё правило словами: «если CTR ниже 1 % неделю — заменить креатив»">
      <div><span class="rs-k">Что ассистент делает сам</span><div class="rs-seg" style="margin-top:6px" data-auto>${['Только советовать', 'Готовить черновик', 'Применять после подтверждения', 'Применять сразу'].map((t, i) => `<button class="${store.get('auto', 1) === i ? 'on' : ''}" data-ai="${i}">${t}</button>`).join('')}</div></div></div>
      <div class="rs-df"><span class="sp"></span><button class="rs-btn p" data-a="close">Готово</button></div></div></div>`);
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (e.target === ov || a) { ov.remove(); return; }
      const s = e.target.closest('[data-ri]'); if (s) { r[+s.dataset.ri].on = !r[+s.dataset.ri].on; s.classList.toggle('on'); store.set('rules', r); }
      const ai = e.target.closest('[data-ai]'); if (ai) { store.set('auto', +ai.dataset.ai); $$('[data-ai]', ov).forEach(x => x.classList.toggle('on', x === ai)); }
    });
    ov.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-newrule]') && e.target.value.trim()) { r.push({ on: true, t: e.target.value.trim() }); store.set('rules', r); ov.remove(); openRules(); toast('Правило добавлено'); } });
  }

  function ensureFinance() {
    if (!/#\/finance/.test(location.hash)) { document.querySelectorAll('[data-rs=cab]').forEach(x => x.remove()); return; }
    const h = [...document.querySelectorAll('main h2')].find(x => x.textContent.replace(/\s+/g, ' ').trim() === 'Баланс и бонусы'); if (!h) return;
    const sec = h.closest('section'); if (!sec || !sec.parentElement) return;
    let c = sec.parentElement.querySelector(':scope > [data-rs=cab]');
    if (!c) { c = el(cabSection()); sec.insertAdjacentElement('afterend', c); wireCab(c); }
    else if (sec.nextElementSibling !== c) sec.insertAdjacentElement('afterend', c);
  }
  function wireCab(s) {
    s.addEventListener('click', e => {
      if (e.target.closest('[data-pb]')) openProductBudgets();
      const m = e.target.closest('[data-m]'); if (m) { const b = store.get('cab', { goal: 2500000, mode: 'soft' }); b.mode = m.dataset.m; store.set('cab', b); $$('[data-m]', s).forEach(x => x.classList.toggle('on', x === m)); const ms = s.querySelector('[data-msub]'); if (ms) ms.textContent = b.mode === 'soft' ? 'Можно превысить на 10 %, если доля затрат в цели' : 'Кампании остановятся, когда цель будет достигнута'; }
    });
    s.addEventListener('change', e => {
      if (e.target.matches('[data-goal]')) { const b = store.get('cab', { goal: 2500000, mode: 'soft' }); const v = num(e.target.value); if (!isNaN(v) && v > 0) { b.goal = v; store.set('cab', b); const ns = el(cabSection()); s.replaceWith(ns); wireCab(ns); } }
    });
  }
  function ensureHome() {
    // переключатель «Атрибуция» на Обзоре убран по решению дизайна
    $$('main label').forEach(l => { if (l.style.display !== 'none' && l.querySelector('select') && /^\s*Атрибуция/.test(l.textContent)) l.style.display = 'none'; });
    const at = document.getElementById('attention-title'); if (!at) return;
    const card = at.closest('.cursor-grab') || at.closest('section'); if (!card || !card.parentElement) return;
    const par = card.parentElement;
    // «Отклонения по порогам» — сразу после блока статистики (первым в ленте карточек)
    let dv = par.querySelector(':scope > [data-rs=dev]');
    if (!store.get('ai', false)) { dv && dv.remove(); dv = null; } else {
    if (!dv) { dv = el(devSection()); par.insertBefore(dv, par.firstElementChild); wireDev(dv); }
    else if (par.firstElementChild !== dv) par.insertBefore(dv, par.firstElementChild);
    }
    // блок «Автоматизация» (черновик ассистента) убран с Обзора по решению дизайна
    const oldCtl = par.querySelector(':scope > [data-rs=ctl]'); oldCtl && oldCtl.remove();
  }
  function wireDev(s) {
    s.addEventListener('input', e => { const k = e.target.dataset.th; if (!k) return; const v = num(e.target.value); if (isNaN(v)) return; th[k] = v; store.set('th', th); clearTimeout(s._t); s._t = setTimeout(() => { const ns = el(devSection()); s.replaceWith(ns); wireDev(ns); const f = ns.querySelector(`[data-th="${k}"]`); f && (f.focus(), f.setSelectionRange(99, 99)); }, 500); });
    s.addEventListener('change', e => { const id = e.target.dataset.dsel; if (!id) return; e.target.checked ? devSel.add(id) : devSel.delete(id); const c = s.querySelector('[data-dcount]'); if (c) c.textContent = 'Выбрано ' + $$('[data-dsel]:checked', s).length; });
    s.addEventListener('click', e => {
      if (e.target.closest('[data-dgopen]')) { openDigestDrawer(() => { const ns = el(devSection()); s.replaceWith(ns); wireDev(ns); }); return; }
      const a = e.target.closest('[data-dact]'); if (a) { const r = DEV.find(x => x.id === a.dataset.dact); openChangeSet({ title: r.act + ' · ' + r.name, source: 'Из блока «Отклонения по вашим порогам»', unit: 'изменение', rows: [devRow(r)] }); }
      if (e.target.closest('[data-dapply]')) { const ids = $$('[data-dsel]:checked', s).map(x => x.dataset.dsel); if (!ids.length) { toast('Выберите строки'); return; } openChangeSet({ title: `Действия по отклонениям: ${ids.length}`, source: 'Из блока «Отклонения по вашим порогам»', unit: 'изменений', rows: DEV.filter(r => ids.includes(r.id)).map(devRow) }); }
    });
  }
  function wireCtl(s) {
    s.addEventListener('click', e => {
      if (e.target.closest('[data-pb]')) openProductBudgets();
      if (e.target.closest('[data-draft]')) openDraft();
      if (e.target.closest('[data-rules]')) openRules();
      if (e.target.closest('[data-dgp]')) openDigest();
      const m = e.target.closest('[data-m]'); if (m) { const b = store.get('cab', { goal: 2500000, mode: 'soft' }); b.mode = m.dataset.m; store.set('cab', b); $$('[data-m]', s).forEach(x => x.classList.toggle('on', x === m)); const ms = s.querySelector('[data-msub]'); if (ms) ms.textContent = b.mode === 'soft' ? 'Можно превысить на 10 %, если доля затрат в цели' : 'Кампании остановятся, когда цель будет достигнута'; }
      const dg = store.get('digest', { on: true, time: '09:00', ch: ['Уведомления', 'Почта'] });
      if (e.target.closest('[data-dg]')) { dg.on = !dg.on; store.set('digest', dg); e.target.closest('[data-dg]').classList.toggle('on', dg.on); toast(dg.on ? 'Сводка включена' : 'Сводка выключена'); }
      const c = e.target.closest('[data-dgc]'); if (c) { const v = c.dataset.dgc; dg.ch = dg.ch.includes(v) ? dg.ch.filter(x => x !== v) : [...dg.ch, v]; store.set('digest', dg); c.classList.toggle('on'); }
    });
    s.addEventListener('change', e => {
      if (e.target.matches('[data-goal]')) { const b = store.get('cab', { goal: 2500000, mode: 'soft' }); const v = num(e.target.value); if (!isNaN(v) && v > 0) { b.goal = v; store.set('cab', b); const ns = el(ctlSection()); s.replaceWith(ns); wireCtl(ns); } }
      if (e.target.matches('[data-target]')) { const v = num(e.target.value); if (!isNaN(v)) { store.set('target', v); const ns = el(ctlSection()); s.replaceWith(ns); wireCtl(ns); } }
      if (e.target.matches('[data-dgt]')) { const dg = store.get('digest', { on: true, time: '09:00', ch: ['Уведомления', 'Почта'] }); dg.time = e.target.value; store.set('digest', dg); }
    });
  }

  /* ассистент: кнопка «Подготовить правки» в панели и на варианте 3 */
  function ensureAssistant() {
    $$('.wba-row').forEach(row => {
      if (row.querySelector('.rs-ask')) return;
      const proto = row.querySelector('button'); if (!proto) return;
      const b = proto.cloneNode(false); b.className = proto.className + ' rs-ask'; b.type = 'button'; b.textContent = 'Подготовить правки под целевую долю затрат';
      b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); openDraft(); });
      row.appendChild(b);
    });
  }

  /* =====================================================================
     4. СТРАНИЦА КАМПАНИИ: цель и автономность, журнал, брендовые запросы,
        расписание, автоисключение кластеров, заметки и теги
     ===================================================================== */
  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const crAt = (d, hr) => { const base = [.2, .1, .08, .08, .1, .2, .35, .5, .6, .65, .7, .72, .75, .72, .7, .7, .72, .8, .9, 1, .98, .9, .7, .4][hr]; return base * (d >= 5 ? 1.1 : 1); };
  function campaignSections(id, name, isCPC) {
    const g = store.get('goal:' + id, { type: 'ddr', v: 10, auto: 2 });
    const sched = store.get('sched:' + id, null) || DAYS.map(() => Array.from({ length: 24 }, (_, h) => h >= 7 && h <= 23));
    const notes = store.get('notes:' + id, [{ t: 'Подняли автобиддер до 1–2 позиции на распродажу — вернуть после 15.12', a: 'Анна', at: '2 дек' }]);
    const tags = store.get('tags', {})[id] || [];
    const rules = store.get('ar:' + id, { brand: true, cr: true, crv: 1, crn: 300, ctr: false, ctrv: 0.5, pos: false, posv: 30, delay: true, delayn: 100 });
    const prot = store.get('prot:' + id, ['сноуборд', 'сноуборд mseasfree']);
    const J = [
      { at: 'Сегодня 14:02', src: 'ext', who: 'Внешний сервис через API', t: 'Ставка в поиске 32 → 48 ₽', c: 'Выше вашего потолка 45 ₽ — конфликт с целью', conflict: true },
      { at: 'Сегодня 11:00', src: 'ai', who: 'Ассистент Medina', t: '6 кластеров: ставка −8 % в среднем', c: 'Доля затрат 12,4 → 11,2 %, применено после подтверждения' },
      { at: 'Вчера 19:40', src: 'me', who: 'Анна', t: 'Исключён кластер «сноуборд детский»', c: 'Заметка: «нерелевантный размер, CR 0,3 %»' },
      { at: '20 апр', src: 'auto', who: 'Автобиддер', t: 'Ставка в поиске 41 → 45 ₽', c: 'Удержание 1–2 позиции' },
      ...journal.all().filter(x => x.id === id).slice(0, 3).map(x => ({ at: 'Только что', src: x.src, who: x.src === 'ai' ? 'Ассистент Medina' : 'Вы · набор изменений', t: x.text, c: '' }))
    ];
    const resolved = store.get('conf:' + id, null);
    const srcL = { me: 'Человек', auto: 'Автобиддер', ai: 'Ассистент', ext: 'Внешний сервис' };
    const hm = `<div class="rs-hm" data-hm><span></span>${Array.from({ length: 24 }, (_, h) => `<span>${h % 3 === 0 ? h : ''}</span>`).join('')}${DAYS.map((d, di) => `<span style="text-align:left">${d}</span>${sched[di].map((on, h) => `<i class="${on ? 'on' : ''}" data-d="${di}" data-h="${h}" style="--c:rgba(156,69,253,${(0.25 + crAt(di, h) * 0.75).toFixed(2)})" title="${d}, ${h}:00 · CR ${(1.2 + crAt(di, h) * 3).toFixed(1).replace('.', ',')} %"></i>`).join('')}`).join('')}</div>`;
    const hours = sched.flat().filter(Boolean).length;
    const BQ = [['mseasfree', 412, 18, 1], ['mseasfree сноуборд', 268, 12, 1], ['мсисфри', 96, 4, 2], ['mseasfree twin', 74, 3, 1], ['сноуборд mseasfree 160', 51, 2, 3]];
    return `<div class="rs-cp" data-rs="cp" data-id="${esc(id)}">
    <!-- «Цель и автоматизация» убрано по решению дизайна -->
    <section class="cp-card" data-rs="journal"><div class="rs-row"><h2 class="cp-h2" style="display:flex;gap:10px;align-items:center">Журнал изменений ${NEW}</h2><span class="rs-k">Кто и что менял: люди, автобиддер, ассистент, внешние сервисы</span></div>
      <table class="rs-tbl"><thead><tr><th style="width:120px">Когда</th><th style="width:150px">Источник</th><th>Изменение</th><th style="width:270px"></th></tr></thead><tbody>
      ${J.map(j => `<tr class="${j.conflict && !resolved ? 'warn' : ''}"><td class="rs-sub" style="font-size:13px">${esc(j.at)}</td><td><span class="rs-src ${j.src}">${srcL[j.src] || 'Человек'}</span><div class="rs-sub" style="margin-top:4px">${esc(j.who)}</div></td><td>${esc(j.t)}${j.c ? `<div class="rs-sub ${j.conflict && !resolved ? 'rs-org' : ''}" style="margin-top:2px">${esc(j.conflict && resolved ? (resolved === 'back' ? 'Возвращено 32 ₽, внешний сервис отключён от этой кампании' : 'Управление ставкой доверено внешнему сервису') : j.c)}</div>` : ''}</td><td>${j.conflict && !resolved ? '<div style="display:flex;gap:6px;justify-content:flex-end"><button class="rs-btn sm" data-conf="back">Вернуть 32 ₽</button><button class="rs-btn sm" data-conf="trust">Доверить сервису</button></div>' : ''}</td></tr>`).join('')}
      </tbody></table>
    </section>
    <!-- «Брендовые запросы» убраны по решению дизайна -->
    <!-- «Расписание показов» убрано по решению дизайна -->
    <section class="cp-card" data-rs="autoex"><div class="rs-row"><div><h2 class="cp-h2" style="display:flex;gap:10px;align-items:center">Автоисключение кластеров ${NEW}</h2><div class="rs-k" style="margin-top:2px">Правила проверяются раз в день. Не нужно ждать и следить, пока наберётся статистика</div></div><button class="rs-btn" data-arp>Какие кластеры попадут</button></div>
      <div class="rs-2"><div>
        <div class="rs-rule"><button class="rs-sw ${rules.brand ? 'on' : ''}" data-ar="brand" aria-label="Правило: свои брендовые"></button><span class="t">Свои брендовые запросы${isCPC ? '' : ' (для CPC)'}</span></div>
        <div class="rs-rule"><button class="rs-sw ${rules.cr ? 'on' : ''}" data-ar="cr" aria-label="Правило: конверсия"></button><span class="t">Конверсия в заказ ниже <input data-arv="crv" value="${rules.crv}"> % после <input data-arv="crn" value="${rules.crn}"> показов</span></div>
        <div class="rs-rule"><button class="rs-sw ${rules.ctr ? 'on' : ''}" data-ar="ctr" aria-label="Правило: CTR"></button><span class="t">CTR ниже <input data-arv="ctrv" value="${rules.ctrv}"> % за 7 дней</span></div>
        <div class="rs-rule"><button class="rs-sw ${rules.pos ? 'on' : ''}" data-ar="pos" aria-label="Правило: место"></button><span class="t">Место в выдаче хуже <input data-arv="posv" value="${rules.posv}"></span></div>
        <div class="rs-rule"><button class="rs-sw ${rules.delay ? 'on' : ''}" data-ar="delay" aria-label="Отложенное исключение"></button><span class="t">Отложенное исключение: отмеченные запросы исключить после <input data-arv="delayn" value="${rules.delayn}"> показов без кликов</span></div>
      </div><div style="display:flex;flex-direction:column;gap:8px"><b style="font-size:14px">Защищённые кластеры</b><div class="rs-k">Никогда не исключаются автоматически</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap" data-prot>${prot.map(p => `<span class="rs-chip" style="cursor:default">${esc(p)} <button class="rs-link" data-unprot="${esc(p)}" aria-label="Убрать ${esc(p)}" style="color:#8E8E99">✕</button></span>`).join('')}<input class="rs-in" data-addprot placeholder="+ кластер" style="width:140px"></div>
      </div></div>
    </section>
    <section class="cp-card" data-rs="notes"><div class="rs-row"><h2 class="cp-h2" style="display:flex;gap:10px;align-items:center">Заметки и теги ${NEW}</h2><span class="rs-k">Видны всей команде — понятно, что уже пробовал коллега</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${tags.map(t => `<span class="rs-tag" style="height:26px;font-size:12px;gap:4px">${esc(t)}<button class="rs-link" data-untag="${esc(t)}" aria-label="Убрать тег ${esc(t)}" style="color:#6B2BD9;font-size:12px">✕</button></span>`).join('')}${allTags().filter(x => !tags.includes(x.t)).map(x => `<button class="rs-tsug" data-pickt="${esc(x.t)}">+ ${esc(x.t)}</button>`).join('')}<input class="rs-in" data-addtag placeholder="+ новый тег" style="width:160px"></div>
      <div class="rs-notes">${notes.map(n => `<div class="rs-n">${esc(n.t)}<div class="rs-sub">${esc(n.a)} · ${esc(n.at)}</div></div>`).join('')}</div>
      <textarea class="rs-ta" data-note placeholder="Что сделали и почему — например «сняли кластер X, CR 0,3 %»"></textarea>
      <div style="display:flex;justify-content:flex-end"><button class="rs-btn" data-addnote>Добавить заметку</button></div>
    </section></div>`;
  }
  function wireCampaign(box, id, name, isCPC) {
    // запоминаем обработчики, чтобы повесить их и на блок, который переносим в «Поисковые кластеры»
    const hs = [], addOrig = box.addEventListener.bind(box);
    box.addEventListener = (t, f, o) => { hs.push([t, f, o]); addOrig(t, f, o); };
    const rerender = () => { box._autoex && box._autoex.remove(); box._journal && box._journal.remove(); const nb = el(campaignSections(id, name, isCPC)); box.replaceWith(nb); wireCampaign(nb, id, name, isCPC); placeAutoex(nb); };
    setTimeout(() => {
      const sec = box.querySelector('[data-rs=autoex]'); if (sec) { hs.forEach(([t, f, o]) => sec.addEventListener(t, f, o)); box._autoex = sec; sec.classList.add('rs-incard'); }
      const jr = box.querySelector('[data-rs=journal]'); if (jr) { const w = el('<div class="cp-body cp-body2" data-rs="journal-w"></div>'); w.appendChild(jr); const nt = box.querySelector('[data-rs=notes]'); if (nt) { nt.classList.add('rs-incard'); jr.appendChild(nt); } hs.forEach(([t, f, o]) => w.addEventListener(t, f, o)); box._journal = w; }
      if (!box.querySelector('section')) box.style.display = 'none';
      placeAutoex(box);
    }, 0);
    let paint = null;
    box.addEventListener('mousedown', e => { const c = e.target.closest('[data-hm] i'); if (!c) return; e.preventDefault(); paint = !c.classList.contains('on'); setCell(c); });
    box.addEventListener('mouseover', e => { if (paint === null) return; const c = e.target.closest('[data-hm] i'); if (c) setCell(c); });
    document.addEventListener('mouseup', () => { if (paint !== null) { paint = null; saveSched(); } });
    function setCell(c) { c.classList.toggle('on', paint); }
    function saveSched() { const s = DAYS.map((_, d) => Array.from({ length: 24 }, (_, h) => !!box.querySelector(`[data-hm] i[data-d="${d}"][data-h="${h}"].on`))); store.set('sched:' + id, s); const hs = box.querySelector('[data-hours]'); if (hs) hs.textContent = s.flat().filter(Boolean).length + ' ч в неделю · бюджет делится по включённым часам'; }
    box.addEventListener('click', e => {
      const pk = e.target.closest('[data-pickt]'); if (pk) { const t = store.get('tags', {}); t[id] = [...new Set([...(t[id] || []), pk.dataset.pickt])]; store.set('tags', t); rerender(); return; }
      const ut = e.target.closest('[data-untag]'); if (ut) { const t = store.get('tags', {}); t[id] = (t[id] || []).filter(x => x !== ut.dataset.untag); if (!t[id].length) delete t[id]; store.set('tags', t); rerender(); return; }
      const t = e.target;
      const gt = t.closest('[data-gtype]'); if (gt) { const g = store.get('goal:' + id, { type: 'ddr', v: 10, auto: 2 }); g.type = gt.dataset.gtype; store.set('goal:' + id, g); rerender(); }
      const ga = t.closest('[data-ga]'); if (ga) { const g = store.get('goal:' + id, { type: 'ddr', v: 10, auto: 2 }); g.auto = +ga.dataset.ga; store.set('goal:' + id, g); rerender(); }
      const cf = t.closest('[data-conf]'); if (cf) { store.set('conf:' + id, cf.dataset.conf); rerender(); toast(cf.dataset.conf === 'back' ? 'Ставка возвращена, внешний сервис не сможет менять её в этой кампании' : 'Ставкой управляет внешний сервис — правки будут видны в журнале'); }
      if (t.closest('[data-bx]')) { const v = !store.get('bx:' + id, false); store.set('bx:' + id, v); t.closest('[data-bx]').classList.toggle('on', v); if (v) bxPreview(); }
      if (t.closest('[data-bxp]')) bxPreview();
      const sp = t.closest('[data-sp]'); if (sp) { const k = sp.dataset.sp; const s = DAYS.map((_, d) => Array.from({ length: 24 }, (_, h) => k === 'all' ? true : k === 'day' ? h >= 7 && h <= 23 : (d >= 5 ? h >= 9 : h >= 17))); store.set('sched:' + id, s); rerender(); }
      const ar = t.closest('[data-ar]'); if (ar) { const r = store.get('ar:' + id, { brand: true, cr: true, crv: 1, crn: 300, ctr: false, ctrv: 0.5, pos: false, posv: 30, delay: true, delayn: 100 }); r[ar.dataset.ar] = !r[ar.dataset.ar]; store.set('ar:' + id, r); ar.classList.toggle('on', r[ar.dataset.ar]); }
      if (t.closest('[data-arp]')) {
        const C = [['сноуборд детский 120', 'CR 0,2 % после 820 показов'], ['сноуборд б у', 'CR 0 % после 410 показов'], ['крепления для сноуборда', 'CTR 0,3 %'], ['доска для серфинга', 'Место 41'], ['mseasfree', 'Свой брендовый запрос'], ['сноуборд', 'Защищённый кластер']];
        openChangeSet({ title: 'Автоисключение кластеров · ' + name, source: 'По текущим правилам · проверка раз в день', unit: 'кластеров', rows: C.map(([q, w]) => ({ name: q, meta: 'кластер', change: 'Исключить', before: 'показывается', after: 'исключён', why: w, skip: /Защищ/.test(w) ? 'Защищённый кластер' : null })) });
      }
      const up = t.closest('[data-unprot]'); if (up) { store.set('prot:' + id, store.get('prot:' + id, ['сноуборд', 'сноуборд mseasfree']).filter(x => x !== up.dataset.unprot)); rerender(); }
      if (t.closest('[data-addnote]')) { const v = ((t.closest('section') || box).querySelector('[data-note]') || box.querySelector('[data-note]') || {}).value?.trim(); if (!v) return; const n = store.get('notes:' + id, [{ t: 'Подняли автобиддер до 1–2 позиции на распродажу — вернуть после 15.12', a: 'Анна', at: '2 дек' }]); n.unshift({ t: v, a: 'Вы', at: 'сейчас' }); store.set('notes:' + id, n); rerender(); }
    });
    function bxPreview() {
      const BQ = [['mseasfree', '412 кликов'], ['mseasfree сноуборд', '268 кликов'], ['мсисфри', '96 кликов'], ['mseasfree twin', '74 клика'], ['сноуборд mseasfree 160', '51 клик']];
      openChangeSet({ title: 'Исключить брендовые запросы · ' + name, source: 'CPC · только эта кампания · товар остаётся в органической выдаче', unit: 'запросов', rows: BQ.map(([q, c], i) => ({ name: q, meta: c + ' за 7 дней', change: 'Исключить из показов', before: 'показывается', after: 'исключён', why: i === 4 ? '' : 'Место без рекламы — топ-3', skip: i === 4 ? 'Запрос с категорией приводит новых покупателей — оставили' : null })), spend: { label: 'Экономия', value: '≈ 4 200 ₽ в неделю', sub: '39 % кликов кампании' }, forecast: { label: 'Заказы', value: '−2 %', sub: 'по оценке, часть уйдёт в органику' } });
    }
    box.addEventListener('change', e => {
      if (e.target.matches('[data-gv]')) { const g = store.get('goal:' + id, { type: 'ddr', v: 10, auto: 2 }); const v = num(e.target.value); if (!isNaN(v)) { g.v = v; store.set('goal:' + id, g); } }
      const k = e.target.dataset.arv; if (k) { const r = store.get('ar:' + id, {}); r[k] = num(e.target.value); store.set('ar:' + id, r); }
    });
    box.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.matches('[data-addprot]') && e.target.value.trim()) { const p = store.get('prot:' + id, ['сноуборд', 'сноуборд mseasfree']); p.push(e.target.value.trim()); store.set('prot:' + id, p); rerender(); }
      if (e.target.matches('[data-addtag]') && e.target.value.trim()) { const t = store.get('tags', {}); t[id] = [...new Set([...(t[id] || []), e.target.value.trim()])]; store.set('tags', t); rerender(); }
    });
  }
  /* «Обратите внимание»: ошибки, которые мешают эффективности кампании (демо-данные по товару «Сноуборд MSEASFREE Twin») */
  const ATTN = {
    5870243: [
      { k: 'conflict', t: 'Конфликт показов', d: 'У товара 4 кампании с одинаковыми зонами показов — поиск и рекомендации. Они перебивают ставки друг друга в одном аукционе.', impact: 'CPC выше на 18 % за 7 дней', act: 'Развести по зонам', rows: [['ТЕСТ масс 1', 'Поиск, рекомендации', 'Только поиск'], ['ТЕСТ масс 4', 'Поиск, рекомендации', 'Только рекомендации'], ['ТЕСТ масс 2', 'Поиск, рекомендации', 'Приостановить: дублирует ТЕСТ масс 1'], ['Кампания от 11.11.2026', 'Поиск, рекомендации', 'Без изменений — на паузе']] },
      { k: 'compete', t: 'Ваши товары конкурируют за одни позиции', d: '3 ваших товара продвигаются по одним и тем же кластерам в поиске и занимают места друг у друга.', impact: '5 кластеров · до 31 % показов уходит соседям', act: 'Посмотреть пересечения',
        prods: ['Сноуборд MSEASFREE Twin, голубой', 'Сноуборд MSEASFREE универсальный, белый', 'Сноуборд MSEASFREE Twin, чёрный'], short: ['Twin, голубой', 'Универсальный, белый', 'Twin, чёрный'],
        cl: [['сноуборд', [4, 7, 9], [48, 41, 36]], ['сноуборд мужской', [3, 6, 11], [52, 44, 30]], ['сноуборд 160', [5, 8, 12], [39, 37, 28]], ['сноуборд twin', [2, 5, 6], [55, 46, 44]], ['доска для сноуборда', [6, 9, 14], [33, 31, 22]]] }
    ]
  };
  function attnHtml(items) {
    const open = store.get('attnOpen', true);
    const chev = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    return `<section class="cp-card rs-attn ${open ? '' : 'closed'}" data-rs="attn">
      <button class="rs-attn-h" data-atog aria-expanded="${open}"><span class="rs-attn-ic">!</span><b>Обратите внимание</b><span class="rs-attn-n">${items.length}</span><span class="rs-attn-sum">${open ? 'Ошибки, из-за которых кампания работает хуже' : items.map(x => esc(x.t)).join(' · ')}</span><span class="rs-attn-chev">${chev}</span></button>
      ${open ? `<div class="rs-attn-l">${items.map(x => `<div class="rs-attn-i"><div style="flex:1;min-width:0"><div><b>${esc(x.t)}</b><span class="rs-attn-imp">${esc(x.impact)}</span></div><div class="rs-attn-d">${esc(x.d)}</div></div><button class="rs-btn sm ${x.k === 'conflict' ? 'p' : ''}" data-attn="${x.k}">${esc(x.act)}</button></div>`).join('')}</div>` : ''}</section>`;
  }
  function openCompete(x) {
    const ov = el(`<div class="rs-ov" role="dialog" aria-modal="true" aria-label="Пересечения товаров в поиске"><div class="rs-dlg" style="width:min(820px,100%)"><div class="rs-dh"><div><h3>Ваши товары конкурируют за одни позиции</h3><span class="rs-k">Сноуборды MSEASFREE · позиция в поиске и ставка CPC по общим кластерам за 7 дней. Оставим кластер товару с лучшей позицией, у остальных исключим</span></div><span style="margin-left:auto"></span><button class="rs-x" data-a="close" aria-label="Закрыть">×</button></div>
      <div class="rs-db"><table class="rs-tbl"><thead><tr><th>Кластер</th>${x.short.map(p => `<th style="white-space:nowrap">${esc(p)}</th>`).join('')}<th>Оставить</th></tr></thead><tbody>
      ${x.cl.map(c => { const best = c[1].indexOf(Math.min(...c[1])); return `<tr><td><b style="font-weight:500">${esc(c[0])}</b></td>${c[1].map((pos, i) => `<td class="${i === best ? 'rs-grn' : ''}" style="white-space:nowrap">${pos} поз. · ${c[2][i]} ₽</td>`).join('')}<td style="white-space:nowrap">${esc(x.short[best])}</td></tr>`; }).join('')}
      </tbody></table><div class="rs-note">Сейчас товары поднимают ставки друг против друга. Если оставить кластер одному товару, ставка у него снизится, а показы не уйдут конкурентам.</div></div>
      <div class="rs-df"><span class="sp"></span><button class="rs-btn" data-a="close">Закрыть</button><button class="rs-btn p" data-a="apply">Исключить у остальных · ${x.cl.length * (x.prods.length - 1)}</button></div></div></div>`);
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (e.target === ov || (a && a.dataset.a === 'close')) { ov.remove(); return; }
      if (a && a.dataset.a === 'apply') { ov.remove(); const rows = []; x.cl.forEach(c => { const best = c[1].indexOf(Math.min(...c[1])); x.prods.forEach((p, i) => { if (i !== best) rows.push({ name: p, change: 'Кластер «' + c[0] + '»', before: 'в продвижении', after: 'исключён' }); }); }); applyQuick({ done: `Кластеры разведены: исключено ${rows.length} пересечений`, undo: false, rows }); }
    });
  }
  function openConflict(x) {
    const rows = x.rows.map(r => ({ name: r[0], change: 'Зоны показов', before: r[1], after: r[2] }));
    openChangeSet({ title: 'Развести кампании товара по зонам', source: 'Из блока «Обратите внимание» · кампании товара больше не будут перебивать ставки друг друга', unit: 'изменений', rows });
  }
  function ensureAttention(cp, id) {
    const art = campToArt[id], items = ATTN[art] || [];
    let box = cp.querySelector('[data-rs=attn-w]');
    const first = cp.querySelector(':scope > .cp-body:not([data-rs])');
    if (!items.length || !first) { box && box.remove(); return; }
    if (!box || box.dataset.art !== String(art)) {
      box && box.remove();
      box = el(`<div class="cp-body" data-rs="attn-w" data-art="${art}" style="margin-bottom:4px">${attnHtml(items)}</div>`);
      first.insertAdjacentElement('beforebegin', box);
      box.addEventListener('click', e => { if (e.target.closest('[data-atog]')) { store.set('attnOpen', !store.get('attnOpen', true)); box.innerHTML = attnHtml(items); return; } const b = e.target.closest('[data-attn]'); if (!b) return; const x = items.find(i => i.k === b.dataset.attn); if (x.k === 'compete') openCompete(x); else openConflict(x); });
    } else if (box.nextElementSibling !== first) first.insertAdjacentElement('beforebegin', box);
    // родной баннер «Конфликт показов» в статистике больше не нужен — он есть наверху
    const w = document.createTreeWalker(cp, NodeFilter.SHOW_TEXT); let tn; while ((tn = w.nextNode())) { if (/Конфликт показов:/.test(tn.nodeValue) && !tn.parentElement.closest('[data-rs]')) { const bn = tn.parentElement.closest('[class*=warn], [class*=alert], [class*=banner]') || tn.parentElement.parentElement; if (bn.style.display !== 'none') bn.style.display = 'none'; } }
    return;
    $$('.cp-body:not([data-rs]) *', cp).forEach(n => { if (n.children.length < 4 && /^\s*Конфликт показов:/.test(n.textContent) && !n.closest('[data-rs]') && n.style.display !== 'none') { const bn = n.closest('[class*=warn], [class*=alert], [class*=banner]') || n; bn.style.display = 'none'; } });
  }
  // «Автоисключение кластеров» живёт внутри родного острова «Поисковые кластеры», под таблицей
  function placeAutoex(box) {
    placeJournal(box);
    const sec = box && box._autoex; if (!sec) return;
    const cp = box.closest('.cp'); if (!cp) return;
    const h = [...cp.querySelectorAll('.cp-card h2, .cp-card .cp-h2')].find(x => /Поисковые кластеры/.test(x.textContent) && !x.closest('[data-rs]'));
    const card = h && h.closest('.cp-card'); if (!card) return;
    if (sec.parentElement !== card || card.lastElementChild !== sec) card.appendChild(sec);
  }
  // «Журнал изменений» — отдельный остров в самом низу страницы кампании
  function placeJournal(box) {
    const w = box && box._journal; if (!w) return;
    const cp = box.closest('.cp'); if (!cp) return;
    if (w.parentElement !== cp || cp.lastElementChild !== w) cp.appendChild(w);
  }
  function ensureCampaign() {
    $$('.wbm .cp [data-rs=cp]').forEach(b => placeAutoex(b));
    // «Прогноз по поиску» — вплотную к «Бюджету» и «Зонам показов»: 16px между блоками
    $$('.wbm .cp .cp-body2 > section.cp-grp:not(:first-child) h3.cp-h3').forEach(h => { if (!/Прогноз/.test(h.textContent)) return; const sec = h.closest('section.cp-grp'); if (sec && !sec.classList.contains('rs-fcnear')) sec.classList.add('rs-fcnear'); });
    $$('.wbm .cp').forEach(cp => { const tt = (cp.querySelector('.cp-top') || {}).innerText || ''; const id = (tt.match(/ID\s*(\d+)/) || [])[1]; if (id) ensureAttention(cp, id); });
    $$('.wbm .cp').forEach(cp => {
      const grp = cp.querySelector('section.cp-grp'); if (!grp) return;
      const top = cp.querySelector('.cp-top'); const tt = top ? top.innerText : '';
      const id = (tt.match(/ID\s*(\d+)/) || [])[1] || 'x';
      const name = ((top && top.querySelector('h1')) || {}).textContent || tt.split('\n')[0];
      const ex = cp.querySelector('[data-rs=cp]');
      if (ex && ex.dataset.id === id) return;
      if (ex) { ex._autoex && ex._autoex.remove(); ex._journal && ex._journal.remove(); ex.remove(); }
      const box = el(campaignSections(id, name.trim(), /\bCPC\b/.test(tt)));
      grp.insertAdjacentElement('afterend', box); wireCampaign(box, id, name.trim(), /\bCPC\b/.test(tt));
    });
  }


  /* =====================================================================
     5. ОБЩИЙ БЮДЖЕТ ТОВАРА: включается на товаре, делится между активными
        кампаниями; пока включён, бюджет кампаний меняется только через товар
     ===================================================================== */
  const pbAll = () => store.get('pb', {});
  const pbSet = (art, v) => { const a = pbAll(); a[art] = v; store.set('pb', a); };
  const campToArt = {}, artName = {};
  const pbLocked = id => { const a = campToArt[id]; return !!(a && (pbAll()[a] || {}).on); };
  const LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  const pbCss = `
  .rs-hide{display:none!important}
  .rs-pbc{display:flex;flex-direction:column;align-items:flex-end;gap:2px;max-width:100%;text-align:right}
  .wbm .rs-pbv{border:0;background:none;font:inherit;font-size:15px!important;font-weight:600;color:#1B1B1F;cursor:pointer;padding:2px 6px;margin-right:-6px;border-radius:6px;display:inline-flex;gap:4px;align-items:center}
  .rs-pbv:hover{background:#F2F2F5}
  .rs-pbs{font-size:12px;line-height:16px;color:#6E6E7A}
  .wbm .tr .rs-pbt{opacity:0;pointer-events:none;transition:opacity .12s ease}
  .wbm .tr:hover .rs-pbt,.wbm .tr .rs-pbt:focus-visible{opacity:1;pointer-events:auto}
  .wbm .tr .rs-pbt.on{opacity:1;pointer-events:auto;color:#6E6E7A}
  .wbm .tr .rs-pbt.on i{visibility:hidden}
  .wbm .tr:hover .rs-pbt.on i,.wbm .tr .rs-pbt.on:focus-visible i{visibility:visible}
  .wbm .tr:hover .rs-pbt.on{color:#5E5E69}
  .wbm .rs-pbt{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:4px 0 0;font:inherit;font-size:12px!important;line-height:16px;font-weight:500;color:#5E5E69;cursor:pointer;white-space:nowrap}
  .rs-pbt:hover{color:#1B1B1F}
  .rs-pbt i{position:relative;width:26px;height:16px;border-radius:8px;background:#D4D4DC;flex:none;transition:background .15s}
  .rs-pbt i::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:left .15s}
  /* единый вид цифр и никаких сдвигов: карандаш всегда занимает место, появляется только цветом */
  .wbm .bcell .chev{transition:width .18s ease,margin-left .18s ease,opacity .18s ease}
  .rs-pbt.on i{background:#9C45FD}.rs-pbt.on i::after{left:12px}
  .wbm .tr.prow .bcell ~ .rs-pbt{margin-right:8px}
  .rs-lock > .cwrap{display:none!important}
  .rs-lock{cursor:not-allowed}
  .rs-ln{padding-top:8px;display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:right;max-width:100%;cursor:not-allowed}.rs-ln b{font-size:14px;line-height:20px;font-weight:400;color:#1B1B1F;font-variant-numeric:tabular-nums}.rs-ln span{display:inline-flex;gap:4px;align-items:center;font-size:12px;line-height:16px;font-weight:500;color:#6B2BD9}.rs-ln.off span{color:#8E8E99}
  .rs-ln.off{color:#8E8E99}
  .rs-tlock{position:relative}
  .rs-tlock > *:not(.rs-tln){opacity:.5}
  .rs-tln{display:flex;gap:6px;align-items:center;margin-top:8px;font-size:12px;line-height:16px;color:#6B2BD9}
  `;
  const st2 = document.createElement('style'); st2.textContent = pbCss; document.head.appendChild(st2);

  function listGroups(root) {
    const out = []; let g = null;
    $$('.tblwrap .tr:not(.th)', root).forEach(r => {
      if (r.classList.contains('prow')) { g = { p: r, kids: [] }; out.push(g); }
      else if (r.classList.contains('nested') && g) g.kids.push(r);
    });
    return out;
  }
  const isActive = r => { const sw = r.querySelector('.sw'); return sw ? sw.classList.contains('on') : /Активна/.test(r.innerText); };
  function shares(kids, root, total) {
    const act = kids.filter(isActive), w = act.map(k => Math.max(1, num(info(k, root).spend) || 1)), sw = w.reduce((a, b) => a + b, 0);
    const m = new Map(); act.forEach((k, i) => m.set(k, Math.round(total * w[i] / sw / 100) * 100)); return m;
  }
  function ensureProductBudget() {
    const root = $('.wbm section.list'); if (!root) return;
    const narrow = !!root.closest('.sp-left');
    const hs = headers(root), bi = hs.findIndex(h => h.startsWith('Остаток бюджета'));
    listGroups(root).forEach(({ p, kids }) => {
      const art = ((p.innerText.match(/Арт\.\s*(\d+)/) || [])[1]); if (!art) return;
      artName[art] = ((p.querySelector('.pname') || {}).textContent || '').trim();
      kids.forEach(k => { const id = (k.innerText.match(/ID\s*(\d+)/) || [])[1]; if (id) campToArt[id] = art; });
      if (narrow || bi < 0) return;
      const cfg = pbAll()[art] || { on: false };
      const cell = p.children[bi]; if (!cell) return;
      const orig = cell.querySelector('.cwrap > span:not(.rs-pbc)');
      const sum = (orig ? num(orig.textContent) : 0) - (DEMO_BUDGET_CUT[art] || 0);
      orig && !orig.classList.contains('rs-hide') && orig.classList.add('rs-hide');
      const total = cfg.on ? (cfg.total || sum) : sum;
      const nAct = kids.filter(isActive).length;
      const PEN = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"></path><path d="M13.5 6.5l4 4"></path></svg>';
      const tg = on => `<button class="rs-pbt${on ? ' on rs-pbt-show' : ''}" data-pbt="${art}" aria-pressed="${on}" aria-label="Бюджет на товар"><i></i>Бюджет на товар</button>`;
      const html = cfg.on
        ? `<button class="bcell" data-pbe="${art}" aria-label="Общий бюджет товара: ${fmt(total)} ₽. Изменить"><span class="bv" style="font-weight:500">${fmt(total)} ₽${PEN}</span><span class="csub">${(cfg.auto || {}).on ? `<span class="s-chip-on">${ICON_ON}Автопополнение</span>` : `<span class="s-chip">${ICON_OFF}Без автопополнения</span>`}</span></button>${tg(true)}`
        : `<span style="font-weight:500">${isNaN(sum) ? '—' : fmt(sum) + ' ₽'}</span><span class="rs-pbs" style="white-space:nowrap">сумма кампаний</span>${tg(false)}`;
      let box = cell.querySelector('.rs-pbc');
      if (!box) { box = el('<div class="rs-pbc"></div>'); (cell.querySelector('.cwrap') || cell).appendChild(box); }
      if (box.dataset.k !== html) { box.innerHTML = html; box.dataset.k = html; }
      const sh = cfg.on ? shares(kids, root, total) : null;
      kids.forEach(k => {
        const c = k.children[bi]; if (!c) return;
        let n = c.querySelector('.rs-ln');
        if (!cfg.on) { c.classList.remove('rs-lock'); n && n.remove(); return; }
        if (!c.classList.contains('rs-lock')) c.classList.add('rs-lock');
        const nh = sh.has(k) ? `<b>≈ ${fmt(sh.get(k))} ₽</b><span>${LOCK}из бюджета товара</span>${(cfg.auto || {}).on ? '<span style="color:#8E8E99">автопополнение — на товаре</span>' : ''}` : `<b>0 ₽</b><span>${LOCK}на паузе</span>`;
        if (!n) { n = el('<div class="rs-ln"></div>'); c.appendChild(n); }
        if (n.classList.contains('off') === sh.has(k)) n.classList.toggle('off', !sh.has(k));
        if (n.dataset.k !== nh) { n.innerHTML = nh; n.dataset.k = nh; }
      });
    });
    alignBudgetCol(root, bi, narrow);
    // страница кампании: плитка бюджета
    $$('.wbm .cp').forEach(cp => {
      const tt = (cp.querySelector('.cp-top') || {}).innerText || '', id = (tt.match(/ID\s*(\d+)/) || [])[1];
      const tile = cp.querySelector('.cp-row1 > .cp-tile'); if (!tile) return;
      const on = id && pbLocked(id);
      let n = tile.querySelector('.rs-tln');
      if (tile.classList.contains('rs-tlock') !== !!on) tile.classList.toggle('rs-tlock', !!on);
      if (!on) { n && n.remove(); return; }
      if (!n) { n = el(`<div class="rs-tln">${LOCK}<span>Бюджет задаётся на товаре «${esc(artName[campToArt[id]] || '')}»</span></div>`); tile.appendChild(n); }
    });
  }
  const ICON_ON = '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#17693A"></circle><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  const ICON_OFF = '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1B1B1F"></circle><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"></path></svg>';
  const campHasAuto = (k, root) => { const c = k.children[headers(root).findIndex(h => h.startsWith('Остаток бюджета'))]; return !!(c && c.querySelector('.s-chip-on')); };

  /* одна правая линия для всей колонки «Остаток бюджета» */
  let budgetInset = null;
  const textRight = el0 => { const t = [...el0.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return el0.getBoundingClientRect().right; const r = document.createRange(); r.selectNodeContents(t); return r.getBoundingClientRect().right; };
  function alignBudgetCol(root, bi, narrow) {
    if (narrow || bi < 0) return;
    const rows = $$('.tblwrap .tr:not(.th)', root);
    // одна линия текста в колонке: правый край кнопки кампании (вся ширина ячейки) минус поле 8; карандаш выезжает только при наведении
    const colInset = ci => { const r = rows.find(r => r.classList.contains('nested') && r.children[ci] && r.children[ci].offsetParent) || rows.find(r => r.children[ci] && r.children[ci].offsetParent); if (!r) return null; return (parseFloat(getComputedStyle(r.children[ci]).paddingRight) || 0) + 8; };
    budgetInset = colInset(bi); if (budgetInset == null) return;
    const fit = (node, cellEl) => {
      if (!node || !node.offsetParent || node.querySelector(':scope > .bcell')) return;
      const want = cellEl.getBoundingClientRect().right - budgetInset;
      const cur = parseFloat(node.style.marginRight) || 0;
      const d = Math.round(node.getBoundingClientRect().right - want);
      if (Math.abs(d) >= 1) node.style.marginRight = (cur + d) + 'px';
    };
    rows.forEach(r => {
      const c = r.children[bi]; if (!c) return;
      fit(c.querySelector('.rs-pbc'), c);
      fit(c.querySelector('.rs-ln'), c);
    });
  }
  function pbEdit(art) {
    const root = $('.wbm section.list'), g = listGroups(root).find(g => (g.p.innerText.match(/Арт\.\s*(\d+)/) || [])[1] === art); if (!g) return;
    pbEditMany([{ g, art, name: artName[art] || ((g.p.querySelector('.pname') || {}).textContent || '').trim() }]);
  }
  // шторка «Бюджет на товар» — как у кампании: остаток, пополнить, автопополнение; для одного или нескольких товаров
  function pbEditMany(ps) {
    const wbm = $('.wbm'), root = $('.wbm section.list'); if (!wbm || !root) return;
    const bi = headers(root).findIndex(h => h.startsWith('Остаток бюджета'));
    const sumOf = x => { const c = x.g.p.children[bi], o = c && c.querySelector('.cwrap > span.rs-hide'); return Math.max(0, (o ? num(o.textContent) : 0) - (DEMO_BUDGET_CUT[x.art] || 0)); };
    const cfgs = {}; ps.forEach(x => { cfgs[x.art] = { ...(pbAll()[x.art] || {}) }; });
    const totalOf = x => cfgs[x.art].on ? (cfgs[x.art].total || sumOf(x)) : sumOf(x);
    const total = ps.reduce((s0, x) => s0 + totalOf(x), 0);
    const au0 = (cfgs[ps[0].art].auto) || { on: false, below: 1000, add: 3000 };
    const many = ps.length > 1, nw = `${ps.length} ${ps.length % 10 === 1 && ps.length % 100 !== 11 ? 'товар' : [2, 3, 4].includes(ps.length % 10) && ![12, 13, 14].includes(ps.length % 100) ? 'товара' : 'товаров'}`;
    $$('.rs-dr, .rs-drov').forEach(x => x.remove());
    const ov = el('<div class="dr-ov rs-drov"></div>');
    const dr = el(`<aside class="dr rs-dr" role="dialog" aria-modal="true" aria-label="Бюджет на товар" tabindex="-1">
      <div class="dr-h"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="dr-t">Бюджет на товар</span><span class="muted" style="font-size:13px">${many ? 'Выбрано ' + nw : esc(ps[0].name)}</span></div><button class="fbtn ibtn" data-x aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
      <div class="dr-b">
        <div class="dr-row" style="align-items:center"><h3 class="dr-h3" style="margin:0">Один бюджет на все кампании товара</h3><button class="sw on" aria-pressed="true" aria-label="Бюджет на товар" data-pbon></button></div>
        <div data-pbbody style="display:flex;flex-direction:column;gap:24px">
        ${many ? '<span data-will hidden></span>' : `<div class="dr-card"><span class="muted" style="font-size:13px">Остаток бюджета</span><span class="dr-big">${fmt(total)} ₽</span><span data-will style="font-size:13px;color:#17693A;font-weight:500"></span></div>`}
        <div><h3 class="dr-h3" style="${many ? 'margin-bottom:4px' : ''}">Пополнить${many ? ' каждый товар' : ''}</h3>${many ? '<p class="muted" style="margin:0 0 12px;font-size:13px">Сумма добавится к бюджету каждого выбранного товара</p>' : ''}<label class="dr-in"><input type="text" inputmode="numeric" placeholder="Сумма" aria-label="Сумма пополнения" data-amt value=""><span class="muted">₽</span></label>
          <div class="dr-qs">${[1000, 3000, 5000, 10000].map(v => `<button class="chip" data-q="${v}">+ ${fmt(v)} ₽</button>`).join('')}</div>
          <p class="muted" style="margin:10px 0 0;font-size:13px">С единого счёта · доступно 99 412 ₽</p></div>
        <div class="dr-row"><div style="display:flex;flex-direction:column;gap:4px"><h3 class="dr-h3" style="margin:0">Автопополнение</h3><span class="muted" style="font-size:13px">Пополним бюджет${many ? ' каждого товара' : ''}, когда остаток станет ниже порога</span></div><button class="sw ${au0.on ? 'on' : ''}" aria-pressed="${au0.on}" aria-label="Автопополнение" data-au></button></div>
        <div class="dr-grid" data-aug style="${au0.on ? '' : 'display:none'}"><label>Когда остаток ниже<span class="dr-in"><input type="text" inputmode="numeric" data-below value="${fmt(au0.below)}"><span class="muted">₽</span></span></label><label>Пополнять на<span class="dr-in"><input type="text" inputmode="numeric" data-add value="${fmt(au0.add)}"><span class="muted">₽</span></span></label></div>
        </div>
      </div>
      <div class="dr-f"><button class="fbtn" data-x>Отмена</button><button class="primary" data-go style="background-color:#9C45FD;opacity:1">Сохранить</button></div></aside>`);
    wbm.appendChild(ov); wbm.appendChild(dr); dr.focus();
    const close = () => { ov.remove(); dr.remove(); document.removeEventListener('keydown', onK, true); };
    const onK = e => { if (e.key === 'Escape' && !$('.rs-ov')) { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onK, true); ov.addEventListener('click', close);
    const amt = () => { const v = num(dr.querySelector('[data-amt]').value); return isNaN(v) ? 0 : v; };
    const isOn = () => dr.querySelector('[data-pbon]').classList.contains('on');
    const paint = () => { const a = amt(); dr.querySelector('[data-will]').textContent = a && !many ? `Станет ${fmt(total + a)} ₽` : ''; dr.querySelector('[data-go]').textContent = !isOn() ? 'Выключить бюджет на товар' : a ? `Пополнить на ${fmt(a)} ₽${many ? ' каждый' : ''}` : 'Сохранить'; };
    paint();
    dr.addEventListener('input', e => { if (e.target.matches('[data-amt]')) paint(); });
    dr.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) { close(); return; }
      const q = e.target.closest('[data-q]'); if (q) { dr.querySelector('[data-amt]').value = fmt(amt() + +q.dataset.q); paint(); return; }
      const po = e.target.closest('[data-pbon]'); if (po) { const on = !po.classList.contains('on'); po.classList.toggle('on', on); po.setAttribute('aria-pressed', on); dr.querySelector('[data-pbbody]').style.display = on ? 'flex' : 'none'; paint(); return; }
      const sw = e.target.closest('[data-au]'); if (sw) { const on = !sw.classList.contains('on'); sw.classList.toggle('on', on); sw.setAttribute('aria-pressed', on); dr.querySelector('[data-aug]').style.display = on ? '' : 'none'; return; }
      if (e.target.closest('[data-go]')) {
        const prev = {}; ps.forEach(x => { prev[x.art] = pbAll()[x.art]; });
        const undo = () => { const all = pbAll(); ps.forEach(x => { if (prev[x.art]) all[x.art] = prev[x.art]; else delete all[x.art]; }); store.set('pb', all); ensureProductBudget(); };
        close();
        if (!isOn()) { ps.forEach(x => pbSet(x.art, { ...cfgs[x.art], on: false })); ensureProductBudget(); applyQuick({ done: `Бюджет на товар выключен${many ? ': ' + nw : ''} — бюджеты снова у каждой кампании`, onUndo: undo, rows: [] }); return; }
        const a = amt(), nau = { on: dr.querySelector('[data-au]').classList.contains('on'), below: num(dr.querySelector('[data-below]').value) || 1000, add: num(dr.querySelector('[data-add]').value) || 3000 };
        ps.forEach(x => pbSet(x.art, { ...cfgs[x.art], on: true, total: totalOf(x) + a, auto: nau }));
        ensureProductBudget();
        applyQuick({ done: a ? (many ? `Бюджет пополнен на ${fmt(a)} ₽ у каждого из ${nw.replace(/товара$|товаров$/, 'товаров').replace(/товар$/, 'товара')}` : `Бюджет товара пополнен на ${fmt(a)} ₽`) : `Бюджет на товар сохранён${many ? ': ' + nw : ''}`, onUndo: undo, rows: ps.map(x => ({ name: x.name, change: 'Бюджет товара', before: fmt(totalOf(x)) + ' ₽', after: fmt(totalOf(x) + a) + ' ₽' })) });
      }
    });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pbt]');
    if (t) {
      e.preventDefault(); e.stopPropagation();
      const art = t.dataset.pbt, cfg = pbAll()[art] || { on: false };
      const cell = t.closest('.td'), orig = cell && cell.querySelector('.cwrap > span.rs-hide'), sum = orig ? num(orig.textContent) : 0;
      const root = $('.wbm section.list'), g = listGroups(root).find(g => (g.p.innerText.match(/Арт\.\s*(\d+)/) || [])[1] === art);
      const nAct = g ? g.kids.filter(isActive).length : 0;
      if (!cfg.on) { pbSet(art, { on: true, total: cfg.total || sum }); toast(`Бюджет на товар включён: ${fmt(cfg.total || sum)} ₽ на все кампании товара`); void nAct; }
      else { pbSet(art, { on: false, total: cfg.total }); toast('Бюджет на товар выключен: бюджеты кампаний снова задаются отдельно, автоматически не распределяем'); }
      ensureProductBudget(); return;
    }
    const ed = e.target.closest('[data-pbe]');
    if (ed) { e.preventDefault(); e.stopPropagation(); pbEdit(ed.dataset.pbe); return; }
    const lc = e.target.closest('.rs-lock, .rs-tlock:not(.rs-tllock)');
    if (lc && !e.target.closest('.rs-pop')) {
      const row = lc.closest('.tr'), cp = lc.closest('.cp');
      const id = ((row || cp || document.body).innerText.match(/ID\s*(\d+)/) || [])[1], art = campToArt[id];
      if (!art) return;
      e.preventDefault(); e.stopPropagation();
      const r = lc.getBoundingClientRect();
      const p = popover(r.left, r.bottom + 8, `<b>Бюджет задаётся на товаре</b><div style="font-size:14px;line-height:20px">У товара «${esc(artName[art])}» включён общий бюджет — он сам делится между активными кампаниями. Отдельно бюджет кампании изменить нельзя.</div><div style="display:flex;flex-direction:column;gap:6px"><button class="rs-btn p" data-ok>Изменить бюджет товара</button><button class="rs-btn" data-off>Выключить общий бюджет</button></div>`, () => { if ($(`[data-pbe="${art}"]`)) pbEdit(art); else toast('Откройте список, чтобы изменить бюджет товара'); });
      p.querySelector('[data-off]').addEventListener('click', () => { pbSet(art, { on: false, total: (pbAll()[art] || {}).total }); p.remove(); toast('Общий бюджет выключен: бюджеты кампаний снова задаются отдельно'); ensureProductBudget(); });
    }
  }, true);


  /* =====================================================================
     6. ДНЕВНОЙ ЛИМИТ ТОВАРА: включается отдельно от бюджета. Все кампании
        товара вместе не тратят в день больше лимита; пока он включён,
        лимит у кампаний не задаётся
     ===================================================================== */
  const plAll = () => store.get('pl', {});
  const plSet = (art, v) => { const a = plAll(); a[art] = v; store.set('pl', a); };
  const plLocked = id => { const a = campToArt[id]; return !!(a && (plAll()[a] || {}).on); };
  const st3 = document.createElement('style'); st3.textContent = `
  .rs-llock > .cwrap{display:none!important}
  .rs-llock{cursor:not-allowed}
  .rs-lln{padding-top:8px;display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:right;cursor:not-allowed}
  .rs-lln b{font-size:15px;line-height:20px;font-weight:500;color:#8E8E99}
  .rs-lln span{display:inline-flex;gap:4px;align-items:center;font-size:14px;line-height:20px;font-weight:400;color:#6B2BD9}
  .rs-plc{display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:right}
  .rs-plc > .rs-pbt.off-lbl{opacity:0}
  `; document.head.appendChild(st3);
  const PEN2 = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"></path><path d="M13.5 6.5l4 4"></path></svg>';
  const CRB = '<span class="s-cr"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l2.5-6 4 12 2.5-6h7"></path></svg>Растёт от CR</span>';
  let limitInset = null;
  function ensureProductLimit() {
    const root = $('.wbm section.list'); if (!root) return;
    const narrow = !!root.closest('.sp-left');
    const hs = headers(root), li = hs.findIndex(h => h.startsWith('Дневной лимит'));
    if (narrow || li < 0) return;
    const groups = listGroups(root);
    groups.forEach(({ p, kids }) => {
      const art = ((p.innerText.match(/Арт\.\s*(\d+)/) || [])[1]); if (!art) return;
      const L = plAll()[art] || { on: false };
      const pc = p.children[li]; if (!pc) return;
      const orig = pc.querySelector('.cwrap');
      if (orig && !orig.classList.contains('rs-hide')) orig.classList.add('rs-hide');
      const tg = `<button class="rs-pbt${L.on ? ' on' : ''}" data-plt="${art}" aria-pressed="${!!L.on}" aria-label="Лимит на товар"><i></i>Лимит на товар</button>`;
      const html = L.on
        ? `<button class="bcell" data-ple="${art}" aria-label="Дневной лимит товара: ${fmt(L.v)} ₽ в день. Изменить"><span class="bv" style="font-weight:500">${fmt(L.v)} ₽ в день${PEN2}</span>${L.cr ? `<span class="csub">${(L.metric || 'CR') === 'CR' ? CRB : CRB.replace('Растёт от CR', 'Растёт от ДРР')}</span>` : ''}</button>${tg}`
        : `<span style="color:#1B1B1F">—</span>${tg}`;
      let box = pc.querySelector('.rs-plc');
      if (!box) { box = el('<div class="rs-plc"></div>'); pc.appendChild(box); }
      if (box.dataset.k !== html) { box.innerHTML = html; box.dataset.k = html; }
      kids.forEach(k => {
        const c = k.children[li]; if (!c) return;
        let n = c.querySelector('.rs-lln');
        if (!L.on) { c.classList.remove('rs-llock'); n && n.remove(); return; }
        if (!c.classList.contains('rs-llock')) c.classList.add('rs-llock');
        if (n && n.querySelector('b')) { n.remove(); n = null; }
        if (!n) { n = el(`<div class="rs-lln"><span>${LOCK}в лимите товара</span></div>`); c.appendChild(n); }
      });
    });
    // одна правая линия: как у лимита обычной кампании
    const rows = $$('.tblwrap .tr:not(.th)', root);
    { const r0 = rows.find(r => r.classList.contains('nested') && r.children[li] && r.children[li].offsetParent) || rows.find(r => r.children[li] && r.children[li].offsetParent); limitInset = r0 ? (parseFloat(getComputedStyle(r0.children[li]).paddingRight) || 0) + 8 : (budgetInset != null ? budgetInset : 16); }
    rows.forEach(r => { const c = r.children[li]; if (!c) return; [c.querySelector('.rs-plc'), c.querySelector('.rs-lln')].forEach(node => { if (!node || !node.offsetParent || node.querySelector(':scope > .bcell')) return; const want = c.getBoundingClientRect().right - limitInset, cur = parseFloat(node.style.marginRight) || 0, d = Math.round(node.getBoundingClientRect().right - want); if (Math.abs(d) >= 1) node.style.marginRight = (cur + d) + 'px'; }); });
    // страница кампании: плитка дневного лимита
    $$('.wbm .cp').forEach(cp => {
      const tt = (cp.querySelector('.cp-top') || {}).innerText || '', id = (tt.match(/ID\s*(\d+)/) || [])[1];
      const t2 = cp.querySelector('.cp-row1 > .cp-tile:nth-child(2)'); if (!t2) return;
      const on = !!(id && plLocked(id));
      if (t2.classList.contains('rs-tlock') !== on) t2.classList.toggle('rs-tlock', on);
      t2.classList.toggle('rs-tllock', on);
      let n = t2.querySelector('.rs-tln');
      if (!on) { n && n.remove(); return; }
      if (!n) t2.appendChild(el(`<div class="rs-tln">${LOCK}<span>Дневной лимит задаётся на товаре: ${fmt((plAll()[campToArt[id]] || {}).v || 0)} ₽ в день на все кампании</span></div>`));
    });
  }
  function plEdit(art, turningOn) {
    const root = $('.wbm section.list'), g = listGroups(root).find(g => (g.p.innerText.match(/Арт\.\s*(\d+)/) || [])[1] === art); if (!g) return;
    const wbm = $('.wbm'); if (!wbm) return;
    const L0 = plAll()[art] || { on: false, v: 0, carry: false, cr: false };
    const li = headers(root).findIndex(h => h.startsWith('Дневной лимит'));
    const campLim = k => { const c = k.children[li]; const w = c && c.querySelector('.cwrap'); return w ? num(w.textContent) : NaN; };
    const act = g.kids.filter(isActive);
    const sugg = act.reduce((s0, k) => s0 + (campLim(k) || 0), 0) || 3000;
    $$('.rs-dr, .rs-drov').forEach(x => x.remove());
    const ov = el('<div class="dr-ov rs-drov"></div>');
    const onNow = turningOn ? true : !!L0.on;
    const metric0 = L0.metric || 'CR';
    let rules = (L0.rules || []).map(r => ({ ...r }));
    const X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
    const Q = t => `<span class="fc-q" tabindex="0" title="${t}" aria-label="${t}">?</span>`;
    const nk = g.kids.length || +((g.p.innerText.match(/(\d+)\s*кампани/) || [])[1] || 0), nkw = nk === 1 ? 'кампания' : nk < 5 ? 'кампании' : 'кампаний';
    const dr = el(`<aside class="dr rs-dr" role="dialog" aria-modal="true" aria-label="Дневной лимит товара" tabindex="-1">
      <div class="dr-h"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="dr-t">Дневной лимит товара</span><span class="muted" style="font-size:13px">${esc(artName[art])} · ${nk} ${nkw}</span></div><button class="fbtn ibtn" data-x aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
      <div class="dr-b">
        <div class="ls"><div class="dr-row" style="align-items:center"><h3 class="dr-h3" style="margin:0">Ограничивать расход в&nbsp;день</h3><button class="sw ${onNow ? 'on' : ''}" aria-pressed="${onNow}" aria-label="Ограничивать расход в день" data-sw="on"></button></div>
          <span class="muted" style="font-size:13px" data-hint>${onNow ? 'Равномерно распределим сумму в&nbsp;течение суток на&nbsp;все кампании товара' : 'Выключено: лимит задаётся у&nbsp;каждой кампании отдельно'}</span>
          <div data-body style="display:${onNow ? 'contents' : 'none'}">
            <label class="dr-in" style="margin-top:8px"><input type="text" inputmode="numeric" placeholder="Сумма" data-v value="${fmt(L0.v || sugg)}" aria-label="Дневной лимит товара"><span class="muted">₽</span></label>
            <label class="lchk"><input class="cb" type="checkbox" data-carry ${L0.carry ? 'checked' : ''}><span>Переносить неистраченные деньги</span>${Q('Если за день лимит не израсходован, остаток добавим к лимиту следующего дня')}</label>
          </div></div>
        <div class="ls" data-body2 style="border-top:1px solid rgb(236,236,240);padding-top:20px;${onNow ? '' : 'display:none'}">
          <h3 class="dr-h3" style="margin:0;display:inline-flex;align-items:center;gap:6px">Правила увеличения${Q('Лимит поднимется до указанной суммы, пока метрика держится в нужном диапазоне')}</h3>
          <span class="muted" style="font-size:13px">Увеличим лимит в&nbsp;зависимости от&nbsp;метрики</span>
          <label class="dr-in lsel" style="margin-top:8px"><select aria-label="Метрика для правил" data-m><option value="ДРР"${metric0 === 'ДРР' ? ' selected' : ''}>ДРР</option><option value="CR"${metric0 === 'CR' ? ' selected' : ''}>CR</option></select><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></label>
          <div data-rules style="display:contents"></div>
          <button class="fbtn" data-add style="align-self:flex-start;margin-top:4px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>Условие</button>
        </div>
      </div>
      <div class="dr-f"><button class="fbtn" data-x>Отмена</button><button class="primary" data-go style="background-color:#9C45FD;opacity:1">Сохранить</button></div></aside>`);
    wbm.appendChild(ov); wbm.appendChild(dr); dr.focus();
    const mSel = dr.querySelector('[data-m]');
    const drawRules = () => {
      const m = mSel.value, dir = m === 'ДРР' ? 'ниже' : 'выше';
      dr.querySelector('[data-rules]').innerHTML = rules.map((r, n) => `<div class="lrule"><label class="dr-in lfield"><span class="muted">Если ${m} ${dir}</span><input type="text" inputmode="numeric" data-rt="${n}" aria-label="Условие ${n + 1}: ${m} ${dir}, %" value="${esc(String(r.t))}"><span>%</span></label><label class="dr-in lfield"><span class="muted">Повысить до</span><input type="text" inputmode="numeric" data-rv="${n}" aria-label="Условие ${n + 1}: повысить лимит до, ₽" value="${fmt(r.v)}"><span>₽</span></label><button class="fbtn ibtn" data-del="${n}" aria-label="Удалить условие ${n + 1}" style="width:32px;height:32px;background:transparent">${X}</button></div>`).join('');
    };
    const readRules = () => { rules = rules.map((r, n) => ({ t: (dr.querySelector(`[data-rt="${n}"]`) || {}).value || r.t, v: num((dr.querySelector(`[data-rv="${n}"]`) || {}).value) || r.v })); };
    drawRules();
    mSel.addEventListener('change', () => { readRules(); drawRules(); });
    const close = () => { ov.remove(); dr.remove(); document.removeEventListener('keydown', onK, true); };
    const onK = e => { if (e.key === 'Escape' && !$('.rs-ov')) { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onK, true); ov.addEventListener('click', close);
    dr.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) { close(); return; }
      const b = e.target.closest('[data-sw]');
      if (b) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
        dr.querySelector('[data-body]').style.display = on ? 'contents' : 'none'; dr.querySelector('[data-body2]').style.display = on ? '' : 'none';
        dr.querySelector('[data-hint]').innerHTML = on ? 'Равномерно распределим сумму в&nbsp;течение суток на&nbsp;все кампании товара' : 'Выключено: лимит задаётся у&nbsp;каждой кампании отдельно'; return; }
      if (e.target.closest('[data-add]')) { readRules(); const base = num(dr.querySelector('[data-v]').value) || sugg; rules.push({ t: mSel.value === 'ДРР' ? 10 : 5, v: Math.round(base * 1.5 / 100) * 100 }); drawRules(); return; }
      const d = e.target.closest('[data-del]'); if (d) { readRules(); rules.splice(+d.dataset.del, 1); drawRules(); return; }
      if (e.target.closest('[data-go]')) {
        const on = dr.querySelector('[data-sw="on"]').classList.contains('on');
        if (!on) { close(); if (!L0.on) return; plSet(art, { ...L0, on: false }); ensureProductLimit(); applyQuick({ done: 'Лимит на товар выключен: дневной лимит снова задаётся у каждой кампании', onUndo: () => { plSet(art, { ...L0 }); ensureProductLimit(); }, rows: [] }); return; }
        readRules();
        const nL = { on: true, v: num(dr.querySelector('[data-v]').value) || sugg, carry: dr.querySelector('[data-carry]').checked, metric: mSel.value, rules, cr: rules.length > 0 };
        close();
        if (JSON.stringify(L0) === JSON.stringify(nL)) { toast('Изменений нет'); return; }
        const rows = [{ name: artName[art], change: 'Дневной лимит товара', before: L0.on ? fmt(L0.v) + ' ₽ в день' : 'не задан', after: fmt(nL.v) + ' ₽ в день' }];
        applyQuick({ done: `Лимит товара: ${fmt(nL.v)} ₽ в день на все кампании${rules.length ? ` · правил увеличения: ${rules.length}` : ''}`, onUndo: () => { plSet(art, { ...L0 }); ensureProductLimit(); }, rows,
          onApply: () => { plSet(art, nL); setTimeout(ensureProductLimit, 50); } });
      }
    });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-plt]');
    if (t) { e.preventDefault(); e.stopPropagation(); const art = t.dataset.plt, L = plAll()[art] || {}; if (!L.on) plEdit(art, true); else { plSet(art, { ...L, on: false }); toast('Лимит на товар выключен: дневной лимит снова задаётся у каждой кампании'); ensureProductLimit(); } return; }
    const ed = e.target.closest('[data-ple]');
    if (ed) { e.preventDefault(); e.stopPropagation(); plEdit(ed.dataset.ple); return; }
    const lc = e.target.closest('.rs-llock, .rs-tllock');
    if (lc && !e.target.closest('.rs-pop')) {
      const row = lc.closest('.tr'), cp = lc.closest('.cp');
      const id = ((row || cp || document.body).innerText.match(/ID\s*(\d+)/) || [])[1], art = campToArt[id];
      if (!art || !(plAll()[art] || {}).on) return;
      e.preventDefault(); e.stopPropagation();
      const r = lc.getBoundingClientRect(), L = plAll()[art];
      const p = popover(r.left, r.bottom + 8, `<b>Дневной лимит задаётся на товаре</b><div style="font-size:14px;line-height:20px">У товара «${esc(artName[art])}» лимит ${fmt(L.v)} ₽ в день на все кампании вместе. Отдельно лимит кампании изменить нельзя.</div><div style="display:flex;flex-direction:column;gap:6px"><button class="rs-btn p" data-ok>Изменить лимит товара</button><button class="rs-btn" data-off>Выключить лимит на товар</button></div>`, () => { if ($(`[data-ple="${art}"]`)) plEdit(art); else toast('Откройте список, чтобы изменить лимит товара'); });
      p.querySelector('[data-off]').addEventListener('click', () => { plSet(art, { ...L, on: false }); p.remove(); toast('Лимит на товар выключен: дневной лимит снова задаётся у каждой кампании'); ensureProductLimit(); });
    }
  }, true);



  // ячейки товара с суммой: фиксированная ширина и правый край, как у ячейки кампании в той же колонке
  function fixProdCells() {
    const root = $('.wbm section.list'); if (!root || root.closest('.sp-left')) return;
    const hs = headers(root), rows = $$('.tblwrap .tr:not(.th)', root);
    [hs.findIndex(h => h.startsWith('Остаток бюджета')), hs.findIndex(h => h.startsWith('Дневной лимит'))].forEach(ci => {
      if (ci < 0) return;
      // эталон — ячейка кампании этой колонки: кнопка занимает всю её внутреннюю ширину, как в прототипе
      const nr = rows.find(r => r.classList.contains('nested') && r.children[ci] && r.children[ci].offsetParent); if (!nr) return;
      const nc = nr.children[ci], ncs = getComputedStyle(nc);
      const ref = { w: Math.round(nc.clientWidth - parseFloat(ncs.paddingLeft) - parseFloat(ncs.paddingRight)), inset: Math.round(parseFloat(ncs.paddingRight)), pad: '8px' };
      rows.forEach(r => {
        if (!r.classList.contains('prow')) return;
        const c = r.children[ci]; if (!c) return;
        const box = c.querySelector('.rs-pbc, .rs-plc'), bc = box && box.querySelector(':scope > .bcell'); if (!bc || !bc.offsetParent) return;
        const st = { width: ref.w + 'px', margin: '-8px 0 0 0', padding: ref.pad, boxSizing: 'border-box', flex: 'none' };
        for (const k in st) if (bc.style[k] !== st[k]) bc.style[k] = st[k];
        const want = c.getBoundingClientRect().right - ref.inset, cur = parseFloat(box.style.marginRight) || 0, d = Math.round(bc.getBoundingClientRect().right - want);
        if (Math.abs(d) >= 1) box.style.marginRight = (cur + d) + 'px';
      });
    });
  }
  // суммы бюджета и лимита товара — одинаковой высоты
  function equalProdCells() {
    $$('.wbm .tr.prow').forEach(r => {
      const bs = $$('[data-pbe], [data-ple]', r).filter(b => b.offsetParent);
      const nat = b => { const cs = getComputedStyle(b), kids = [...b.children].filter(k => k.offsetParent); return Math.ceil(kids.reduce((s0, k) => s0 + k.getBoundingClientRect().height, 0) + Math.max(0, kids.length - 1) * (parseFloat(cs.rowGap) || 0) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)); };
      const h = bs.length > 1 ? Math.max(...bs.map(nat)) : 0;
      bs.forEach(b => { const want = h ? h + 'px' : ''; if (b.style.minHeight !== want) b.style.minHeight = want; if (b.style.justifyContent !== 'flex-start') b.style.justifyContent = 'flex-start'; });
    });
  }
  // тогглы «Бюджет на товар» и «Лимит на товар» — всегда в 8px от нижнего края строки товара
  function alignToggles() {
    $$('.wbm .tr.prow').forEach(r => {
      const rb = r.getBoundingClientRect().bottom - 8;
      $$('[data-pbt], [data-plt]', r).forEach(t => {
        if (t.style.marginTop) t.style.marginTop = '';
        if (!t.offsetParent) return;
        const cur = parseFloat((t.style.transform.match(/translateY\((-?[\d.]+)px\)/) || [])[1]) || 0;
        const d = Math.round(rb - (t.getBoundingClientRect().bottom - cur));
        const want = d > 0 ? `translateY(${d}px)` : '';
        if (t.style.transform !== want) t.style.transform = want;
      });
    });
  }
  window.addEventListener("resize", () => requestAnimationFrame(alignToggles));
  /* ---------- «Бюджет» и «Дневной лимит» в панели: выбор уровня, если отмечены товары целиком ---------- */
  const nCamps = g => g.kids.length || +((g.p.innerText.match(/(\d+)\s*кампани/) || [])[1] || 0);
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  function selectedProducts() {
    const root = $('.wbm section.list'); if (!root) return [];
    return listGroups(root).filter(g => { const c = g.p.querySelector('.cb'); return c && c.checked && !c.indeterminate; }).map(g => ({ g, art: (g.p.innerText.match(/Арт\.\s*(\d+)/) || [])[1], name: ((g.p.querySelector('.pname') || {}).textContent || '').trim() })).filter(x => x.art);
  }
  let mbPass = false;
  document.addEventListener('click', e => {
    if (mbPass || e.target.closest('.rs-mbm')) return;
    const b = e.target.closest('.wbm .mb > .mb-b'); if (!b) return;
    const kind = /Дневной лимит/.test(b.textContent) ? 'limit' : /^\s*Бюджет\s*$/.test(b.textContent) ? 'budget' : null; if (!kind) return;
    const ps = selectedProducts(); if (!ps.length) return;
    e.preventDefault(); e.stopPropagation();
    $$('.rs-mbm').forEach(x => x.remove());
    const nc = num(((b.closest('.mb').querySelector('.mb-cnt') || {}).textContent || '').match(/\d+/)?.[0] || '0');
    const L = kind === 'budget' ? ['Бюджет на товар', 'Бюджет кампаний'] : ['Лимит на товар', 'Дневной лимит кампаний'];
    const m = el(`<div class="mb-menu rs-mbm" role="menu" data-rs="mbm"><button role="menuitem" data-lv="prod"><span style="display:flex;flex-direction:column;gap:2px"><span>${L[0]}</span><span style="font-size:13px;font-weight:400;color:#6E6E7A">${ps.length} ${plural(ps.length, 'товар', 'товара', 'товаров')} · общий на все кампании товара</span></span></button><button role="menuitem" data-lv="camp"><span style="display:flex;flex-direction:column;gap:2px"><span>${L[1]}</span><span style="font-size:13px;font-weight:400;color:#6E6E7A">${nc} ${plural(nc, 'кампания', 'кампании', 'кампаний')} · у каждой свой</span></span></button></div>`);
    const mbx = b.closest('.mb'); mbx.appendChild(m); m.style.left = (b.getBoundingClientRect().left - mbx.getBoundingClientRect().left) + 'px';
    const off = ev => { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', off, true); } };
    setTimeout(() => document.addEventListener('mousedown', off, true), 0);
    m.addEventListener('click', ev => {
      ev.stopPropagation(); const it = ev.target.closest('[data-lv]'); if (!it) return;
      m.remove(); document.removeEventListener('mousedown', off, true);
      if (it.dataset.lv === 'camp') { mbPass = true; try { b.click(); } finally { mbPass = false; } }
      else productLevel(kind, b, ps);
    });
  }, true);
  function productLevel(kind, btn, ps) {
    // один товар — его собственная шторка; несколько — общая шторка на выбранные товары
    if (kind === 'budget') { pbEditMany(ps); return; }
    if (ps.length === 1) { plEdit(ps[0].art, !(plAll()[ps[0].art] || {}).on); return; }
    const root = $('.wbm section.list'), hs = headers(root), bi = hs.findIndex(h => h.startsWith('Остаток бюджета')), li = hs.findIndex(h => h.startsWith('Дневной лимит'));
    const sumBudget = x => { const c = x.g.p.children[bi], o = c && c.querySelector('.cwrap > span.rs-hide'); return Math.max(0, (o ? num(o.textContent) : 0) - (DEMO_BUDGET_CUT[x.art] || 0)); };
    const sumLimit = x => x.g.kids.filter(isActive).reduce((s0, k) => { const w = k.children[li] && k.children[li].querySelector('.cwrap'); const v = w ? num(w.textContent) : NaN; return s0 + (isNaN(v) ? 0 : v); }, 0) || 3000;
    const isB = kind === 'budget', all = isB ? pbAll : plAll, set = isB ? pbSet : plSet, key = isB ? 'pb' : 'pl';
    const n = ps.length, nw = `${n} ${plural(n, 'товар', 'товара', 'товаров')}`;
    const wbm = $('.wbm'); if (!wbm) return;
    const anyOn = ps.some(x => (all()[x.art] || {}).on);
    $$('.rs-dr, .rs-drov').forEach(x => x.remove());
    const ov = el('<div class="dr-ov rs-drov"></div>');
    const sw = (k, on, l) => `<button class="sw ${on ? 'on' : ''}" aria-pressed="${on}" aria-label="${l}" data-sw="${k}"></button>`;
    const title = isB ? 'Бюджет на товар' : 'Дневной лимит товара';
    const dr = el(`<aside class="dr rs-dr" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1">
      <div class="dr-h"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="dr-t">${title}</span><span class="muted" style="font-size:13px">Выбрано ${nw}</span></div><button class="fbtn ibtn" data-x aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
      <div class="dr-b">
        <div class="ls"><div class="dr-row" style="align-items:center"><h3 class="dr-h3" style="margin:0">${isB ? 'Бюджет на товар' : 'Ограничивать расход в&nbsp;день'}</h3>${sw('on', true, title)}</div>
          <span class="muted" style="font-size:13px" data-hint>${isB ? 'Бюджет товара делится между его активными кампаниями автоматически. Бюджет кампаний отдельно менять нельзя.' : 'Все кампании товара вместе не потратят за день больше этой суммы. Лимиты кампаний на это время не действуют.'}</span>
          ${isB ? '' : `<div data-body style="display:contents"><label class="dr-in" style="margin-top:8px"><input type="text" inputmode="numeric" placeholder="Как сейчас — сумма лимитов кампаний" data-v aria-label="Лимит в день на каждый товар"><span class="muted">₽ на товар</span></label>
          <label class="lchk"><input class="cb" type="checkbox" data-carry><span>Переносить неистраченные деньги</span></label></div>`}</div>
        <div class="ls" style="border-top:1px solid rgb(236,236,240);padding-top:20px"><h3 class="dr-h3" style="margin:0">Товары</h3>
          <div data-list></div></div>
      </div>
      <div class="dr-f"><button class="fbtn" data-x>Отмена</button><button class="primary" data-go style="background-color:#9C45FD;opacity:1">Сохранить</button></div></aside>`);
    wbm.appendChild(ov); wbm.appendChild(dr); dr.focus();
    const val = x => { if (isB) return sumBudget(x); const v = num((dr.querySelector('[data-v]') || {}).value); return !isNaN(v) && v > 0 ? v : ((all()[x.art] || {}).v || sumLimit(x)); };
    const draw = () => { const on = dr.querySelector('[data-sw=on]').classList.contains('on'); dr.querySelector('[data-list]').innerHTML = ps.map(x => { const c = all()[x.art] || {}; const now = c.on ? (isB ? `${fmt(c.total || sumBudget(x))} ₽ на товар` : `${fmt(c.v)} ₽ в день на товар`) : (isB ? `${fmt(sumBudget(x))} ₽ · сумма кампаний` : 'у каждой кампании свой'); const next = on ? (isB ? `${fmt(c.total || val(x))} ₽ на товар` : `${fmt(val(x))} ₽ в день на товар`) : (isB ? 'у каждой кампании свой' : 'у каждой кампании свой'); return `<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #F0F0F3;font-size:14px"><span style="min-width:0">${esc(x.name)}<div class="muted" style="font-size:12px">${nCamps(x.g)} ${plural(nCamps(x.g), 'кампания', 'кампании', 'кампаний')} · сейчас: ${now}</div></span><b style="font-weight:500;white-space:nowrap">${next}</b></div>`; }).join(''); };
    draw();
    const close = () => { ov.remove(); dr.remove(); document.removeEventListener('keydown', onK, true); };
    const onK = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onK, true); ov.addEventListener('click', close);
    dr.addEventListener('input', draw);
    dr.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) { close(); return; }
      const b = e.target.closest('[data-sw]'); if (b) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const bd = dr.querySelector('[data-body]'); if (bd) bd.style.display = on ? 'contents' : 'none'; draw(); return; }
      if (e.target.closest('[data-go]')) {
        const on = dr.querySelector('[data-sw=on]').classList.contains('on'), carry = !!(dr.querySelector('[data-carry]') || {}).checked;
        const prev = {}; ps.forEach(x => { prev[x.art] = all()[x.art]; });
        ps.forEach(x => { const c = all()[x.art] || {}; set(x.art, !on ? { ...c, on: false } : isB ? { ...c, on: true, total: c.total || sumBudget(x) } : { ...c, on: true, v: val(x), carry }); });
        close(); isB ? ensureProductBudget() : ensureProductLimit();
        const what = isB ? 'Бюджет на товар' : 'Лимит на товар';
        applyQuick({ done: `${what} ${on ? 'включён' : 'выключен'}: ${nw}`, rows: ps.map(x => ({ name: x.name, change: what, before: prev[x.art] && prev[x.art].on ? 'включён' : 'выключен', after: on ? 'включён' : 'выключен' })), onUndo: () => { const a = all(); ps.forEach(x => { if (prev[x.art]) a[x.art] = prev[x.art]; else delete a[x.art]; }); store.set(key, a); isB ? ensureProductBudget() : ensureProductLimit(); } });
      }
    });
    void anyOn;
  }

  // массовое пополнение кампаний: без «остатка» и «станет», сумма добавляется к каждой выбранной кампании
  function ensureMassDrawer() {
    $$('.wbm .dr:not(.rs-dr)').forEach(dr => {
      const h = dr.querySelector('.dr-h'); if (!h) return;
      const mass = /Выбрано\s+\d+\s+кампани/.test(h.textContent) && /Бюджет/.test((dr.querySelector('.dr-t') || {}).textContent || '');
      if (dr.classList.contains('rs-massdr') !== mass) dr.classList.toggle('rs-massdr', mass);
      if (!mass) return;
      const h3 = [...dr.querySelectorAll('.dr-b h3.dr-h3')].find(x => /^\s*Пополнить\s*$/.test(x.textContent));
      if (h3 && !h3.classList.contains('rs-hid')) { h3.classList.add('rs-hid'); h3.insertAdjacentElement('afterend', el('<div data-rs="mh" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px"><h3 class="dr-h3" style="margin:0">Пополнить каждую кампанию</h3><span class="muted" style="font-size:13px">Сумма добавится к бюджету каждой выбранной кампании</span></div>')); }
    });
  }

  /* ---------- переключатель «AI помощь» рядом со «Стилями» (бывш. «Вариант») ---------- */
  function ensureAiToggle() {
    // «AI-сводка» в «Настройке таблицы» живёт под «AI помощью»
    $$('.sw[aria-label="AI-сводка"]').forEach(sw => { const row = sw.parentElement; if (row && !row.classList.contains('rs-airow')) row.classList.add('rs-airow'); });
    document.body.classList.toggle('rs-noai', !store.get('ai', false));
    const rg = document.querySelector('[role=radiogroup][aria-label="Вариант"], [role=radiogroup][data-rs-styles]'); if (!rg) return;
    if (!rg.dataset.rsStyles) { rg.dataset.rsStyles = '1'; rg.setAttribute('aria-label', 'Стили'); }
    const lab = rg.querySelector(':scope > span'); if (lab && lab.textContent !== 'Стили') lab.textContent = 'Стили';
    let t = document.querySelector('[data-rs=ai]');
    if (!t) {
      t = el(`<button class="rs-ai" data-rs="ai" role="switch"><span>AI помощь</span><i></i></button>`);
      document.body.appendChild(t);
      t.addEventListener('click', () => { const on = !store.get('ai', false); store.set('ai', on); paint(); tick(); toast(on ? 'AI помощь включена: «Отклонения по вашим порогам» на Обзоре и «AI-сводка» в таблице' : 'AI помощь выключена'); });
    }
    const paint = () => { const on = store.get('ai', false); t.classList.toggle('on', on); t.setAttribute('aria-checked', on); document.body.classList.toggle('rs-noai', !on); };
    paint();
    const r = rg.getBoundingClientRect(), left = Math.round(r.right + 8) + 'px';
    if (t.style.left !== left) t.style.left = left;
  }

  /* ---------- сетка главной: 8 колонок, отступ 8 px, тоггл как у «AI помощь» ---------- */
  function ensureGridToggle() {
    const ai = document.querySelector('[data-rs=ai]');
    const home = /^#?\/?$/.test(location.hash);
    let t = document.querySelector('[data-rs=grid]');
    let g = document.querySelector('[data-rs=gridov]');
    if (!t) {
      t = el(`<button class="rs-ai" data-rs="grid" role="switch" aria-label="Сетка: 8 колонок, отступ 8 px"><span>Сетка</span><i></i></button>`);
      document.body.appendChild(t);
      t.addEventListener('click', () => { const on = !store.get('grid', false); store.set('grid', on); ensureGridToggle(); toast(on ? 'Сетка включена: 8 колонок, отступ 8 px' : 'Сетка выключена'); });
    }
    if (!g) {
      g = el(`<div class="rs-gridov" data-rs="gridov" aria-hidden="true">${'<i></i>'.repeat(8)}</div>`);
      document.body.appendChild(g);
    }
    let ob = document.querySelector('[data-rs=onb]');
    if (!ob) {
      ob = el(`<button class="rs-ai" data-rs="onb" role="switch" aria-label="Онбординг на главной"><span>Онбординг</span><i></i></button>`);
      document.body.appendChild(ob);
      ob.addEventListener('click', () => { const on = !store.get('onb', true); store.set('onb', on); window.dispatchEvent(new CustomEvent('wb:onb', { detail: on })); ensureGridToggle(); toast(on ? 'Онбординг включён' : 'Онбординг выключен'); });
    }
    { const on = store.get('onb', true); ob.classList.toggle('on', on); ob.setAttribute('aria-checked', on);
      const show2 = home && !!ai; if (ob.style.display !== (show2 ? '' : 'none')) ob.style.display = show2 ? '' : 'none';
      if (show2) { const left = Math.round(t.getBoundingClientRect().right + 8) + 'px'; if (ob.style.left !== left) ob.style.left = left; } }
    document.documentElement.classList.toggle('rs-home', home);
    const want = store.get('grid', false);
    t.classList.toggle('on', want); t.setAttribute('aria-checked', want);
    const show = home && !!ai;
    if (t.style.display !== (show ? '' : 'none')) t.style.display = show ? '' : 'none';
    if (show) { const left = Math.round(ai.getBoundingClientRect().right + 8) + 'px'; if (t.style.left !== left) t.style.left = left; }
    const m = document.querySelector('main');
    const vis = show && want && !!m;
    g.classList.toggle('on', vis);
    if (vis) { const r = m.getBoundingClientRect(), l = r.left + 'px', w = r.width + 'px'; if (g.style.left !== l) g.style.left = l; if (g.style.width !== w) g.style.width = w; }
  }
  addEventListener('resize', () => { try { ensureGridToggle(); } catch (e) {} });

  /* ---------- период на Обзоре: Д / Н / 2Н / М / Своя и подпись дат ---------- */
  const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const PEND = new Date(2026, 6, 2); // конец периода в данных прототипа — 2 июл
  const dLab = d => `${d.getDate()} ${MON[d.getMonth()]}`;
  const rangeLab = (a, b) => +a === +b ? dLab(b) : `${dLab(a)} — ${dLab(b)}`;
  const PRESET = { 'Д': 0, 'Н': 6, '2Н': 13, 'М': 30 };
  function ensurePeriod() {
    const seg = [...document.querySelectorAll('main button')].find(b => b.textContent.trim() === '2Н');
    const box = seg && seg.parentElement; if (!box) return;
    const dateBtn = [...box.parentElement.querySelectorAll('button:not(.rs-pc)')].find(b => b.dataset.rsDate || /\d+\s+\S+\s+—\s+\d+/.test(b.textContent));
    if (dateBtn && !dateBtn.dataset.rsDate) dateBtn.dataset.rsDate = '1';
    // кнопка-календарь с датами убрана по решению дизайна; период выбирается переключателем, «Своя» — свои даты
    if (dateBtn && dateBtn.style.display !== 'none') dateBtn.style.display = 'none';
    const st = store.get('period', null);
    let cb = box.querySelector('.rs-pc');
    if (!cb) {
      cb = el(`<button type="button" class="rs-pc font-als flex items-center justify-center min-h-[30px] min-w-[30px] px-2 py-1 rounded-[7px] text-[14.2px] font-[554] text-black" data-rs="pc">Своя</button>`);
      box.appendChild(cb);
      cb.addEventListener('click', e => { e.stopPropagation(); openRange(cb); });
      box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b === cb || !(b.textContent.trim() in PRESET)) return; const n = PRESET[b.textContent.trim()]; store.set('period', { k: b.textContent.trim(), a: +new Date(PEND - n * 864e5), b: +PEND }); setTimeout(ensurePeriod, 0); });
      if (dateBtn) dateBtn.addEventListener('click', e => { e.stopPropagation(); openRange(dateBtn); });
    }
    const custom = st && st.k === 'Своя';
    if (box.classList.contains('rs-pcust') !== !!custom) box.classList.toggle('rs-pcust', !!custom);
    { const t = custom ? rangeLab(new Date(st.a), new Date(st.b)) : 'Своя'; if (cb.textContent !== t) cb.textContent = t; }
    if (dateBtn && st) { const sp = dateBtn.querySelector('span'); const t = rangeLab(new Date(st.a), new Date(st.b)); if (sp && sp.textContent !== t) sp.textContent = t; }
  }
  function openRange(anchor) {
    $$('.rs-pop').forEach(x => x.remove());
    const st = store.get('period', null) || { a: +new Date(PEND - 13 * 864e5), b: +PEND };
    const iso = d => new Date(d - new Date(d).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const r = (anchor || document.body).getBoundingClientRect();
    const p = popover(Math.max(12, r.right - 340), r.bottom + 8, `<b>Свой период</b><div class="rs-row" style="gap:8px"><label class="rs-k" style="display:flex;flex-direction:column;gap:4px">С<input type="date" data-a value="${iso(st.a)}" style="width:150px"></label><label class="rs-k" style="display:flex;flex-direction:column;gap:4px">По<input type="date" data-b value="${iso(st.b)}" style="width:150px"></label></div><div class="rs-row" style="justify-content:flex-end"><button class="rs-btn p" data-ok>Применить</button></div>`, pp => {
      const a = new Date(pp.querySelector('[data-a]').value), b = new Date(pp.querySelector('[data-b]').value);
      if (isNaN(a) || isNaN(b) || a > b) { toast('Проверьте даты: начало не позже конца'); return; }
      store.set('period', { k: 'Своя', a: +a, b: +b }); ensurePeriod();
    });
    p.style.width = '340px';
  }

  /* ---------- Медиа: «Детализация» вместо дерева «Состав кампании» ---------- */
  // Управляет родным состоянием прототипа: режимом графика (seg «Разбивка графика») и галочками дерева
  const DT_MODES = [['d', 'Вся кампания', 'По дням'], ['g', 'По группам', 'По группам'], ['o', 'По креативам', 'По объектам']];
  function ensureDetail() {
    const tree = document.querySelector('.wbm .sp-left .ms-tree');
    let pan = document.querySelector('.wbm [data-rs=detail]');
    if (!tree) { pan && pan.remove(); return; }
    if (!tree.classList.contains('rs-hidtree')) tree.classList.add('rs-hidtree');
    // раскрыть группы, чтобы были доступны галочки креативов
    $$('.ms-gbtn[aria-expanded="false"]', tree).forEach(b => b.click());
    const seg = document.querySelector('.wbm .seg[aria-label="Разбивка графика"]');
    if (seg && !seg.classList.contains('rs-hidseg')) seg.classList.add('rs-hidseg');
    // при открытии кампании по умолчанию — «Вся кампания»
    if (seg && !tree.dataset.rsInit) { tree.dataset.rsInit = '1'; const t = [...seg.querySelectorAll('.tab')].find(b => b.textContent.replace(/\s+/g, ' ').trim() === 'По дням'); if (t && !t.classList.contains('act')) t.click(); const ac = tree.querySelector('.ms-node.lvl0 .cb'); if (ac && !ac.checked) ac.click(); }
    const actTxt = seg ? ((seg.querySelector('.tab.act') || {}).textContent || '').replace(/\s+/g, ' ').trim() : null;
    const mode = actTxt ? (DT_MODES.find(m => m[2] === actTxt) || DT_MODES[1])[0] : store.get('dtMode', 'g');
    const groups = $$('.ms-grp', tree).map((g, i) => {
      const gcb = g.querySelector('.ms-node.lvl1 .cb');
      const leaves = $$('.ms-node.lvl2', g).map(l => ({ label: (l.querySelector('span') || {}).textContent || '', cb: l.querySelector('.cb') }));
      return { name: 'Группа ' + (i + 1), cb: gcb, leaves };
    });
    const allCb = tree.querySelector('.ms-node.lvl0 .cb');
    const NET = /FUN&SUN|Кинопоиск/;
    const flt = store.get('dtFlt', 'all');
    const items = mode === 'g' ? groups.map(g => ({ name: g.name, cb: g.cb, n: g.leaves.length, on: g.leaves.length && g.leaves.every(l => l.cb && l.cb.checked), part: g.leaves.some(l => l.cb && l.cb.checked) }))
      : mode === 'o' ? groups.flatMap(g => g.leaves).filter(l => flt === 'all' || (flt === 'net') === NET.test(l.label)).map(l => ({ name: l.label, cb: l.cb, n: NET.test(l.label) ? 'Сеть' : 'WB', on: !!(l.cb && l.cb.checked) })) : [];
    const key = JSON.stringify([mode, flt, items.map(i => [i.name, i.on, i.part])]);
    if (!pan) {
      pan = el('<div class="rs-dt" data-rs="detail" role="group" aria-label="Детализация"></div>');
      pan.addEventListener('click', e => {
        e.stopPropagation();
        const r = e.target.closest('[data-dm]'); if (r) { const m = DT_MODES.find(x => x[0] === r.dataset.dm); store.set('dtMode', m[0]); const sg = document.querySelector('.wbm .seg[aria-label="Разбивка графика"]'); const t = sg && [...sg.querySelectorAll('.tab')].find(b => b.textContent.replace(/\s+/g, ' ').trim() === m[2]); t && t.click(); const ac = document.querySelector('.wbm .sp-left .ms-tree .ms-node.lvl0 .cb'); if (ac && (m[0] === 'd') !== ac.checked) ac.click(); if (m[0] === 'g') $$('.wbm .sp-left .ms-tree .ms-node.lvl1 .cb').forEach(c => { if (c.indeterminate) c.click(); }); setTimeout(ensureDetail, 0); return; }
        const it = e.target.closest('[data-di]'); if (it) { const x = pan._items[+it.dataset.di]; if (x && x.cb) x.cb.click(); setTimeout(ensureDetail, 0); return; }
        if (e.target.closest('[data-dall]')) { pan._items.forEach(x => { if (x.cb && !x.on) x.cb.click(); }); setTimeout(ensureDetail, 0); return; }
        if (e.target.closest('[data-dnone]')) { pan._items.forEach(x => { if (x.cb && (x.on || x.part)) { x.cb.click(); if (x.cb.checked || x.cb.indeterminate) x.cb.click(); } }); setTimeout(ensureDetail, 0); return; }
        const f = e.target.closest('[data-dflt]'); if (f) { const order = ['all', 'wb', 'net']; store.set('dtFlt', order[(order.indexOf(store.get('dtFlt', 'all')) + 1) % 3]); setTimeout(ensureDetail, 0); }
      });
      pan.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.matches('[data-di]')) { e.preventDefault(); e.target.click(); } });
      tree.insertAdjacentElement('afterend', pan);
    } else if (pan.previousElementSibling !== tree) tree.insertAdjacentElement('afterend', pan);
    pan._items = items; pan._mode = mode;
    if (pan.dataset.k === key) return;
    pan.dataset.k = key;
    // в режимах групп и креативов линия «Вся кампания» не нужна
    if (allCb && mode !== 'd' && allCb.checked) setTimeout(() => allCb.click(), 0);
    const FL = { all: 'Все', wb: 'WB', net: 'Сети' };
    pan.innerHTML = `<b class="rs-dt-h">Детализация</b>
      <div class="rs-dt-r">${DT_MODES.map(m => `<button class="rs-dt-ro ${m[0] === mode ? 'on' : ''}" role="radio" aria-checked="${m[0] === mode}" data-dm="${m[0]}"><i></i>${m[1]}</button>`).join('')}</div>
      ${mode === 'd' ? '' : `<div class="rs-dt-sep"></div>
      <div class="rs-dt-tb"><button data-dall class="${items.every(i => i.on) ? 'dis' : ''}">Выбрать все</button><button data-dnone class="${items.some(i => i.on || i.part) ? 'p' : 'dis'}">Сбросить</button><span style="flex:1"></span>${mode === 'o' ? `<button data-dflt title="Источник показов: все, только WB или внешние сети">${FL[flt]}</button>` : '<span class="rs-dt-m">Креативов</span>'}</div>
      <div class="rs-dt-l">${items.map((x, i) => `<div class="rs-dt-i" data-di="${i}" role="checkbox" aria-checked="${x.on ? 'true' : x.part ? 'mixed' : 'false'}" tabindex="0"><input type="checkbox" ${x.on ? 'checked' : ''} tabindex="-1" aria-hidden="true" style="pointer-events:none"><span>${esc(x.name)}</span><span class="rs-dt-m">${x.n}</span></div>`).join('') || '<span class="rs-dt-m">Нет креативов с таким источником</span>'}</div>`}`;
    $$('.rs-dt-i input', pan).forEach((inp, i) => { inp.indeterminate = !!(items[i].part && !items[i].on); });
  }

  // показатели «Основных метрик» — по выбранным группам или креативам (та же модель долей, что у графика прототипа)
  const auH = t => { let n = 7; for (const ch of t) n = (n * 31 + ch.charCodeAt(0)) % 9973; return n; };
  const ruN = v => Math.round(v).toLocaleString('ru-RU');
  function detailMetrics() {
    const tree = document.querySelector('.wbm .sp-left .ms-tree'), pan = document.querySelector('.wbm [data-rs=detail]');
    const tiles = $$('.wbm .ms-metrics .ms-m'); if (!tree || !pan || !tiles.length) return;
    const cur = tree.closest('.tbl') && tree.previousElementSibling;
    const idm = ((cur && cur.innerText) || '').match(/ID\s*(\d+)/); if (!idm) return;
    const idLine = 'ID ' + idm[1];
    const leaves = $$('.ms-grp', tree).flatMap((g, gi) => $$('.ms-node.lvl2', g).map(l => ({ g: gi, label: ((l.querySelector('span') || {}).textContent || '').trim(), on: !!(l.querySelector('.cb') || {}).checked })));
    if (!leaves.length) return;
    leaves.forEach(l => { l.w = (l.g === 0 ? 3 : 1.2) * (0.7 + auH(idLine + l.label) % 60 / 100); });
    const W = leaves.reduce((a, l) => a + l.w, 0); leaves.forEach(l => { l.w /= W; l.d = l.w * (0.9 + auH(l.label + 'c') % 20 / 100); });
    const D = leaves.reduce((a, l) => a + l.d, 0) || 1; leaves.forEach(l => { l.m = l.d / D; });
    const mode = pan._mode, sel = mode === 'd' ? leaves : leaves.filter(l => l.on);
    const ws = sel.reduce((a, l) => a + l.w, 0), ms = sel.reduce((a, l) => a + l.m, 0);
    const key = { 'Затраты': 'spend', 'Показы': 'shows', 'Охват': 'reach', 'Клики': 'clicks' };
    const base = {};
    tiles.forEach(t => { const lab = (t.querySelector('.muted') || {}).textContent || '', v = t.querySelector('.ms-mv'); if (!v) return; const k = key[lab.trim()] || (/CTR/.test(lab) ? 'ctr' : null); if (!k) return; if (v.textContent !== v.dataset.rsOut) v.dataset.rsBase = String(num(v.textContent.replace(',', '.').replace('%', ''))); base[k] = { el: v, b: +v.dataset.rsBase }; });
    const full = mode === 'd' || (ws > 0.999);
    const out = { spend: base.spend && base.spend.b * ws, shows: base.shows && base.shows.b * ws, reach: base.reach && base.reach.b * ws, clicks: base.clicks && base.clicks.b * ms };
    Object.entries(base).forEach(([k, o]) => {
      let t;
      if (full) t = k === 'spend' ? ruN(o.b) + ' ₽' : k === 'ctr' ? o.b.toFixed(2).replace('.', ',') + ' %' : ruN(o.b);
      else if (k === 'ctr') { const c = out.shows ? out.clicks / out.shows * 100 : 0; t = c.toFixed(2).replace('.', ',') + ' %'; }
      else t = ruN(out[k] || 0) + (k === 'spend' ? ' ₽' : '');
      if (o.el.textContent !== t) { o.el.textContent = t; }
      o.el.dataset.rsOut = t;
    });
    const tag = document.querySelector('.wbm .ms-head [data-rs=dtag]');
    const what = full ? '' : !sel.length ? 'ничего не выбрано' : mode === 'g' ? [...new Set(sel.map(l => 'Группа ' + (l.g + 1)))].join(', ') : sel.length === 1 ? sel[0].label : `${sel.length} креатива`;
    const h = document.querySelector('.wbm .ms-head');
    if (h) { let tg = tag; if (what && !tg) { tg = el('<span class="rs-dtag" data-rs="dtag"></span>'); (h.querySelector('.ms-h2') || h.firstElementChild).insertAdjacentElement('afterend', tg); } if (tg) { if (!what) tg.remove(); else if (tg.textContent !== what) tg.textContent = what; } }
  }
  setInterval(() => { try { if (document.querySelector('.wbm [data-rs=detail]')) detailMetrics(); } catch (e) {} }, 400);


  /* ---------- «Настроить доску»: порядок, ширина (4–8 колонок) и отключение виджетов главной ---------- */
  const BW = [
    { id: 'kpi', name: 'Ключевые метрики', sel: 'main > .lg\\:flex-row.gap-2 > .flex-1', def: 8 },
    { id: 'bonus', name: 'Бонус от продвижения', sel: 'main > .lg\\:flex-row.gap-2 > section', def: 2, fixed: true },
    { id: 'attention', name: 'Требует внимания', sel: 'main > .flex.flex-col.gap-4 > div:has(#attention-title)', def: 8 },
    { id: 'strategy', name: 'Стратегии роста', sel: 'main > .flex.flex-col.gap-4 > div:has(#strategy-title)', def: 8 },
    { id: 'channels', name: 'Вклад каналов', sel: 'main > .flex.flex-col.gap-4 > div:has(#channels-title)', def: 8 }
  ];
  const bwById = id => BW.find(w => w.id === id);
  const bwPresent = id => !!document.querySelector(bwById(id).sel);
  const boardState = () => {
    const s = store.get('board', null) || {}, ids = BW.map(w => w.id);
    const order = (s.order || []).filter(id => ids.includes(id));
    ids.forEach(id => { if (!order.includes(id)) order.push(id); });
    return { order, off: s.off || {}, span: s.span || {} };
  };
  const boardIsDefault = s => s.order.every((id, i) => id === BW[i].id) && !Object.values(s.off).some(Boolean);
  function boardLayout(s) {
    const list = s.order.filter(id => !s.off[id] && bwPresent(id)), spans = {};
    list.forEach(id => { const w = bwById(id); spans[id] = w.fixed ? 2 : w.def; });
    const i = list.indexOf('bonus'); let neigh = null, nextN = false;
    if (i >= 0) { if (i + 1 < list.length) { neigh = list[i + 1]; nextN = true; } else if (i > 0) neigh = list[i - 1]; }
    if (neigh) spans[neigh] = 6;
    return { list, spans, neigh, nextN };
  }
  function boardApply() {
    let st = document.querySelector('style[data-rs=board-css]');
    if (!st) { st = document.createElement('style'); st.setAttribute('data-rs', 'board-css'); document.head.appendChild(st); }
    const s = boardState(), L = boardLayout(s), P = id => 'html.rs-home ' + bwById(id).sel;
    let off = '', on = '';
    BW.forEach(w => { if (s.off[w.id]) off += `${P(w.id)}{display:none!important}`; });
    L.list.forEach((id, k) => { on += `${P(id)}{order:${k};grid-column:${id === 'bonus' && L.nextN ? '1 / span 2' : 'span ' + L.spans[id]}}`; });
    // «Обзор» рядом с «Бонус от продвижения» занимает всю высоту ряда (её задаёт минимальная высота виджета скидки)
    if (L.neigh === 'kpi') {
      const K = P('kpi'), KS = K + ' > section[aria-label="Ключевые метрики"]';
      on += `${K}{display:flex;flex-direction:column}${KS}{flex:1 1 auto;display:flex;flex-direction:column}${KS}::before{flex:0 0 auto!important;width:auto!important}${KS} > div.grid{flex:1 1 auto;grid-auto-rows:minmax(0,1fr)}`;
    }
    const txt = off + '@media (min-width:1024px){' + on + '}';
    if (st.textContent !== txt) st.textContent = txt;
  }
  const BOARD_CSS = `
  html.rs-home main > :first-child{order:-1}
  .rs-board-btn{order:999;margin-bottom:64px;grid-column:1 / -1;justify-self:start;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border:0;border-radius:10px;background:#F0F0F2;color:#1B1B1F;font:600 14px/20px Inter,system-ui,sans-serif;cursor:pointer;transition:background-color .15s ease}
  .rs-board-btn:hover,.rs-board-btn[aria-expanded=true]{background:#E6E6EA}
  .rs-board-btn:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  .rs-bp{position:fixed;z-index:1400;width:392px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:12px;border-radius:24px;background:#fff;box-shadow:0 12px 40px rgba(20,20,30,.18),0 0 0 1px rgba(20,20,30,.05);font-family:Inter,system-ui,sans-serif;color:#1B1B1F;display:flex;flex-direction:column;gap:8px}
  .rs-bp-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:10px;background:#F2F2F5;color:#1B1B1F;display:grid;place-items:center;cursor:pointer}
  .rs-bp-x:hover{background:#E8E8ED}
  .rs-bp-x:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  .rs-bp-h{margin:0;padding:8px 48px 0 8px;font-size:16px;line-height:24px;font-weight:600}
  .rs-bp-s{margin:0;padding:0 8px;font-size:13px;line-height:18px;color:#6E6E7A}
  .rs-bp-l{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px;max-height:min(60vh,420px);overflow-y:auto}
  .rs-bp-r{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 8px;border-radius:12px;background:#fff}
  .rs-bp-r:hover{background:#F6F6F8}
  .rs-bp-r.drag{opacity:.45;background:#F3EBFF}
  .rs-bp-r.off .rs-bp-n{color:#8E8E99}
  .rs-bp-cb{position:relative;flex:none;width:24px;height:24px}
  .rs-bp-cb input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
  .rs-bp-cb i{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#fff;box-shadow:inset 0 0 0 1.5px #C9C9D1;color:transparent;transition:background-color .15s ease,box-shadow .15s ease}
  .rs-bp-cb input:checked + i{background:#9C45FD;box-shadow:none;color:#fff}
  .rs-bp-cb input:focus-visible + i{outline:2px solid #9C45FD;outline-offset:2px}
  .rs-bp-n{flex:1 1 auto;min-width:0;font-size:15px;line-height:20px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .rs-bp-w{flex:none;height:32px;padding:0 24px 0 10px;border:0;border-radius:8px;background:#F2F2F5 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%235E5E69' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") right 8px center/12px no-repeat;font:500 13px/18px Inter,system-ui,sans-serif;color:#1B1B1F;appearance:none;-webkit-appearance:none;cursor:pointer}
  .rs-bp-w:disabled{cursor:default;color:#8E8E99;background-image:none;padding-right:10px}
  .rs-bp-w:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  .rs-bp-g{flex:none;display:grid;place-items:center;width:28px;height:32px;border:0;border-radius:8px;background:transparent;color:#B9B9C4;cursor:grab;touch-action:none}
  .rs-bp-g:hover{color:#6E6E7A;background:#F2F2F5}
  .rs-bp-g:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  .rs-bp-f{display:flex;align-items:center;gap:8px;padding-top:4px}
  .rs-bp-rs{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border:0;border-radius:12px;background:#F6F6F8;color:#1B1B1F;font:500 14px/20px Inter,system-ui,sans-serif;cursor:pointer}
  .rs-bp-rs:hover:not(:disabled){background:#EEEEF2}
  .rs-bp-rs:disabled{color:#A8A8B3;cursor:default}
  .rs-bp-rs:focus-visible{outline:2px solid #9C45FD;outline-offset:2px}
  html.rs-home main > .flex.flex-col.gap-4 > div{cursor:default!important}
  @container wbk (max-width:820px){section[aria-label="Ключевые метрики"] > div.grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
  @container wbk (max-width:520px){section[aria-label="Ключевые метрики"] > div.grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
  html.rs-home main > .lg\\:flex-row.gap-2 > .flex-1{container:wbk / inline-size}
  html.rs-home main > .flex.flex-col.gap-4 > div:has(#strategy-title){container:wbs / inline-size}
  @container wbs (max-width:900px){html.rs-home main .grid.lg\\:grid-cols-3.gap-1{grid-template-columns:repeat(2,minmax(0,1fr))}html.rs-home main .grid.lg\\:grid-cols-3.gap-1 > :nth-child(n){grid-column:span 1}html.rs-home main .grid.lg\\:grid-cols-3.gap-1 > :nth-child(3){grid-column:1 / -1}}
  @container wbs (max-width:560px){html.rs-home main .grid.lg\\:grid-cols-3.gap-1{grid-template-columns:minmax(0,1fr)}html.rs-home main .grid.lg\\:grid-cols-3.gap-1 > :nth-child(n){grid-column:1 / -1}}
  `;
  let bpOpen = false, bpClose = null;
  function boardPanel(btn) {
    const old = document.querySelector('[data-rs=board-pop]'); if (old) { old.remove(); }
    const pop = el(`<div class="rs-bp" data-rs="board-pop" role="dialog" aria-label="Настройка доски"></div>`);
    const GRIP = '<svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="4" r="1.6"/><circle cx="10.5" cy="4" r="1.6"/><circle cx="3.5" cy="10" r="1.6"/><circle cx="10.5" cy="10" r="1.6"/><circle cx="3.5" cy="16" r="1.6"/><circle cx="10.5" cy="16" r="1.6"/></svg>';
    const TICK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>';
    const ERASER = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20H9l-5-5a2 2 0 010-2.8l9-9a2 2 0 012.8 0l5 5a2 2 0 010 2.8L13 20"/><path d="M8 11l7 7"/></svg>';
    const save = s => { store.set('board', s); boardApply(); };
    const render = () => {
      const s = boardState(), L = boardLayout(s);
      const ids = s.order.filter(bwPresent);
      pop.innerHTML = `<button type="button" class="rs-bp-x" aria-label="Закрыть"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3 class="rs-bp-h">Настроить доску</h3><p class="rs-bp-s">Меняйте порядок перетаскиванием, отключайте виджеты. Ширина подбирается автоматически.</p><ul class="rs-bp-l" role="list"></ul><div class="rs-bp-f"><button type="button" class="rs-bp-rs" ${boardIsDefault(s) ? 'disabled' : ''}>${ERASER}Сбросить настройки</button></div>`;
      const ul = pop.querySelector('ul');
      ids.forEach(id => {
        const w = bwById(id), on = !s.off[id], sp = L.spans[id] || (w.fixed ? 2 : Math.min(8, Math.max(4, s.span[id] || w.def)));
        const locked = w.fixed || (L.neigh === id && on);
        const opts = w.fixed ? `<option>2 кол.</option>` : [4, 5, 6, 7, 8].map(n => `<option value="${n}" ${n === sp ? 'selected' : ''}>${n} кол.</option>`).join('');
        const li = el(`<li class="rs-bp-r ${on ? '' : 'off'}" data-id="${id}" draggable="true"><label class="rs-bp-cb"><input type="checkbox" ${on ? 'checked' : ''} aria-label="Показывать: ${esc(w.name)}"><i>${TICK}</i></label><span class="rs-bp-n">${esc(w.name)}</span><button type="button" class="rs-bp-g" aria-label="Переместить: ${esc(w.name)}. Стрелки вверх и вниз меняют порядок" title="Перетащите или нажмите ↑ ↓">${GRIP}</button></li>`);
        ul.appendChild(li);
      });
      const order = () => [...ul.children].map(li => li.dataset.id);
      const commitOrder = () => { const s2 = boardState(), shown = order(), rest = s2.order.filter(id => !shown.includes(id)); s2.order = shown.concat(rest); save(s2); };
      ul.addEventListener('change', e => {
        const li = e.target.closest('li'); if (!li) return; const s2 = boardState(), id = li.dataset.id;
        if (e.target.matches('input')) { s2.off[id] = !e.target.checked; save(s2); render(); }
        else if (e.target.matches('select')) { s2.span[id] = +e.target.value; save(s2); render(); }
      });
      let dragEl = null;
      ul.addEventListener('dragstart', e => { const li = e.target.closest('li'); if (!li) return; dragEl = li; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', li.dataset.id); } catch (x) {} });
      ul.addEventListener('dragover', e => {
        if (!dragEl) return; e.preventDefault();
        const t = e.target.closest('li'); if (!t || t === dragEl) return;
        const r = t.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
        const ref = after ? t.nextElementSibling : t; if (ref !== dragEl) ul.insertBefore(dragEl, ref);
      });
      ul.addEventListener('drop', e => e.preventDefault());
      ul.addEventListener('dragend', () => { if (!dragEl) return; dragEl.classList.remove('drag'); dragEl = null; commitOrder(); render(); });
      ul.addEventListener('keydown', e => {
        const g = e.target.closest('.rs-bp-g'); if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
        e.preventDefault(); const li = g.closest('li'), id = li.dataset.id;
        if (e.key === 'ArrowUp' && li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling);
        else if (e.key === 'ArrowDown' && li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li);
        else return;
        commitOrder(); render(); const n = pop.querySelector(`li[data-id="${id}"] .rs-bp-g`); if (n) n.focus();
      });
      pop.querySelector('.rs-bp-x').addEventListener('click', () => { close(); btn.focus(); });
      pop.querySelector('.rs-bp-rs').addEventListener('click', () => { store.set('board', null); boardApply(); render(); });
    };
    render();
    document.body.appendChild(pop);
    const place = () => {
      const r = btn.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
      let top = r.top - h - 8; if (top < 8) top = Math.min(r.bottom + 8, innerHeight - h - 8);
      pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    };
    place();
    const onDoc = e => { if (!pop.contains(e.target) && !btn.contains(e.target)) close(); };
    const onKey = e => { if (e.key === 'Escape') { close(); btn.focus(); } };
    const close = () => { pop.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', onDoc, true); document.removeEventListener('keydown', onKey, true); removeEventListener('resize', place); bpOpen = false; bpClose = null; };
    document.addEventListener('pointerdown', onDoc, true); document.addEventListener('keydown', onKey, true); addEventListener('resize', place);
    btn.setAttribute('aria-expanded', 'true'); bpOpen = true; bpClose = close;
    const first = pop.querySelector('input'); if (first) first.focus();
  }
  let bpDragBlock = false;
  function ensureBoard() {
    if (!document.querySelector('style[data-rs=board-style]')) { const st = document.createElement('style'); st.setAttribute('data-rs', 'board-style'); st.textContent = BOARD_CSS; document.head.appendChild(st); }
    boardApply();
    const home = /^#?\/?$/.test(location.hash), m = document.querySelector('main');
    let b = document.querySelector('[data-rs=board]');
    if (!home || !m) { if (b) b.remove(); if (bpClose) bpClose(); return; }
    if (!b) {
      b = el(`<button type="button" class="rs-board-btn" data-rs="board" aria-haspopup="dialog" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>Настроить доску</button>`);
      b.addEventListener('click', () => { if (bpOpen) bpClose(); else boardPanel(b); });
    }
    if (b.parentElement !== m || m.lastElementChild !== b) m.appendChild(b);
    if (!bpDragBlock) {
      bpDragBlock = true;
      // старое перетаскивание блоков на главной отключено: порядок задаётся в «Настроить доску»
      document.addEventListener('pointerdown', e => { if (!/^#?\/?$/.test(location.hash)) return; const t = e.target; if (t.closest && t.closest('main > .flex.flex-col.gap-4 > div') && !t.closest('input,select,textarea')) e.stopPropagation(); }, true);
    }
  }
  /* ---------- наблюдатель ---------- */
  let qd = 0;
  const tick = () => {
    qd = 0;
    try { ensureHome(); ensureFinance(); ensureAiToggle(); ensureGridToggle(); ensurePeriod(); ensureBoard(); } catch (e) { console.warn('rs home', e); }
    try { ensurePortfolio(); ensureSearchHint(); applyFilter(); paintTags(); paintPauseReasons(); ensureMassBar(); ensureProductBudget(); ensureProductLimit(); fixProdCells(); equalProdCells(); alignToggles(); } catch (e) { console.warn('rs list', e); }
    try { ensureCampaign(); ensureMassDrawer(); ensureDetail(); } catch (e) { console.warn('rs cp', e); }
    try { ensureAssistant(); } catch (e) { console.warn('rs ai', e); }
  };
  const mo = new MutationObserver(ms => {
    if (ms.every(m => m.target.closest && (m.target.closest('[data-rs]') || m.target.closest('.rs-ov') || m.target.closest('.rs-pop')))) return;
    if (!qd) qd = requestAnimationFrame(tick);
  });
  const start = () => { mo.observe(document.body, { childList: true, subtree: true }); tick(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  addEventListener('hashchange', () => setTimeout(tick, 50));
})();
