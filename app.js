(function () {
  'use strict';

  /* ▼ 編集箇所 ─────────────────────────────────
     日時はすべて日本時間。終了は「その時刻ちょうどで終わり」(9:59まで → 10:00 と書く)
     1/1 0:00 を過ぎると年始版(HAPPY NEW YEAR)に自動で切り替わる
     確認用: ?now=2026-12-30T20:00 / ?now=2027-01-02T12:00 / ?now=2027-01-06T12:00 */
  var J = function (s) { return Date.parse(s + '+09:00'); };
  var T = {
    cdStart: J('2026-12-26T10:00'),  // ページ公開(年末の期間表示)
    ny: J('2027-01-01T00:00'),       // 年始版に切り替え
    end: J('2027-01-06T10:00'),      // 20%OFFクーポン・お年玉シートマスク 1/6 9:59 まで
    vcEnd: J('2027-01-05T10:00'),    // 生VC美白美容液のクーポン・お年玉は 1/5 9:59 まで
    omkEnd: J('2027-01-04T00:00'),   // 開運おみくじ 1/3 23:59 まで
    c20b: J('2027-01-04T00:00'),     // 20%OFFクーポン①→②の切り替え
    c20v: J('2027-01-04T00:00'),     // 20%OFFクーポン③(VC美容液のみ)の開始。終了は vcEnd
    dealS: J('2026-12-28T10:00'),    // 楽天スーパーDEAL 12/28 10:00 〜
    dealE: J('2027-01-04T10:00'),    //                 〜 1/4 9:59
    jan8: J('2027-01-08T00:00'),     // Deep Boost・お試しサイズのクーポン 1/7 23:59 まで
    fukuEnd: J('2027-01-15T10:00')   // 福袋クーポン 1/15 9:59 まで
  };

  /* クーポン獲得URL。空('')のあいだはボタンを押せない */
  var LINKS = {
    c20a: 'https://coupon.rakuten.co.jp/getCoupon?getkey=TlBPSy1JRVdPLTlOSkYtM1RHRg--&rt=',  // 20%OFF① 1/1 0:00〜1/3 23:59
    c20b: 'https://coupon.rakuten.co.jp/getCoupon?getkey=Rzc0Mi1IR0FQLUhLR0ktWFdUUQ--&rt=',  // 20%OFF② 1/4 0:00〜1/6 9:59 (VC美容液以外)
    c20v: 'https://coupon.rakuten.co.jp/getCoupon?getkey=T0FVTS1YWk41LUNQVUQtMUVBUw--&rt=',  // 20%OFF③ 1/4 0:00〜1/5 9:59 (VC美容液のみ)
    fuku: 'https://coupon.rakuten.co.jp/getCoupon?getkey=WERCUy1TTlVXLUhSOEYtRVpJSw--&rt=',  // 福袋35%OFF 12/26 10:00〜1/3 23:59
    fuku2: 'https://coupon.rakuten.co.jp/getCoupon?getkey=N1lJWC03UldULVJVN1otSkhCOA--&rt=', // 福袋35%OFF 1/4 0:00〜1/15 9:59
    boost: 'https://coupon.rakuten.co.jp/getCoupon?getkey=UkhNQi1EV0g4LU0zS1QtUFNTQw--&rt=', // Deep Boost 7,809円OFF 12/26 10:00〜1/7 23:59
    trial: 'https://coupon.rakuten.co.jp/getCoupon?getkey=VDVDTy1MTjdNLUJMREItQzRUVg--&rt='  // お試しサイズ50%OFF 12/25 0:00〜1/7 23:59
  };

  var ITEM_URL = 'https://item.rakuten.co.jp/yunth/';
  var NOTE = '<p class="cp-note">※【公式】Yunth Store<span class="nw">楽天市場店で使用可能。</span></p>';
  var S1 = '<sup>※1</sup>', S2 = '<sup>※2</sup>', QD = '<sup>＊</sup>';

  /* 個別クーポン(写真つきの札) */
  var COUPONS = [
    { key: 'fuku', code: 'fukubukuro', name: 'Yunth 福袋 2027',
      /* 「35%OFF」は出さない(割引前の価格で売る期間がないため。弁護士確認)。クーポン利用後の価格で書く */
      price: '<div class="pr"><p class="pr-l">クーポン<sup>※</sup>利用で</p><p class="pr-r"><span>IRODORI</span><b>8,808</b><small>円（税込）</small></p><p class="pr-r"><span>MIZORE</span><b>10,192</b><small>円（税込）</small></p></div>',
      next: '1/4(月)からも同じ価格で<span class="nw">ご購入いただけます</span><br><span class="nw">（クーポン期間：</span><span class="nw">1/4(月)0:00〜1/15(金)9:59）。</span>',
      s: J('2026-12-26T10:00'), e: T.fukuEnd, split: T.omkEnd, /* split からは fuku2 のURL・期間 */
      plus: '<span class="pl-lim">先着<b>3,000</b>枚</span><br><span class="pl-one">1/3(日)までのご注文に開運おみくじを同梱！</span>', plusEnd: T.ny },
    { key: 'boost', code: 'yth-260', name: '美顔器 Deep Boost', off: ['7,809', '円'],
      s: J('2026-12-26T10:00'), e: T.jan8,
set: [['set-serum', '生VC美白' + S1 + '<span class="nw">美容液' + QD + '</span>', ''], ['set-mask', '生VC<span class="nw">シートマスク</span>', '<b>2</b>枚'], ['set-toner', '化粧水ミニ', '<b>1</b>個<small>(18ml)</small>']],
      note: '※美顔器は1台です。' },
    { key: 'trial', code: 'y-101-p03', name: '生VC美白' + S1 + '美容液' + QD + ' お試しサイズ', off: ['50', '%'],
      s: J('2026-12-25T00:00'), e: T.jan8, lead: '新規購入者限定' }
  ];

  /* 対象商品。o = お得の内容(順に表示し、いま開催中か次に始まるものを出す)、m = お年玉シートマスク対象 */
  var C20 = { t: 'c20', s: T.ny, e: T.end };
  var DEAL20 = { t: 'deal', v: 20, s: T.dealS, e: T.dealE };
  var ITEMS = [
    ['10000000', '生VC美白' + S1 + '美容液' + QD + ' 1ml×28包', [{ t: 'c20', s: T.ny, e: T.c20b }, { t: 'c20', s: T.c20v, e: T.vcEnd, h: 1 }, { t: 'deal', v: 20, s: T.vcEnd, e: T.end }], 'vc'],
    ['yb-116-001', '生VA美容液' + QD + ' 1g×28包', [C20], 1],
    ['yb-125-001', '生AZ美容液 1g×28包', [C20], 1],
    ['yb-126-001', '生PDRN' + S2 + '美容液 1g×28包', [C20], 1],
    ['500-08', '選べる<span class="nw">楽天市場限定セット</span>', [C20], 1],
    ['10000007', '生VC美白' + S1 + '<span class="nw">クリーム' + QD + '</span> 30g', [C20], 1],
    ['ys-r186', '生VC美白' + S1 + '化粧水' + QD + '<span class="nw">＋リフィル2パック</span> <span class="nw">大容量セット</span>', [C20], 1],
    ['yb-115-001', '生VCホワイト<span class="nw">クリアフォーム 120g</span>', [C20], 1],
    ['yb-120-001', 'フュージョン<span class="nw">クレンジング 120ml</span>', [C20], 1],
    ['yb-117-001', '生VCホワイト乳液 75ml', [C20], 1],
    ['yb-113-001', '美白' + S1 + 'ハンドセラム' + QD + ' 35g', [C20], 1],
    ['yb-114-001', '生VCリップ美容液' + QD, [C20], 1],
    ['yb-118-001', 'VAリンクルアイセラム' + QD + ' 10ml', [C20], 1],
    ['yb-121-001', 'マルチスクエア<span class="nw">シートマスク</span>', [C20], 1],
    ['10000001', '美白' + S1 + 'シートマスク' + QD + ' 22ml×6枚', [C20], 1],
    ['yb-127-001', 'ピュアマスク <span class="nw">大容量ボックス</span><span class="nw">タイプ 28枚入り</span>', [C20], 1],
    ['ys-r129', 'ピュアマスク <span class="nw">7枚入り</span> <span class="nw">4袋/8袋セット</span>', [C20], 1],
    ['pokemon', 'ポケモンパッケージ <span class="nw">美容液 1ml×28包</span>', [C20], 0],
    ['toystory', 'トイ・ストーリー <span class="nw">コラボ</span> <span class="nw">美容液 1ml×28包</span>', [C20], 0],
    ['anayuki', 'アナと雪の女王 <span class="nw">コラボ</span> <span class="nw">美容液 1ml×28包</span>', [C20], 0],
    ['111-01', '生VC美白' + S1 + '化粧水' + QD + ' 120ml', [DEAL20], 0],
    ['112', '生VCトーンアップUV' + QD + ' 30g', [DEAL20], 0],
    ['yb-123-001', 'クッション<span class="nw">ファンデーション' + QD + '</span> <span class="nw">エアレス 15g</span>', [DEAL20], 0],
    ['yb-119-001', '飲むビタミンC <span class="nw">リポソーム</span>', [{ t: 'deal', v: 50, s: T.dealS, e: T.dealE }], 0]
  ];
  /* ▲ 編集箇所 ───────────────────────────────── */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* 確認用の時刻ずらし(?now=…) */
  var q = new URLSearchParams(location.search);
  var shift = 0;
  if (q.get('now')) { var p = J(q.get('now')); if (!isNaN(p)) shift = p - Date.now(); }
  var real = function () { return Date.now() + shift; };
  /* すべて終わったあと(1/15 10:00〜)は、終わる直前の内容のまま止める */
  var now = function () { return Math.min(real(), T.fukuEnd - 60000); };

  var WK = ['日', '月', '火', '水', '木', '金', '土'];
  var pad = function (n) { return String(n).padStart(2, '0'); };
  /* 日本時間で「1/1(金)0:00」。end=true なら1分前(9:59 表記) */
  function fmt(ms, end) {
    var d = new Date(ms - (end ? 60000 : 0) + 9 * 3600000);
    return '<span class="d">' + (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '</span><span class="w">(' + WK[d.getUTCDay()] + ')</span><span class="h">' + d.getUTCHours() + ':' + pad(d.getUTCMinutes()) + '</span>';
  }
  function span(s, e) { return '<span class="g">' + fmt(s) + '</span><span class="sep">〜</span><span class="g">' + fmt(e, true) + '</span>'; }
  /* 割引表示: 大きい数字の右に「%OFF」「クーポン※」の2段 */
  function off(num, unit) {
    return '<span class="off"><b>' + num + '</b><span class="off__r"><span class="off__u"><i class="' + (unit === '円' ? 'y' : 'p') + '">' + unit + '</i><i class="o">OFF</i></span><span class="off__c">クーポン<sup>※</sup></span></span></span>';
  }
  function state(s, e) {
    var t = now();
    if (s && t < s) return 'soon';
    if (e && t >= e) return 'end';
    return 'on';
  }
  function badge(s, e) {
    var st = state(s, e);
    if (st === 'soon') return '<p class="st st--soon">' + fmt(s) + ' スタート</p>';
    if (st === 'end') return '<p class="st st--end">終了しました</p>';
    return '<p class="st st--on">開催中</p>';
  }
  function btn(key, s, e) {
    var st = state(s, e);
    if (st === 'end') return '';
    var ok = !!LINKS[key]; /* 開始前でも獲得できる */
    return '<a class="btn btn--cp' + (ok ? '' : ' is-off') + '"' + (ok ? ' href="' + LINKS[key].replace(/&/g, '&amp;') + '" target="_blank" rel="noopener"' : ' aria-disabled="true"') + '>クーポンを獲得する</a>';
  }

  /* 20%OFFクーポン: 1/3まで①だけ。1/4からは②(VC美容液以外)と③(VC美容液のみ)の2つ */
  function c20Buttons() {
    if (now() < T.c20b) return btn('c20a', T.ny, T.c20b);
    if (now() >= T.end) return '';
    var vc = now() < T.vcEnd; /* VC美容液のクーポンがある間は上に出し、下を「その他」にする */
    return (vc ? '<div class="tk-sp"><a class="tk-vc" href="' + ITEM_URL + '10000000/" target="_blank" rel="noopener"><img src="images/10000000.webp?v=7" width="600" height="600" alt="生VC美白美容液"></a><p class="tk-for">生VC美白' + S1 + '美容液' + QD + 'に使える</p><p class="tk-for__dt">' + span(T.c20v, T.vcEnd) + '</p>' + btn('c20v', T.c20v, T.vcEnd) + '</div>' : '') +
      '<div class="tk-sp"><p class="tk-for">' + (vc ? 'その他' : '') + '対象商品に使える</p><p class="tk-for__dt">' + span(T.c20b, T.end) + '</p>' + btn('c20b', T.c20b, T.end) + '</div>';
  }

  /* ── 描画 ── */
  var mode = null, phase = null;
  function render() {
    var t = now();
    mode = t < T.ny ? 'cd' : 'ny';
    document.body.classList.toggle('is-cd', mode === 'cd');
    document.body.classList.toggle('is-ny', mode === 'ny');
    /* 1/4 0:00〜: おみくじの案内を消して福袋だけにする */
    document.body.classList.toggle('is-omkend', t >= T.omkEnd);
    document.dispatchEvent(new CustomEvent('yunth:mode', { detail: mode }));
    document.title = real() >= T.fukuEnd ? 'Yunth｜キャンペーンは終了しました' : mode === 'cd' ? 'Yunth 2026 COUNTDOWN｜年末年始のお得' : 'Yunth 2027 HAPPY NEW YEAR｜新年のお得';

    $$('[data-off]').forEach(function (el) { var a = el.dataset.off.split(','); el.innerHTML = off(a[0], a[1]); });
    $$('[data-period="cd"]').forEach(function (el) { el.innerHTML = span(T.cdStart, T.ny); });
    $$('[data-period="ny"]').forEach(function (el) { el.innerHTML = span(T.ny, T.end); });
    $$('[data-period="gift"]').forEach(function (el) { el.innerHTML = span(T.ny, T.end); });
    $$('[data-period="omk"]').forEach(function (el) { el.innerHTML = span(T.ny, T.omkEnd); });
    $('[data-gift-pre]').textContent = mode === 'cd' ? '1/1 0:00 から' : 'お正月だけの';

    /* FVのおみくじ案内は 1/3 23:59 で消す */
    $$('.fv-omk').forEach(function (el) { el.hidden = t >= T.omkEnd; });

    /* おみくじの期間: 開催中の行に印 */
    $$('.omk-pd [data-s]').forEach(function (r) {
      var st = state(J(r.dataset.s), J(r.dataset.e));
      r.className = 'is-' + st;
    });

    /* 終わった施策は表示から外す: data-until="end" なら T.end で消える */
    $$('[data-until]').forEach(function (el) { el.hidden = t >= T[el.dataset.until]; });
    $('[data-coupon="c20"]').hidden = t >= T.end;
    /* 福袋クーポンも終わったら、福袋クーポンの上に「キャンペーンは終了しました」の帯を重ねる(クーポンのボタンは消す) */
    var fin = real() >= T.fukuEnd;
    document.body.classList.toggle('is-fin', fin);
    $$('[data-fin]').forEach(function (el) { el.hidden = !fin; });
    /* クーポン欄が終わったら(1/8〜)、クーポンボタンは福袋へ */
    $$('[data-cp-link]').forEach(function (a) { a.setAttribute('href', t >= T.jan8 ? '#omikuji' : '#coupon'); });

    /* メインの20%OFFクーポン */
    $('[data-coupon="c20"]').innerHTML =
      '<div class="tk-top">' + badge(T.ny, T.end) +
        (t >= T.c20b && t < T.end ? '' : '<p class="tk-lb">対象商品に使える</p>') + /* 1/4からは下のボタンごとに書く */
        '<p class="tk-v">' + off('20', '%') + '</p>' +
      '</div><div class="tk-bot">' +
        /* 期間はクーポンごと: 1/3まで①、1/4からは②③それぞれのボタンの上に出す */
        (t < T.c20b ? '<p class="tk-dt">' + span(T.ny, T.c20b) + '</p>' +
          '<p class="cp-next">1/4(月)からも20%OFFクーポンを<span class="nw">お使いいただけます。</span><br><span class="nw">生VC美白' + S1 + '美容液' + QD + '：</span><span class="nw">1/4(月)0:00〜1/5(火)9:59</span><br><span class="nw">その他の対象商品：</span><span class="nw">1/4(月)0:00〜1/6(水)9:59</span></p>' : '') + NOTE + c20Buttons() +
      '</div>';

    /* 生VC美白美容液のお年玉が終わったら(1/5 10:00〜)、その案内文も消す */
    $$('[data-vc-until]').forEach(function (el) { el.hidden = t >= T.vcEnd; });

    /* 「開運おみくじ付福袋」はおみくじ終了後(1/4〜)は出さない */
    $$('.omk-cap').forEach(function (el) { el.hidden = now() >= T.omkEnd; });

    /* 個別クーポン */
    var card = function (c) {
      var key = c.key, s = c.s, e = c.e;
      if (c.split) { if (t < c.split) e = c.split; else { s = c.split; key += '2'; } }
      return '<div class="tk tk--item' + (c.set || c.key === 'trial' ? ' tk--wide' : '') + ' tk--' + c.key + '"' + (c.key === 'trial' ? ' id="trial"' : '') + '>' +
        '<a class="tk-img" href="' + ITEM_URL + c.code + '/" target="_blank" rel="noopener"><img src="images/' + c.code + '.webp?v=7" width="600" height="600" alt="" loading="lazy"></a>' +
        '<div class="tk-r">' +
          (c.lead && state(s, e) !== 'end' ? '<p class="st st--on">' + c.lead + '</p>' : badge(s, e)) +
          '<p class="tk-nm"><a href="' + ITEM_URL + c.code + '/" target="_blank" rel="noopener">' + c.name + '</a></p>' +
          (c.price || '<p class="tk-v">' + off(c.off[0], c.off[1]) + '</p>') +
          '<p class="tk-dt">' + span(s, e) + '</p>' +
          (c.next && t < c.split ? '<p class="cp-next">' + c.next + '</p>' : '') +
(c.set ? '</div><div class="tk-set"><p class="tk-set__h">特別セット</p><ul>' + c.set.map(function (x) {
            return '<li><img src="images/' + x[0] + '.webp?v=1" width="480" height="400" alt="" loading="lazy"><span>' + x[1] + '</span>' + (x[2] ? '<em>' + x[2] + '</em>' : '') + '</li>';
          }).join('') + '</ul>' : c.key === 'trial' ? '</div><div class="tk-set">' : '') +
          (c.plus && !(c.plusEnd && now() >= c.plusEnd) ? '<p class="tk-plus">' + c.plus + '</p>' : '') +
          (c.note ? '<p class="tk-note">' + c.note + '</p>' : '') + NOTE +
          btn(key, s, e) +
          (c.key === 'fuku' ? '<p class="tk-more"><a href="' + ITEM_URL + c.code + '/" target="_blank" rel="noopener">福袋の商品ページを見る</a></p>' : '') +
        '</div></div>';
    };
    $$('.is-new').forEach(function (el) { el.hidden = t >= T.jan8; }); /* メニューの50%OFFも一緒に終了 */
    /* 福袋はおみくじと同じ欄([data-fuku])に出す。その欄がないページでは一覧に含める */
    var fk = $('[data-fuku]'), isF = function (c) { return c.key === 'fuku'; };
    var onSale = COUPONS.filter(function (c) { return state(c.s, c.e) !== 'end'; });
    if (fk) fk.innerHTML = onSale.filter(isF).map(card).join('');
    $('[data-coupons]').innerHTML = onSale.filter(function (c) { return !(fk && isF(c)); }).map(card).join('');

    /* 対象商品。施策が終わった商品は一覧から外す(「終了しました」だと商品の販売終了に見えるため) */
    var live = function (it) { return it[2].filter(function (x) { return state(x.s, x.e) !== 'end'; }); };
    var shown = ITEMS.filter(function (it) { return live(it).length; });
    $('#items').hidden = !shown.length;
    $$('a[href="#items"]').forEach(function (a) { a.parentNode.hidden = !shown.length; });
    $('[data-items]').innerHTML = shown.map(function (it) {
      var o = live(it)[0];
      var sd = new Date(o.s + 9 * 3600000), soon = state(o.s, o.e) === 'soon' ? '<small>' + (sd.getUTCMonth() + 1) + '/' + sd.getUTCDate() + (o.h ? ' ' + sd.getUTCHours() + ':' + pad(sd.getUTCMinutes()) : '') + 'から</small>' : '';
      var big = function (n, r1, r2) { return '<span class="off"><b>' + n + '</b><span class="off__r"><span class="off__u"><i class="p">' + r1 + '</i></span><span class="off__c">' + r2 + '</span></span></span>'; };
      var lb = o.t === 'c20' ? big(20, '%OFF', 'クーポン')
        : '<small class="dl">楽天スーパーDEAL</small>' + big(o.v, '%', '還元').replace('<span class="off">', '<span class="off off--pt"><span class="off__pt">ポイント</span>');
      var of = '<span class="it-of' + (soon ? ' is-soon' : '') + '">' + soon + lb + '</span>';
      var mk = it[3] && state(T.ny, it[3] === 'vc' ? T.vcEnd : T.end) !== 'end' ? '<span class="mk">お年玉</span>' : '';
      return '<a class="it" href="' + ITEM_URL + it[0] + '/" target="_blank" rel="noopener">' +
        '<span class="it-img"><img src="images/' + it[0] + '.webp?v=7" width="600" height="600" alt="" loading="lazy">' + mk + '</span>' +
        of + '<span class="it-nm">' + it[1].replace(/ ([^ <>]*\d[^ <>]*)$/, ' <span class="nw">$1</span>') + '</span></a>';
    }).join('');
  }

  /* ── カウントダウン(1秒ごと) ── */
  function tick() {
    var t = now();
    var ph = Object.keys(T).filter(function (k) { return real() >= T[k]; }).length;
    if (ph !== phase) { phase = ph; render(); }
    var target = mode === 'cd' ? T.ny : T.end;
    var lb = mode === 'cd' ? '2027年まで あと' : '年始セール終了まで あと';
    var left = target - t;
    var over = left <= 0;
    document.body.classList.toggle('is-over', mode === 'ny' && over);
    if (over) left = 0;
    var d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
    var cells = [[d, '日'], [pad(h), '時間'], [pad(m), '分'], [pad(s), '秒']];
    $$('[data-cd-t]').forEach(function (el) {
      if (!el.children.length) el.innerHTML = cells.map(function () { return '<span class="pk"><b></b><small></small></span>'; }).join('');
      cells.forEach(function (c, i) {
        var b = el.children[i].children[0];
        if (b.textContent !== String(c[0])) b.textContent = c[0];
        el.children[i].children[1].textContent = c[1];
      });
    });
    $$('[data-cd-lb]').forEach(function (el) { 
      var tx = over ? '20%OFFクーポンは終了しました' : lb;
      if (el.textContent !== tx) el.innerHTML = tx.replace(/\d+%?(OFF)?/g, '<span class="lb-n">$&</span>');
    });
    $$('[data-cd-mini]').forEach(function (el) { el.textContent = over ? '' : d + '日 ' + pad(h) + ':' + pad(m) + ':' + pad(s); });
  }

  /* おみくじの羊: 見えたら大吉→中吉→小吉→福来る賞の順に1回だけ出る */
  var sheep = $('.omk-sheep');
  if (sheep && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sheep.classList.add('is-wait');
    var io = new IntersectionObserver(function (en) {
      if (!en.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      sheep.classList.add('is-pop');
    }, { threshold: 0.45 });
    io.observe(sheep);
  }

  /* 上部の固定ロゴ: FVのロゴが画面から出たら表示(スマホ・タブレット) */
  function topbar() {
    var l = $$('.fv-logo').filter(function (e) { return e.offsetHeight; })[0];
    document.body.classList.toggle('is-top', !!l && l.getBoundingClientRect().bottom < 8);
  }
  addEventListener('scroll', topbar, { passive: true });
  addEventListener('resize', topbar);

  render();
  tick();
  topbar();
  setInterval(tick, 1000);
  /* 期間の切り替わり(クーポン開始・終了)を反映 */
  setInterval(render, 60000);
})();
