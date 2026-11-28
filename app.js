'use strict';
/* 名前順位変換ジョークサイト — 変換ロジック + UI
   純粋ロジック部分は Node テストからも呼べるよう export してある。 */

var COUNTRIES = {
  us: { label: 'アメリカ', en: 'UNITED STATES', file: 'us' },
  uk: { label: 'イギリス', en: 'UNITED KINGDOM', file: 'uk' },
  fr: { label: 'フランス', en: 'FRANCE', file: 'fr' }
};

/* ---------- 純粋ロジック ---------- */

// [{rank, name}, ...] -> Map(name -> rank)
function buildRankMap(list) {
  var m = new Map();
  (list || []).forEach(function (e) {
    if (e && e.name != null && !m.has(e.name)) m.set(e.name, e.rank);
  });
  return m;
}

// 「珍しい名前群」: 301位以降。リストが短い場合は下位40%。
function rarePool(list) {
  if (!list || !list.length) return [];
  if (list.length > 300) return list.slice(300);
  return list.slice(Math.floor(list.length * 0.6));
}

function pickRandom(pool, rng) {
  if (!pool.length) return null;
  var r = (typeof rng === 'function') ? rng() : Math.random();
  return pool[Math.floor(r * pool.length) % pool.length];
}

/*
 * 1件分の変換。
 * jpRank: 日本側順位（圏外なら null）
 * targetList: 変換先リスト [{rank, name}]
 * 戻り値: { name, rank, mode: 'rank'|'random'|'overflow'|'none' }
 *   rank  … そのまま同順位変換
 *   random… 日本側が圏外なので珍しい群からランダム
 *   overflow… 日本側順位が変換先リストの深さを超えたので珍しい群からランダム
 */
function convertPart(jpRank, targetList, rng) {
  if (!targetList || !targetList.length) return { name: null, rank: null, mode: 'none' };
  if (jpRank == null) {
    var p1 = pickRandom(rarePool(targetList), rng);
    return { name: p1.name, rank: p1.rank, mode: 'random' };
  }
  if (jpRank >= 1 && jpRank <= targetList.length) {
    var hit = targetList[jpRank - 1];
    // rank フィールドと配列順が一致している前提だが、念のため rank で引く
    var byRank = null;
    for (var i = 0; i < targetList.length; i++) {
      if (targetList[i].rank === jpRank) { byRank = targetList[i]; break; }
    }
    var e = byRank || hit;
    return { name: e.name, rank: e.rank, mode: 'rank' };
  }
  var p2 = pickRandom(rarePool(targetList), rng);
  return { name: p2.name, rank: p2.rank, mode: 'overflow' };
}

/* ---------- 顔プール（事前生成した架空の顔写真） ---------- */
// site/faces/{country}/{sex}/001.jpg 〜 100.jpg（各フォルダに manifest.json）
var FACE_POOL_SIZE = 100;

function faceFileName(i) {
  return ('00' + i).slice(-3) + '.jpg';
}

function facePath(country, sex, i) {
  return 'faces/' + country + '/' + sex + '/' + faceFileName(i);
}

// 1..count の一様ランダムなインデックス
function pickFaceIndex(count, rng) {
  var n = (count && count > 0) ? count : FACE_POOL_SIZE;
  var r = (typeof rng === 'function') ? rng() : Math.random();
  return 1 + (Math.floor(r * n) % n);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COUNTRIES: COUNTRIES, buildRankMap: buildRankMap, rarePool: rarePool, pickRandom: pickRandom, convertPart: convertPart, FACE_POOL_SIZE: FACE_POOL_SIZE, faceFileName: faceFileName, facePath: facePath, pickFaceIndex: pickFaceIndex };
}

/* ---------- ブラウザ側 ---------- */
if (typeof document !== 'undefined') {
  init();
}

function init() {
  var state = {
    jpSurnames: null,      // Map
    jpGiven: null,         // { male: Map, female: Map }
    jpReady: false,
    targetCache: {},       // country -> { surnames: [], given: {male:[],female:[]} }
    faceCountCache: {},    // 'us/male' -> Promise<count>
    lastInput: null,
    lastResult: null
  };

  var $ = function (id) { return document.getElementById(id); };
  var statusEl = $('dataStatus');
  var convertBtn = $('convertBtn');
  var rerollBtn = $('rerollBtn');
  var shareBtn = $('shareBtn');
  var downloadBtn = $('downloadBtn');
  var msgEl = $('formMsg');

  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> ' + r.status);
      return r.json();
    });
  }

  // 日本側データ（未着の場合は graceful に「準備中」表示）
  Promise.all([
    fetchJson('data/jp_surnames.json'),
    fetchJson('data/jp_given_alltime.json')
  ]).then(function (res) {
    state.jpSurnames = buildRankMap(res[0]);
    state.jpGiven = {
      male: buildRankMap(res[1].male || []),
      female: buildRankMap(res[1].female || [])
    };
    state.jpReady = true;
    statusEl.textContent = 'データ読み込み完了（日本の苗字 ' + state.jpSurnames.size +
      ' 件／下の名前 男 ' + state.jpGiven.male.size + ' 件・女 ' + state.jpGiven.female.size + ' 件）';
    statusEl.className = 'status ok';
    convertBtn.disabled = false;
  }).catch(function () {
    state.jpReady = false;
    statusEl.textContent = '日本側データは準備中です。データが届き次第、変換できるようになります。';
    statusEl.className = 'status preparing';
    convertBtn.disabled = true;
  });

  function loadTarget(country) {
    if (state.targetCache[country]) return Promise.resolve(state.targetCache[country]);
    var f = COUNTRIES[country].file;
    return Promise.all([
      fetchJson('data/' + f + '_surnames.json'),
      fetchJson('data/' + f + '_given_alltime.json')
    ]).then(function (res) {
      var t = { surnames: res[0], given: res[1] };
      state.targetCache[country] = t;
      return t;
    });
  }

  // 顔プールからランダムに1枚選び、data URI 化して返す。
  // SVGを画像化（PNG化）すると外部参照の画像は読み込まれないため、
  // data URI で埋め込める形にする。失敗時は null（プレースホルダ表示）。
  function loadFace(country, sex) {
    var key = country + '/' + sex;
    if (!state.faceCountCache[key]) {
      state.faceCountCache[key] = fetchJson('faces/' + key + '/manifest.json')
        .then(function (m) { return (m && m.count) ? m.count : FACE_POOL_SIZE; })
        .catch(function () { return FACE_POOL_SIZE; });
    }
    return state.faceCountCache[key].then(function (count) {
      var idx = pickFaceIndex(count);
      var path = facePath(country, sex, idx);
      // 公開版（GitHub Pages）は顔を Base64 テキスト (NNN.b64) で配信する。
      // まず .b64 を試し、無ければ通常の JPEG を読みに行く。
      return fetch(path.replace(/\.jpg$/, '.b64')).then(function (r) {
        if (!r.ok) throw new Error('face b64 -> ' + r.status);
        return r.text();
      }).then(function (b64) {
        return { dataUri: 'data:image/jpeg;base64,' + b64.trim(), path: path, index: idx };
      }).catch(function () {
        return fetch(path).then(function (r) {
          if (!r.ok) throw new Error(path + ' -> ' + r.status);
          return r.blob();
        }).then(function (blob) {
          return new Promise(function (resolve, reject) {
            var fr = new FileReader();
            fr.onload = function () { resolve({ dataUri: fr.result, path: path, index: idx }); };
            fr.onerror = function () { reject(new Error('FileReader failed')); };
            fr.readAsDataURL(blob);
          });
        });
      });
    }).catch(function () { return null; });
  }

  function todayStr() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
  }

  function doConvert(isReroll) {
    msgEl.textContent = '';
    var surname = $('surname').value.trim();
    var given = $('given').value.trim();
    var sex = document.querySelector('input[name="sex"]:checked').value;
    var country = document.querySelector('input[name="country"]:checked').value;
    if (!surname || !given) {
      msgEl.textContent = '苗字と下の名前の両方を入れてください。';
      return;
    }
    if (!state.jpReady) {
      msgEl.textContent = '日本側データがまだ届いていないので変換できません。';
      return;
    }
    loadTarget(country).then(function (t) {
      var jpSurnameRank = state.jpSurnames.has(surname) ? state.jpSurnames.get(surname) : null;
      var jpGivenRank = state.jpGiven[sex].has(given) ? state.jpGiven[sex].get(given) : null;
      var s = convertPart(jpSurnameRank, t.surnames);
      var g = convertPart(jpGivenRank, t.given[sex]);
      var result = {
        surnameIn: surname, givenIn: given, sex: sex, country: country,
        jpSurnameRank: jpSurnameRank, jpGivenRank: jpGivenRank,
        surnameOut: s, givenOut: g, date: todayStr()
      };
      state.lastInput = { surname: surname, given: given, sex: sex, country: country };
      state.lastResult = result;
      loadFace(country, sex).then(function (face) {
        result.faceDataUri = face ? face.dataUri : null;
        result.facePath = face ? face.path : null;
        renderCard(result);
        var hasRandom = (s.mode !== 'rank' || g.mode !== 'rank');
        rerollBtn.style.display = hasRandom ? '' : 'none';
        $('resultTools').style.display = '';
        $('cardWrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }).catch(function () {
      msgEl.textContent = '変換先データの読み込みに失敗しました。';
    });
  }

  convertBtn.addEventListener('click', function () { doConvert(false); });
  rerollBtn.addEventListener('click', function () { doConvert(true); });

  /* ---------- カード描画（SVG直描き） ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function basisLine(kind, inputName, jpRank, out, countryLabel, alltime) {
    if (out.mode === 'rank') {
      return kind + '：' + inputName + '（日本 ' + (alltime ? '歴代' : '') + jpRank + '位）→ ' +
        countryLabel + ' ' + (alltime ? '歴代' : '') + out.rank + '位「' + out.name + '」';
    }
    if (out.mode === 'overflow') {
      return kind + '：' + inputName + '（日本 ' + (alltime ? '歴代' : '') + jpRank + '位）は ' + countryLabel +
        'のリストより深いため、珍しい名前群からランダムで「' + out.name + '」';
    }
    return kind + '：' + inputName + '（日本のランキング圏外）→ 珍しい名前群からランダムで「' + out.name + '」';
  }

  function renderCard(r) {
    var c = COUNTRIES[r.country];
    var fullName = (r.givenOut.name + ' ' + r.surnameOut.name).toUpperCase();
    var sexLabel = r.sex === 'male' ? '男（M）' : '女（F）';
    var cardNo = r.surnameOut.mode === 'rank'
      ? 'RANK-' + ('0000' + r.jpSurnameRank).slice(-4)
      : 'RANK-RARE';
    var line1 = basisLine('苗字', r.surnameIn, r.jpSurnameRank, r.surnameOut, c.label, false);
    var line2 = basisLine('名前', r.givenIn, r.jpGivenRank, r.givenOut, c.label, true);

    // オリジナルの花マーク（実在の紋章の複製ではない）
    var petals = '';
    for (var i = 0; i < 8; i++) {
      petals += '<ellipse cx="0" cy="-11" rx="5" ry="11" transform="rotate(' + (i * 45) + ')"/>';
    }

    // 顔写真: data URI があれば埋め込み（PNG化でも欠けない）、無ければプレースホルダ
    var photoBlock;
    if (r.faceDataUri) {
      photoBlock =
        '<image href="' + r.faceDataUri + '" xlink:href="' + r.faceDataUri + '" x="28" y="92" width="120" height="152" preserveAspectRatio="xMidYMid slice" clip-path="url(#photoClip)"/>' +
        '<rect x="28" y="92" width="120" height="152" rx="8" fill="none" stroke="#9fd3f2" stroke-width="1.5"/>';
    } else {
      photoBlock =
        '<rect x="28" y="92" width="120" height="152" rx="8" fill="#e3f4fd" stroke="#9fd3f2" stroke-width="1.5"/>' +
        '<circle cx="88" cy="148" r="25" fill="#a9d6f2"/>' +
        '<path d="M50 244 C50 208 68 198 88 198 C108 198 126 208 126 244 Z" fill="#a9d6f2"/>' +
        '<text x="88" y="236" font-size="8.5" fill="#5b8db0" text-anchor="middle">PHOTO</text>';
    }

    var svg =
    '<svg id="cardSvg" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 680 420" role="img" aria-label="変換結果カード">' +
      '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#f2fbff"/><stop offset="1" stop-color="#d3efff"/>' +
      '</linearGradient>' +
      '<clipPath id="photoClip"><rect x="28" y="92" width="120" height="152" rx="8"/></clipPath></defs>' +
      '<rect x="4" y="4" width="672" height="412" rx="18" fill="url(#bg)" stroke="#6db9e8" stroke-width="2.5"/>' +
      // ヘッダー
      '<path d="M4 22 a18 18 0 0 1 18 -18 h636 a18 18 0 0 1 18 18 v46 H4 Z" fill="#3f9fd8"/>' +
      '<g transform="translate(38,34)" fill="#ffffff" opacity="0.95">' + petals + '<circle r="4.5" fill="#3f9fd8"/></g>' +
      '<text x="66" y="30" font-size="19" font-weight="bold" fill="#ffffff">世界名前変換局</text>' +
      '<text x="66" y="50" font-size="9.5" letter-spacing="2" fill="#dff3ff">WORLD NAME RANK OFFICE</text>' +
      '<text x="652" y="30" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="end">' + esc(c.label) + '版 パスポート風カード</text>' +
      '<text x="652" y="50" font-size="9" letter-spacing="1.5" fill="#dff3ff" text-anchor="end">PASSPORT-STYLE NAME CARD</text>' +
      // 顔写真（プールからランダム表示／取得失敗時はプレースホルダ）
      photoBlock +
      // 氏名
      '<text x="168" y="108" font-size="10.5" letter-spacing="2" fill="#5b8db0">氏名 / NAME</text>' +
      '<text id="fullNameText" x="168" y="150" font-size="40" font-weight="bold" fill="#123a52" letter-spacing="0.5">' + esc(fullName) + '</text>' +
      '<line x1="168" y1="166" x2="652" y2="166" stroke="#bfe6fa" stroke-width="1.5"/>' +
      // 項目
      field(168, 186, '国籍 / NATIONALITY', c.label + '（' + c.en + '）') +
      field(400, 186, '性別 / SEX', sexLabel) +
      field(168, 238, '発行日 / DATE OF ISSUE', r.date) +
      field(400, 238, '有効期限 / EXPIRY', '一生有効（LIFETIME）') +
      field(168, 290, '発行機関 / AUTHORITY', '世界名前変換局') +
      field(400, 290, 'カード番号 / CARD No.', cardNo) +
      // 根拠
      '<rect x="28" y="318" width="624" height="52" rx="10" fill="#ffffff" opacity="0.7" stroke="#bfe6fa"/>' +
      '<text x="42" y="340" font-size="12.5" fill="#24506b">' + esc(line1) + '</text>' +
      '<text x="42" y="360" font-size="12.5" fill="#24506b">' + esc(line2) + '</text>' +
      // ハンコ
      '<g transform="translate(586,262) rotate(-14)" opacity="0.92">' +
        '<circle r="52" fill="none" stroke="#d23c2a" stroke-width="3"/>' +
        '<circle r="43" fill="none" stroke="#d23c2a" stroke-width="1.2"/>' +
        '<text y="-24" font-size="8.5" fill="#d23c2a" text-anchor="middle">世界名前変換局</text>' +
        '<text y="0" font-size="17" font-weight="bold" fill="#d23c2a" text-anchor="middle">順位</text>' +
        '<text y="20" font-size="17" font-weight="bold" fill="#d23c2a" text-anchor="middle">変換済</text>' +
        '<text y="36" font-size="8.5" fill="#d23c2a" text-anchor="middle">' + r.date + '</text>' +
      '</g>' +
      // フッター（免責）
      '<text x="340" y="398" font-size="11.5" font-weight="bold" fill="#c0392b" text-anchor="middle">PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT（本物の身分証ではありません）</text>' +
    '</svg>';

    $('cardWrap').innerHTML = svg;
    fitName();
  }

  function field(x, y, label, value) {
    return '<text x="' + x + '" y="' + y + '" font-size="9.5" letter-spacing="1.5" fill="#5b8db0">' + esc(label) + '</text>' +
      '<text x="' + x + '" y="' + (y + 19) + '" font-size="14.5" font-weight="bold" fill="#1d4e68">' + esc(value) + '</text>';
  }

  function fitName() {
    var el = document.getElementById('fullNameText');
    if (!el) return;
    var max = 480, size = 40;
    el.setAttribute('font-size', size);
    // SVGTextContentElement.getComputedTextLength はブラウザ依存だが主要環境で動作
    try {
      while (el.getComputedTextLength() > max && size > 16) {
        size -= 2;
        el.setAttribute('font-size', size);
      }
    } catch (e) { /* 測れない環境ではそのまま */ }
  }

  /* ---------- PNG化・共有 ---------- */
  function cardToPngBlob() {
    return new Promise(function (resolve, reject) {
      var svgEl = document.getElementById('cardSvg');
      if (!svgEl) { reject(new Error('no card')); return; }
      var xml = new XMLSerializer().serializeToString(svgEl);
      var blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        var scale = 2;
        var canvas = document.createElement('canvas');
        canvas.width = 680 * scale;
        canvas.height = 420 * scale;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error('toBlob failed')); }, 'image/png');
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('svg load failed')); };
      img.src = url;
    });
  }

  function fileName() {
    var r = state.lastResult;
    return r ? ('name-card-' + r.country + '.png') : 'name-card.png';
  }

  downloadBtn.addEventListener('click', function () {
    cardToPngBlob().then(function (b) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = fileName();
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }).catch(function () { msgEl.textContent = '画像の作成に失敗しました。'; });
  });

  shareBtn.addEventListener('click', function () {
    cardToPngBlob().then(function (b) {
      var file = new File([b], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'わたしの' + '外国版の名前' }).catch(function () {});
      } else {
        // フォールバック: ダウンロード
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = fileName();
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }
    }).catch(function () { msgEl.textContent = '画像の作成に失敗しました。'; });
  });
}
