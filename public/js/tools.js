/*
 * 机场优选 · 选购工具（首页、价格页、优惠码页、按预算选、设备指南共用）
 * 数据只来自 /data/plans.json（构建时由 profiles.json、coupons.ts、policies.ts 生成），不使用随机或模拟数据。
 * 页面上的 [data-tool="…"] 元素会被初始化；脚本失败时页面上的静态说明与默认结果仍然可读。
 */
(function () {
  'use strict';
  var D = null, queue = [], loading = false;
  var MONTHS = { m: 1, q: 3, h: 6, y: 12, t: 24, T: 36 };
  var PER = { m: '月付', q: '季付', h: '半年付', y: '年付', t: '两年付', T: '三年付', o: '一次性流量包' };
  var SRC = { v: '已核对', o: '官网资料', h: '历史参考' };
  var SRC_CLS = { v: 'chip-mint', o: 'chip', h: 'chip-sun' };
  var DEV = { unlimited: '不限设备', limited: '按套餐限台数', partial: '部分套餐不限', conflict: '资料说法不一', unknown: '设备数未写明' };
  var CLI = { subscription: '订阅链接', app: '官方专属客户端', both: '自有客户端 + 订阅', conflict: '资料说法不一', unknown: '未写明' };
  var REF = { stated: '写明可申请退款', partial: '部分商品不退', unstated: '退款规则未写明' };
  var MUL = { '1x': '标注 1 倍率', '1x-partial': '部分套餐 1 倍率', unknown: '倍率未写明' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function m2(x) { return String(Math.round(x * 100) / 100); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function num(el) { var v = parseFloat(el && el.value); return isNaN(v) ? 0 : v; }
  function q(root, sel) { return root.querySelector(sel); }
  function qa(root, sel) { return [].slice.call(root.querySelectorAll(sel)); }
  function median(a) { if (!a.length) return 0; var s = a.slice().sort(function (x, y) { return x - y; }); var k = Math.floor((s.length - 1) / 2); return s.length % 2 ? s[k] : (s[k] + s[k + 1]) / 2; }
  function brandLink(b) { return '<a class="nm" href="/airports/' + esc(b.s) + '/">' + esc(b.n) + '</a>'; }
  function srcChip(b) { return '<span class="chip ' + SRC_CLS[b.src] + '">' + SRC[b.src] + '</span>'; }
  function regLink(b, label) { return '<a class="btn btn-sm" href="' + esc(b.u) + '" rel="sponsored nofollow noopener" target="_blank">' + esc(label || ('前往' + b.n + '官网')) + '</a>'; }
  function perGb(p) { return p.tot ? p.price / p.tot : 0; }
  function monthly(b) { return b.plans.filter(function (p) { return p.per === 'm' && !p.cu && p.gb; }); }
  function byName(b, name) { return b.plans.filter(function (p) { return p.n === name; }); }
  function note(t) { return '<p class="small muted tool-note">' + t + '</p>'; }
  function srcNote() { return note('价格为未用优惠码的原价：' + (D.verified || []).map(function (s) { var b = brand(s); return b ? b.n : s; }).join('、') + ' 已按站长提供的官网截图核对，其余为 ' + esc(D.ref) + ' 的历史参考或官网资料整理，下单前以官网结算页为准。'); }
  function brand(s) { for (var i = 0; i < D.brands.length; i++) if (D.brands[i].s === s) return D.brands[i]; return null; }
  function load(cb) {
    if (D) return cb();
    queue.push(cb);
    if (loading) return;
    loading = true;
    fetch('/data/plans.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      j.brands.forEach(function (b) { b.plans = b.p.map(function (x) { return { n: x[0], per: x[1], price: x[2], gb: x[3], tot: x[4], cu: !!x[5], cp: x[6] }; }); });
      D = j; queue.splice(0).forEach(function (f) { f(); });
    }).catch(function () {
      qa(document, '[data-tool] .tool-out').forEach(function (o) { o.innerHTML = '<p class="small">数据暂时没有加载成功，请刷新页面重试，或直接查看<a href="/prices/">价格对比全表</a>。</p>'; });
    });
  }
  function bind(root, fn) { qa(root, 'input,select').forEach(function (el) { el.addEventListener('input', fn); el.addEventListener('change', fn); }); }
  function fillBrands(sel, def) {
    sel.innerHTML = D.brands.map(function (b) { return '<option value="' + esc(b.s) + '"' + (b.s === def ? ' selected' : '') + '>' + (b.r ? 'No.' + b.r + ' ' : '') + esc(b.n) + '</option>'; }).join('');
  }
  /* 每家选一档：pick(plans) 返回最合适的一档 */
  function bestPerBrand(filter, cmp) {
    var out = [];
    D.brands.forEach(function (b) {
      var c = monthly(b).filter(filter);
      if (!c.length) return;
      c.sort(cmp);
      out.push({ b: b, p: c[0] });
    });
    return out;
  }
  function rows(list, extra) {
    return '<ul class="tool-list">' + list.map(function (x) {
      var pin = x.b.s === 'lingdongyun';
      return '<li' + (pin ? ' class="is-pin"' : '') + '><span class="tl-main">' + (pin ? '<span class="chip chip-sun">编辑精选 No.1 · 推广合作</span>' : '') + brandLink(x.b)
        + '<span class="meta">' + esc(x.p.n) + ' · ' + x.p.gb + 'GB/月 · 约 ¥' + f2(perGb(x.p)) + '/GB · ' + DEV[x.b.d] + '</span></span>'
        + '<span class="tl-side"><b>¥' + m2(x.p.price) + '<small>/月</small></b>' + srcChip(x.b) + (extra ? extra(x) : '') + '</span></li>';
    }).join('') + '</ul>';
  }
  function pinFirst(list) {
    var i = -1; list.forEach(function (x, k) { if (x.b.s === 'lingdongyun') i = k; });
    if (i > 0) list.unshift(list.splice(i, 1)[0]);
    return list;
  }

  var T = {};

  /* 1. 按月付预算选择机场 */
  T.budget = function (root) {
    var bud = q(root, '[name=budget]'), gbMin = q(root, '[name=gbmin]'), out = q(root, '.tool-out');
    function run() {
      var B = num(bud), G = num(gbMin);
      if (!(B > 0)) { out.innerHTML = '<p class="small muted">填入每月预算，下面会列出预算内每家流量最多的一档月付。</p>'; return; }
      var list = bestPerBrand(function (p) { return p.price <= B && p.gb >= G; }, function (a, b) { return b.gb - a.gb || a.price - b.price; });
      list.sort(function (a, b) { return b.p.gb - a.p.gb || a.p.price - b.p.price; });
      pinFirst(list);
      if (!list.length) { out.innerHTML = '<p class="small">¥' + m2(B) + ' 以内没有' + (G ? '流量不少于 ' + G + 'GB 的' : '') + '月付套餐。可以提高预算，或看看<a href="/guides/small-traffic-airport-plans/">年付小包</a>与<a href="/traffic-packages/">流量包</a>。</p>'; return; }
      var gbs = list.map(function (x) { return x.p.gb; });
      out.innerHTML = '<p class="small"><b>' + list.length + '</b> 家在 ¥' + m2(B) + '/月以内有月付套餐' + (G ? '（流量 ≥ ' + G + 'GB）' : '') + '，每家取预算内流量最多的一档，流量中位数 ' + m2(median(gbs)) + 'GB/月。</p>'
        + rows(list.slice(0, 8)) + (list.length > 8 ? '<p class="small"><a href="/prices/">到价格对比全表看全部 ' + list.length + ' 家</a></p>' : '') + srcNote();
    }
    bind(root, run); run();
  };

  /* 2. 按流量需求选择机场 */
  T.traffic = function (root) {
    var need = q(root, '[name=need]'), out = q(root, '.tool-out');
    qa(root, '[data-gb]').forEach(function (btn) { btn.addEventListener('click', function () { need.value = btn.getAttribute('data-gb'); run(); }); });
    function run() {
      var N = num(need);
      qa(root, '[data-gb]').forEach(function (btn) { btn.classList.toggle('is-active', +btn.getAttribute('data-gb') === N); });
      if (!(N > 0)) { out.innerHTML = '<p class="small muted">填入每月需要的流量（GB），下面会列出流量够用的月付里，每家价格较低的一档。</p>'; return; }
      var list = bestPerBrand(function (p) { return p.gb >= N; }, function (a, b) { return a.price - b.price || b.gb - a.gb; });
      list.sort(function (a, b) { return a.p.price - b.p.price || b.p.gb - a.p.gb; });
      pinFirst(list);
      if (!list.length) { out.innerHTML = '<p class="small">本站资料里没有单月 ' + m2(N) + 'GB 以上的月付套餐，可以看<a href="/prices/">年付与流量包</a>，或把需求拆成两个账号。</p>'; return; }
      var ps = list.map(function (x) { return x.p.price; });
      out.innerHTML = '<p class="small"><b>' + list.length + '</b> 家有每月不少于 ' + m2(N) + 'GB 的月付套餐，每家取够用的最低一档，价格中位数约 ¥' + m2(median(ps)) + '/月。</p>' + rows(list.slice(0, 8)) + (list.length > 8 ? '<p class="small"><a href="/prices/">查看全部 ' + list.length + ' 家</a></p>' : '') + srcNote();
    }
    bind(root, run); run();
  };

  /* 3. 流量需求估算器（与 /budget-guide/ 的估算口径一致） */
  T.estimate = function (root) {
    var out = q(root, '.tool-out');
    function run() {
      var web = num(q(root, '[name=web]')), vid = num(q(root, '[name=vid]')), ql = num(q(root, '[name=ql]')), ai = num(q(root, '[name=ai]')), dl = num(q(root, '[name=dl]')), dev = Math.max(1, num(q(root, '[name=dev]')) || 1);
      var day = web * 0.2 + vid * ql + ai * 0.03;
      var month = day * 30 * dev + dl, safe = Math.ceil(month * 1.2);
      var tier = safe <= 70 ? '70GB 以内：年付小包或入门月付就够' : safe <= 100 ? '100GB 档' : safe <= 150 ? '150GB 档' : safe <= 300 ? '300GB 档' : safe <= 700 ? '500–700GB 档' : '1TB 以上的大流量档';
      out.innerHTML = '<div class="tool-big">约 ' + Math.round(month) + ' GB / 月</div><p class="small">留 20% 余量后约 <b>' + safe + 'GB/月</b>，建议看 <b>' + tier + '</b>。'
        + (dev > 1 ? '已按 ' + dev + ' 人同样使用相加（同一订阅的多台设备共用流量）。' : '') + '</p>'
        + '<p class="small"><a href="#" data-jump="' + safe + '">按 ' + safe + 'GB 筛选月付套餐 →</a></p>'
        + note('单位流量为教学估算：网页约 0.2 GB/小时、AI 与办公约 0.03 GB/小时，视频按所选清晰度；实际会随内容变化。');
      var a = q(out, '[data-jump]');
      if (a) a.addEventListener('click', function (e) {
        var t = document.querySelector('[data-tool="traffic"]');
        if (!t) { a.setAttribute('href', '/budget-guide/#traffic-estimator'); return; }
        e.preventDefault(); var inp = q(t, '[name=need]'); inp.value = a.getAttribute('data-jump'); inp.dispatchEvent(new Event('input')); t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    bind(root, run); run();
  };

  /* 4. 实际使用成本计算器（含倍率与优惠） */
  T.cost = function (root) {
    var out = q(root, '.tool-out');
    function run() {
      var price = num(q(root, '[name=price]')), mo = parseInt(q(root, '[name=period]').value, 10), gb = num(q(root, '[name=gb]')), mul = num(q(root, '[name=mul]')) || 1, off = num(q(root, '[name=off]')), use = num(q(root, '[name=use]'));
      if (!(price > 0) || !(gb > 0)) { out.innerHTML = '<p class="small muted">填入价格和流量，下面会算出倍率与优惠码之后的真实成本。</p>'; return; }
      var paid = off > 0 && off < 100 ? price * (1 - off / 100) : price;
      var total = mo > 0 ? gb * mo : gb, eff = total / mul, effMonth = mo > 0 ? gb / mul : null;
      var h = '<div class="tool-big">¥' + f2(paid / eff) + ' / GB</div><p class="small muted">实际可用流量 = 标称流量 ÷ 倍率；每 GB 成本 = 实付金额 ÷ 实际可用流量</p><dl class="tool-dl">';
      h += '<dt>实付金额</dt><dd>¥' + m2(paid) + (paid !== price ? '（原价 ¥' + m2(price) + '）' : '') + '</dd>';
      h += '<dt>实际可用流量</dt><dd>' + m2(eff) + 'GB' + (mo > 0 ? '（每月 ' + m2(effMonth) + 'GB）' : '') + '</dd>';
      if (mo > 0) h += '<dt>月均费用</dt><dd>¥' + m2(paid / mo) + '</dd>';
      if (use > 0) {
        if (mo > 0) {
          if (use > effMonth) h += '<dt>流量是否够用</dt><dd>每月差 ' + m2(use - effMonth) + 'GB，需要升档或补流量</dd>';
          else h += '<dt>按你的用量算</dt><dd>每月用 ' + m2(use) + 'GB，实际每 GB 约 ¥' + f2(paid / mo / use) + '（用掉 ' + Math.round(use / effMonth * 100) + '%）</dd>';
        } else h += '<dt>按你的用量算</dt><dd>约可用 ' + m2(eff / use) + ' 个月</dd>';
      }
      out.innerHTML = h + '</dl>' + note('优惠折扣只对允许用码的套餐成立，以结算页为准；倍率请看套餐页或节点名称上的标注。');
    }
    bind(root, run); run();
  };

  /* 5. 设备数量与使用需求匹配 */
  var NEEDS = {
    light: { t: '轻度：网页、社交、消息', gb: 30 }, ai: { t: '上班 / 学习：AI 工具与在线办公', gb: 50 }, hd: { t: '常看 1080p 视频', gb: 150 },
    uhd: { t: '常看 4K 视频或大量下载', gb: 400 }, family: { t: '家庭共用：多人多设备', gb: 300 }, biz: { t: '跨境业务：需要固定 IP', gb: 500 }
  };
  T.match = function (root) {
    var out = q(root, '.tool-out');
    function run() {
      var n = Math.max(1, Math.round(num(q(root, '[name=dev]')) || 1)), needKey = q(root, '[name=need]').value, cli = q(root, '[name=cli]').value, need = NEEDS[needKey] || NEEDS.light;
      var gb = needKey === 'family' ? need.gb : need.gb;
      var ok = [], ask = [];
      D.brands.forEach(function (b) {
        if (cli === 'sub' && !(b.c === 'subscription' || b.c === 'both')) return;
        if (cli === 'app' && !(b.c === 'app' || b.c === 'both')) return;
        var devOk = b.d === 'unlimited' || (b.d === 'limited' && b.dm && b.dm >= n);
        var c = monthly(b).filter(function (p) { return p.gb >= gb; }).sort(function (x, y) { return x.price - y.price; })[0];
        if (devOk && c) ok.push({ b: b, p: c }); else if (!devOk && c) ask.push(b);
      });
      ok.sort(function (a, b) { return a.p.price - b.p.price; }); pinFirst(ok);
      var h = '<p class="small">场景「' + esc(need.t) + '」按每月约 <b>' + gb + 'GB</b> 起步估算，' + n + ' 台设备同时使用。</p>';
      if (needKey === 'biz') h += '<p class="small">需要固定出口 IP 时，普通共享套餐通常不合适，可以看提供独立 IP 的定制方案（例如<a href="/airports/lingdongyun/">灵动云</a>的至尊私人定制：¥680/月、500GB，独立带宽与专属公网 IP，约 2–3 个工作日交付），以客服确认为准。</p>';
      if (ok.length) h += '<h3 class="tool-h">资料写明设备数够用、流量也够的</h3>' + rows(ok.slice(0, 6), function (x) { return x.b.d === 'limited' ? '<span class="chip">最多 ' + x.b.dm + ' 台</span>' : ''; });
      else h += '<p class="small">没有同时满足设备数与流量的品牌资料，可以降低流量要求或放宽客户端条件。</p>';
      if (ask.length) h += '<p class="small"><b>' + ask.length + ' 家</b>流量够用，但资料没写明设备数或说法不一，购买前请向客服确认：' + ask.slice(0, 12).map(function (b) { return '<a href="/airports/' + esc(b.s) + '/">' + esc(b.n) + '</a>'; }).join('、') + (ask.length > 12 ? ' 等' : '') + '。</p>';
      out.innerHTML = h + note('设备政策摘自各家资料原话，属于服务商说法；同一订阅的多台设备共用套餐流量。完整对照见<a href="/device-guide/">设备数量与客户端指南</a>。');
    }
    bind(root, run); run();
  };

  /* 6. 优惠码折扣计算器 */
  T.coupon = function (root) {
    var bs = q(root, '[name=brand]'), ps = q(root, '[name=plan]'), out = q(root, '.tool-out');
    fillBrands(bs, root.getAttribute('data-brand') || 'lingdongyun');
    function plansFill() {
      var b = brand(bs.value);
      ps.innerHTML = b.plans.map(function (p, i) { return '<option value="' + i + '">' + esc(p.n) + ' · ' + PER[p.per] + ' ¥' + m2(p.price) + '</option>'; }).join('');
    }
    function run() {
      var b = brand(bs.value), p = b.plans[+ps.value || 0];
      var h = '<p class="small">' + brandLink(b) + ' 登记的优惠码：<code>' + esc(b.code || '暂无') + '</code></p><dl class="tool-dl"><dt>原价</dt><dd>¥' + m2(p.price) + '（' + PER[p.per] + '）</dd>';
      if (b.disc && p.cp != null) {
        var save = p.price - p.cp;
        h += '<dt>用码后</dt><dd><b>¥' + m2(p.cp) + '</b>（' + m2(b.disc * 10) + ' 折，省 ¥' + m2(save) + '）</dd>';
        if (p.tot) h += '<dt>用码后每 GB</dt><dd>约 ¥' + f2(p.cp / p.tot) + '（原价约 ¥' + f2(p.price / p.tot) + '）</dd>';
        if (MONTHS[p.per] > 1) h += '<dt>用码后月均</dt><dd>¥' + m2(p.cp / MONTHS[p.per]) + '</dd>';
      } else if (b.disc) {
        h += '<dt>这一档</dt><dd>不参与优惠码（' + esc(b.ex) + '）</dd>';
        if (b.exn) h += '<dt>说明</dt><dd>' + esc(b.exn) + '</dd>';
      } else {
        h += '<dt>折扣</dt><dd>站长只登记了优惠码，没有登记折扣率；能省多少、适用哪些套餐，以结算页为准</dd>';
      }
      out.innerHTML = h + '</dl>' + note('优惠码在用户中心下单的结算页填写；是否有效、能否与其他活动同时使用，以结算页显示为准。');
    }
    bs.addEventListener('change', function () { plansFill(); run(); }); ps.addEventListener('change', run);
    plansFill(); run();
  };

  /* 7. 多品牌套餐对比 */
  T.compare = function (root) {
    var sels = qa(root, 'select'), out = q(root, '.tool-out');
    var defs = (root.getAttribute('data-defaults') || 'lingdongyun,flyv,muguang-jiasu').split(',');
    sels.forEach(function (s, i) { fillBrands(s, defs[i]); s.addEventListener('change', run); });
    function cell(b) {
      var ms = monthly(b).sort(function (x, y) { return x.price - y.price; });
      var ys = b.plans.filter(function (p) { return p.per === 'y' && !p.cu; }).sort(function (x, y) { return x.price - y.price; });
      var os = b.plans.filter(function (p) { return p.per === 'o'; }).sort(function (x, y) { return x.price - y.price; });
      var best = ms.slice().sort(function (x, y) { return perGb(x) - perGb(y); })[0];
      return {
        src: SRC[b.src], start: ms[0] ? '¥' + m2(ms[0].price) + '/月 · ' + ms[0].gb + 'GB' : '无月付',
        tiers: ms.map(function (p) { return '¥' + m2(p.price) + '/' + p.gb + 'GB'; }).join('<br>') || '—',
        gb: best ? '约 ¥' + f2(perGb(best)) + '（' + esc(best.n) + '）' : '—',
        year: ys[0] ? '¥' + m2(ys[0].price) + '/年起（每月 ' + ys[0].gb + 'GB）' : '无年付',
        once: os.length ? os.map(function (p) { return '¥' + m2(p.price) + '/' + p.tot + 'GB'; }).join('<br>') : '无',
        dev: DEV[b.d], cli: CLI[b.c], ref: REF[b.rf], mul: MUL[b.mu], code: b.code ? '<code>' + esc(b.code) + '</code>' + (b.disc ? '（' + m2(b.disc * 10) + ' 折，' + esc(b.ex) + '除外）' : '') : '—',
        line: esc(b.line || '未写明')
      };
    }
    function run() {
      var bs = sels.map(function (s) { return brand(s.value); }), cs = bs.map(cell);
      var R = [['资料级别', 'src'], ['入门月付', 'start'], ['月付档位', 'tiers'], ['月付每 GB 起', 'gb'], ['年付', 'year'], ['一次性流量包', 'once'], ['设备政策', 'dev'], ['使用方式', 'cli'], ['退款资料', 'ref'], ['流量倍率', 'mul'], ['线路说法', 'line'], ['优惠码', 'code']];
      var h = '<div class="table-wrap"><table class="tool-table"><thead><tr><th>对比项</th>' + bs.map(function (b) { return '<th>' + brandLink(b) + (b.r ? ' <span class="chip chip-sun">精选 No.' + b.r + '</span>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
      R.forEach(function (r) { h += '<tr><th scope="row">' + r[0] + '</th>' + cs.map(function (c) { return '<td>' + c[r[1]] + '</td>'; }).join('') + '</tr>'; });
      h += '</tbody></table></div>';
      out.innerHTML = h + srcNote() + note('线路、设备、退款都是资料原话的摘要，属于服务商说法；本站没有测速或解锁检测，不比较速度。');
    }
    run();
  };

  /* 8. 月付与年付成本计算器 */
  T.cycle = function (root) {
    var bs = q(root, '[name=brand]'), ts = q(root, '[name=tier]'), out = q(root, '.tool-out');
    fillBrands(bs, root.getAttribute('data-brand') || 'lingdongyun');
    function tiers() {
      var b = brand(bs.value), names = [];
      b.plans.forEach(function (p) { if (p.per === 'm' && !p.cu && names.indexOf(p.n) < 0) names.push(p.n); });
      ts.innerHTML = names.map(function (n) { var p = byName(b, n).filter(function (x) { return x.per === 'm'; })[0]; return '<option>' + esc(n) + '</option>'; }).join('') || '<option value="">这家没有月付档</option>';
    }
    function run() {
      var b = brand(bs.value), list = byName(b, ts.value), m = list.filter(function (p) { return p.per === 'm'; })[0];
      if (!m) { out.innerHTML = '<p class="small">这家资料里没有可以对照的月付档。</p>'; return; }
      var base = m.price * 12, h = '<div class="table-wrap"><table class="tool-table"><thead><tr><th>付款方式</th><th>一次付款</th><th>按 12 个月计</th><th>比月付省</th><th>折合每月</th></tr></thead><tbody>';
      h += '<tr><td>月付 ×12</td><td>¥' + m2(m.price) + '</td><td>¥' + m2(base) + '</td><td>—</td><td>¥' + m2(m.price) + '</td></tr>';
      ['q', 'h', 'y', 't', 'T'].forEach(function (k) {
        var p = list.filter(function (x) { return x.per === k; })[0]; if (!p) return;
        var mo = MONTHS[k], per12 = p.price / mo * 12;
        var label = mo < 12 ? PER[k] + ' ×' + (12 / mo) : mo > 12 ? PER[k] + '（折算 12 个月）' : PER[k];
        h += '<tr><td>' + label + '</td><td>¥' + m2(p.price) + '</td><td>¥' + m2(per12) + '</td><td>¥' + m2(base - per12) + '（' + Math.round((1 - per12 / base) * 100) + '%）</td><td>¥' + m2(p.price / mo) + '</td></tr>';
      });
      h += '</tbody></table></div>';
      var y = list.filter(function (x) { return x.per === 'y'; })[0];
      if (y) h += '<p class="small">年付 ¥' + m2(y.price) + ' 相当于预付 <b>' + m2(y.price / m.price) + ' 个月</b>的月付：至少要连续用满这么久，年付才比月付划算；中途不用了，多付的部分能否退要看退款条款。</p>';
      else h += '<p class="small">这一档在资料里没有年付价格。</p>';
      if (list.some(function (x) { return x.per === 't' || x.per === 'T'; })) h += '<p class="small">两年付、三年付按月均折算成 12 个月来比较，实际要一次付清 24 或 36 个月的费用，周期越长，中途停用或服务变动的风险越大。</p>';
      out.innerHTML = h + srcNote();
    }
    bs.addEventListener('change', function () { tiers(); run(); }); ts.addEventListener('change', run);
    tiers(); run();
  };

  /* 9. 续费与升级成本比较 */
  T.renewal = function (root) {
    var bs = q(root, '[name=brand]'), out = q(root, '.tool-out');
    fillBrands(bs, root.getAttribute('data-brand') || 'lingdongyun');
    function run() {
      var b = brand(bs.value), ms = monthly(b).sort(function (x, y) { return x.gb - y.gb || x.price - y.price; });
      if (ms.length < 2) { out.innerHTML = '<p class="small">这家资料里的月付档位不足两档，没法比较升级成本。</p>'; return; }
      var h = '<div class="table-wrap"><table class="tool-table"><thead><tr><th>从 → 到</th><th>每月多付</th><th>每月多得</th><th>新增流量每 GB</th></tr></thead><tbody>';
      for (var i = 1; i < ms.length; i++) {
        var a = ms[i - 1], c = ms[i], dp = c.price - a.price, dg = c.gb - a.gb;
        h += '<tr><td>' + esc(a.n) + '（' + a.gb + 'GB）→ ' + esc(c.n) + '（' + c.gb + 'GB）</td><td>¥' + m2(dp) + '</td><td>' + dg + 'GB</td><td>' + (dg > 0 ? '约 ¥' + f2(dp / dg) : '—') + '</td></tr>';
      }
      h += '</tbody></table></div>';
      if (b.rs && b.rs.length) h += '<p class="small"><b>资料里关于补流量的说明：</b>' + b.rs.map(esc).join('；') + '</p>';
      h += '<p class="small">升级是否按剩余天数补差价、重置包能不能叠加优惠码，各家规则不同，以用户中心显示为准。流量只是偶尔不够时，也可以对比<a href="/traffic-packages/">一次性流量包</a>。</p>';
      out.innerHTML = h + srcNote();
    }
    bs.addEventListener('change', run); run();
  };

  /* 10. 购买前检查清单（进度只保存在本机浏览器） */
  T.checklist = function (root) {
    var KEY = 'jy-checklist-v1', boxes = qa(root, 'input[type=checkbox]'), out = q(root, '.tool-out');
    var saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { saved = {}; }
    boxes.forEach(function (b) { if (saved[b.name]) b.checked = true; b.addEventListener('change', run); });
    var reset = q(root, '[data-reset]'); if (reset) reset.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); run(); });
    function run() {
      var n = 0, s = {}; boxes.forEach(function (b) { if (b.checked) { n++; s[b.name] = 1; } });
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
      out.innerHTML = '<div class="tool-progress"><i style="width:' + Math.round(n / boxes.length * 100) + '%"></i></div><p class="small">已完成 <b>' + n + ' / ' + boxes.length + '</b> 项' + (n === boxes.length ? '。可以下单了，第一次建议先买月付。' : '。没打勾的项目，建议先问清楚再付款。') + '</p>';
    }
    run();
  };

  function init() {
    var els = qa(document, '[data-tool]');
    if (!els.length) return;
    var needsData = els.some(function (el) { return el.getAttribute('data-tool') !== 'checklist'; });
    var start = function () { els.forEach(function (el) { var f = T[el.getAttribute('data-tool')]; if (f) { try { f(el); el.classList.add('is-ready'); } catch (e) { var o = q(el, '.tool-out'); if (o) o.innerHTML = '<p class="small">工具加载出错，请刷新重试。</p>'; } } }); };
    if (needsData) load(start); else start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
