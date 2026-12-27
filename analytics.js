/*
 * BANDBOX LP の計測（アクセス解析とフォームへの型の引き継ぎ）
 *
 * 1) 営業メールのリンクに付いた印（utm_campaign。例: t01a = テスト①のA）を、
 *    Tally フォームへのリンクに ab=印 として引き継ぐ。
 *    送った日・送る枠の印（utm_content。例: 0105-s1）も ct=印 として引き継ぐ。
 *    → Tally の回答に「どの型・どの枠のメールから来たか」が残る（Tally側に隠し項目 ab と ct を作る）。
 * 2) GA_ID に測定ID（G-から始まる）が入っているときだけ、Googleアナリティクスを読み込む。
 *    空のままなら何も送信しない。
 *
 * 宛先を特定する情報は扱わない。印は型・送信日・枠ごとで、宛先ごとではない。
 */
(function () {
  'use strict';

  var GA_ID = ''; // 例: 'G-XXXXXXXXXX'

  // --- 印の取り出し（英数字・ハイフン・アンダースコア、40文字まで） ---
  function mark(name) {
    var v = '';
    try {
      v = new URLSearchParams(window.location.search).get(name) || '';
    } catch (e) {}
    return /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : '';
  }
  var campaign = mark('utm_campaign');
  var content = mark('utm_content');

  // --- 1) Tally へのリンクに印を引き継ぐ ---
  if (campaign || content) {
    var links = document.querySelectorAll('a[href^="https://tally.so/"]');
    for (var i = 0; i < links.length; i++) {
      try {
        var u = new URL(links[i].href);
        if (campaign) u.searchParams.set('ab', campaign);
        if (content) u.searchParams.set('ct', content);
        links[i].href = u.toString();
      } catch (e) {}
    }
  }

  // --- 2) Googleアナリティクス ---
  if (/^G-[A-Z0-9]{6,}$/.test(GA_ID)) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // 少ない件数でも数字が伏せられにくいよう、Googleシグナルは使わない
    window.gtag('config', GA_ID, { allow_google_signals: false });
  }
})();
