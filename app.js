'use strict';
/* 名前順位変換ジョークサイト — 変換ロジック + UI（多言語対応・国別カードデザイン）
   純粋ロジック部分は Node テストからも呼べるよう export してある。 */

var COUNTRIES = {
  jp: { label: '日本', file: 'jp', order: 'familyFirst' },
  us: { label: 'アメリカ', file: 'us', order: 'givenFirst' },
  uk: { label: 'イギリス', file: 'uk', order: 'givenFirst' },
  fr: { label: 'フランス', file: 'fr', order: 'givenFirst' },
  cn: { label: '中国', file: 'cn', order: 'familyFirst' },
  kr: { label: '韓国', file: 'kr', order: 'familyFirst' }
};
var COUNTRY_ORDER = ['jp', 'us', 'uk', 'fr', 'cn', 'kr'];

var SITE_URL = 'https://tekkamakiman.github.io/namae-passport/';

var TITLE_FONT = "'Cinzel','Kaisei Tokumin','Shippori Mincho','Noto Serif CJK JP','Noto Serif SC','Noto Serif KR','Hiragino Mincho ProN','Yu Mincho',serif";
var KAISEI = "'Kaisei Tokumin','Shippori Mincho','Noto Serif CJK JP','Noto Serif SC','Noto Serif KR','Hiragino Mincho ProN','Yu Mincho',serif";
var LABEL_FONT = "'Barlow Condensed','BIZ UDPGothic','Noto Sans JP','Noto Sans SC','Noto Sans KR','Hiragino Sans',sans-serif";
var VALUE_FONT = "'Courier Prime','Shippori Mincho','Noto Serif CJK JP','Noto Serif SC','Noto Serif KR','Hiragino Mincho ProN','Yu Mincho',monospace";
var SERIF_CJK = "'Shippori Mincho','Noto Serif CJK JP','Noto Serif SC','Noto Serif KR','Hiragino Mincho ProN','Yu Mincho',serif";
var STAMP_RED = '#c93a2b';

/* ---------- UI多言語辞書 ---------- */
var COUNTRY_NAMES = {
  ja: { jp: '日本', us: 'アメリカ', uk: 'イギリス', fr: 'フランス', cn: '中国', kr: '韓国' },
  en: { jp: 'Japan', us: 'United States', uk: 'United Kingdom', fr: 'France', cn: 'China', kr: 'South Korea' },
  fr: { jp: 'Japon', us: 'États-Unis', uk: 'Royaume-Uni', fr: 'France', cn: 'Chine', kr: 'Corée du Sud' },
  zh: { jp: '日本', us: '美国', uk: '英国', fr: '法国', cn: '中国', kr: '韩国' },
  ko: { jp: '일본', us: '미국', uk: '영국', fr: '프랑스', cn: '중국', kr: '한국' }
};

var I18N = {
  ja: {
    htmlLang: 'ja',
    title: 'なまえパスポート',
    h1: 'なまえパスポート',
    tagline: 'あなたの名前、外国だと「何位の名前」？<br>苗字と下の名前を、日本での人気順位 → 行き先の国の同じ順位の名前に変換します。',
    langLabel: '言語',
    statusLoading: 'データを読み込んでいます…',
    statusReady: function (a, b, c) { return 'データ読み込み完了（日本の苗字 ' + a + ' 件／下の名前 男 ' + b + ' 件・女 ' + c + ' 件）'; },
    statusPreparing: '日本側データは準備中です。データが届き次第、変換できるようになります。',
    surnameLabel: '苗字（漢字）', givenLabel: '下の名前（漢字）',
    surnamePh: '例：佐藤', givenPh: '例：太郎',
    sexLabel: '性別', sexMale: '男', sexFemale: '女',
    countryLabel: '変換先の国', convertBtn: '変換する',
    cardPlaceholder: 'ここにパスポート風カードが出ます',
    rerollBtn: '珍しい名前を再抽選', saveBtn: '画像を保存',
    shareXBtn: 'Xでシェア', shareThreadsBtn: 'Threadsでシェア', shareLineBtn: 'LINEでシェア',
    shareImgBtn: '画像つきでシェア',
    shareImgHint: '画像を保存しました。投稿するときに添付してね',
    saveHint: '画像を長押しして「写真に追加」してください', saveClose: '閉じる',
    animInquiry: '照会中…', animChecking: '順位を確認中…', animPrinting: '印字中…', animIssued: '発行しました。', animRerolling: '再抽選中…', animRerolled: '再抽選しました。',
    snsText: function (origName, countryName, fullName) { return origName + '、' + countryName + 'だと『' + fullName + '』になるらしい。名前の人気順位そのままで変換するジョークサイト。あなたの名前だとどうなる？'; },
    msgNeedBoth: '苗字と下の名前の両方を入れてください。',
    msgNotReady: '日本側データがまだ届いていないので変換できません。',
    msgLoadFailed: '変換先データの読み込みに失敗しました。',
    msgPngFailed: '画像の作成に失敗しました。',
    aboutTitle: 'しくみ',
    about1: '苗字：日本の苗字ランキングの順位 → 変換先の国の同じ順位の苗字。',
    about2: '下の名前：日本の歴代ランキング（1912年〜のデータを全部プールしたオールタイム集計）の順位 → 変換先の国の歴代同じ順位の名前。',
    about3: 'ランキングに無い珍しい名前は、その国の「珍しい名前群」からランダムで出します（再抽選できます）。',
    about4: '中国・韓国のデータは公表資料の範囲です（中国の苗字は公安部公表の102件、韓国の下の名前は大法院の年次トップ20を2008〜2025年分プールした集計）。日本の順位がその深さを超える場合は、珍しい名前群からのランダムになります。中国は簡体字・姓名順、韓国はハングル・姓名順で表示します。',
    aboutNote: 'このカードはジョーク用のパロディです。本物のパスポート・身分証ではありません（PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT）。顔写真は、AI生成の架空の人物の顔からランダムで表示しています（実在の人物ではありません）。',
    footer: '世界名前変換局 World Name Rank Office（架空の機関です）',
    basis: {
      surname: '苗字', given: '名前',
      rank: function (kind, input, jpRank, country, outRank, outName, alltime) {
        return kind + '：' + input + '（日本 ' + (alltime ? '歴代' : '') + jpRank + '位）→ ' + country + ' ' + (alltime ? '歴代' : '') + outRank + '位「' + outName + '」';
      },
      random: function (kind, input, outName) {
        return kind + '：' + input + '（日本のランキング圏外）→ 珍しい名前群からランダムで「' + outName + '」';
      },
      overflow: function (kind, input, jpRank, country, outName, alltime) {
        return kind + '：' + input + '（日本 ' + (alltime ? '歴代' : '') + jpRank + '位）は ' + country + 'のリストより深いため、珍しい名前群からランダムで「' + outName + '」';
      },
      selfRank: function (kind, input, jpRank, alltime) {
        return alltime ? kind + '：' + input + '（日本の歴代' + jpRank + '位）' : kind + '：' + input + '（日本 ' + jpRank + '位）';
      },
      selfOut: function (kind, input, alltime) {
        return alltime ? kind + '：' + input + '（日本の歴代ランキング圏外）' : kind + '：' + input + '（日本の苗字ランキング圏外）';
      }
    }
  },
  en: {
    htmlLang: 'en',
    title: 'Namae Passport | What would your name be abroad?',
    h1: 'なまえパスポート',
    tagline: 'What rank is your name in another country?<br>We convert your family name and given name by popularity rank — into the name with the same rank in the destination country.',
    langLabel: 'Language',
    statusLoading: 'Loading data…',
    statusReady: function (a, b, c) { return 'Data loaded (Japanese surnames: ' + a + ' / given names: ' + b + ' male, ' + c + ' female)'; },
    statusPreparing: 'The Japanese data is still being prepared. Conversion will be available once it arrives.',
    surnameLabel: 'Family name (kanji)', givenLabel: 'Given name (kanji)',
    surnamePh: 'e.g. 佐藤', givenPh: 'e.g. 太郎',
    sexLabel: 'Sex', sexMale: 'Male', sexFemale: 'Female',
    countryLabel: 'Destination country', convertBtn: 'Convert',
    cardPlaceholder: 'Your passport-style card will appear here',
    rerollBtn: 'Re-roll rare names', saveBtn: 'Save image',
    shareXBtn: 'Share on X', shareThreadsBtn: 'Share on Threads', shareLineBtn: 'Share on LINE',
    shareImgBtn: 'Share with image',
    shareImgHint: 'Image saved — attach it when you post!',
    saveHint: 'Long-press the image and choose "Add to Photos"', saveClose: 'Close',
    animInquiry: 'Checking records…', animChecking: 'Verifying ranks…', animPrinting: 'Printing…', animIssued: 'Issued.', animRerolling: 'Re-rolling…', animRerolled: 'Re-rolled.',
    snsText: function (origName, countryName, fullName) { return 'The ' + countryName + ' version of my name (' + origName + ') is apparently "' + fullName + '". This joke site converts your name by its exact popularity rank. What would yours be?'; },
    msgNeedBoth: 'Please enter both your family name and given name.',
    msgNotReady: 'The Japanese data has not loaded yet, so conversion is unavailable.',
    msgLoadFailed: 'Failed to load the destination data.',
    msgPngFailed: 'Failed to create the image.',
    aboutTitle: 'How it works',
    about1: 'Family name: your rank in the Japanese surname ranking → the surname with the same rank in the destination country.',
    about2: "Given name: your rank in Japan's all-time ranking (pooled from every year since 1912) → the given name with the same all-time rank in the destination country.",
    about3: "Rare names that are not in the ranking are drawn at random from that country's pool of rare names (you can re-roll).",
    about4: 'Chinese and Korean data cover what official sources publish (Chinese surnames: the 102 published by the Ministry of Public Security; Korean given names: pooled annual top-20 lists from the Supreme Court, 2008–2025). If your Japanese rank is deeper than the list, the name is drawn from the rare-name pool. China is shown in simplified characters, family name first; Korea in Hangul, family name first.',
    aboutNote: 'This card is a parody made for fun. It is not a real passport or ID document (PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT). The face photo is chosen at random from AI-generated fictional faces (not a real person).',
    footer: 'World Name Rank Office (a fictional agency)',
    basis: {
      surname: 'Surname', given: 'Given name',
      rank: function (kind, input, jpRank, country, outRank, outName, alltime) {
        return kind + ': ' + input + ' (Japan ' + (alltime ? 'all-time ' : '') + '#' + jpRank + ') → ' + country + ' ' + (alltime ? 'all-time ' : '') + '#' + outRank + ' "' + outName + '"';
      },
      random: function (kind, input, outName) {
        return kind + ': ' + input + ' (not in the Japanese ranking) → drawn at random from rare names: "' + outName + '"';
      },
      overflow: function (kind, input, jpRank, country, outName, alltime) {
        return kind + ': ' + input + ' (Japan ' + (alltime ? 'all-time ' : '') + '#' + jpRank + ') is beyond the ' + country + ' list → drawn at random from rare names: "' + outName + '"';
      },
      selfRank: function (kind, input, jpRank, alltime) {
        return kind + ': ' + input + ' (Japan ' + (alltime ? 'all-time ' : '') + '#' + jpRank + ')';
      },
      selfOut: function (kind, input, alltime) {
        return kind + ': ' + input + (alltime ? " (not in Japan's all-time ranking)" : ' (not in the Japanese surname ranking)');
      }
    }
  },
  fr: {
    htmlLang: 'fr',
    title: 'Namae Passport | Votre nom, dans un autre pays ?',
    h1: 'なまえパスポート',
    tagline: 'Quel rang occupe votre nom dans un autre pays ?<br>Nous convertissons votre nom et votre prénom selon leur rang de popularité : le nom de même rang dans le pays de destination.',
    langLabel: 'Langue',
    statusLoading: 'Chargement des données…',
    statusReady: function (a, b, c) { return 'Données chargées (noms de famille japonais : ' + a + ' / prénoms : ' + b + ' masculins, ' + c + ' féminins)'; },
    statusPreparing: 'Les données japonaises sont en préparation. La conversion sera disponible dès leur arrivée.',
    surnameLabel: 'Nom de famille (kanji)', givenLabel: 'Prénom (kanji)',
    surnamePh: 'ex. : 佐藤', givenPh: 'ex. : 太郎',
    sexLabel: 'Sexe', sexMale: 'Homme', sexFemale: 'Femme',
    countryLabel: 'Pays de destination', convertBtn: 'Convertir',
    cardPlaceholder: 'Votre carte façon passeport apparaîtra ici',
    rerollBtn: 'Relancer les noms rares', saveBtn: "Enregistrer l'image",
    shareXBtn: 'Partager sur X', shareThreadsBtn: 'Partager sur Threads', shareLineBtn: 'Partager sur LINE',
    shareImgBtn: "Partager avec l'image",
    shareImgHint: "Image enregistrée — pensez à la joindre à votre publication !",
    saveHint: 'Appuyez longuement sur l’image, puis choisissez « Ajouter à Photos »', saveClose: 'Fermer',
    animInquiry: 'Vérification en cours…', animChecking: 'Contrôle des rangs…', animPrinting: 'Impression…', animIssued: 'Carte délivrée.', animRerolling: 'Nouveau tirage…', animRerolled: 'Nouveau tirage effectué.',
    snsText: function (origName, countryName, fullName) { return 'Apparemment, ' + origName + ' deviendrait « ' + fullName + ' » (' + countryName + '). Un site décalé qui convertit les noms selon leur rang exact de popularité. Et vous, ça donnerait quoi ?'; },
    msgNeedBoth: 'Veuillez saisir votre nom et votre prénom.',
    msgNotReady: 'Les données japonaises ne sont pas encore chargées.',
    msgLoadFailed: 'Échec du chargement des données du pays choisi.',
    msgPngFailed: "Échec de la création de l'image.",
    aboutTitle: 'Comment ça marche',
    about1: 'Nom : votre rang dans le classement japonais des noms → le nom de même rang dans le pays de destination.',
    about2: 'Prénom : votre rang dans le classement japonais de tous les temps (données regroupées depuis 1912) → le prénom de même rang historique dans le pays de destination.',
    about3: 'Les noms rares absents du classement sont tirés au hasard dans le vivier de noms rares du pays (nouveau tirage possible).',
    about4: 'Les données chinoises et coréennes couvrent les sources officielles publiées (noms chinois : les 102 publiés par le ministère de la Sécurité publique ; prénoms coréens : tops 20 annuels de la Cour suprême regroupés, 2008–2025). Si votre rang japonais dépasse la liste, le nom est tiré du vivier de noms rares. La Chine s\'affiche en caractères simplifiés, nom d\'abord ; la Corée en hangul, nom d\'abord.',
    aboutNote: "Cette carte est une parodie humoristique. Ce n'est ni un passeport ni un document d'identité officiel (PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT). Le portrait est choisi au hasard parmi des visages fictifs générés par IA (personne réelle).",
    footer: 'World Name Rank Office (agence fictive)',
    basis: {
      surname: 'Nom', given: 'Prénom',
      rank: function (kind, input, jpRank, country, outRank, outName, alltime) {
        return kind + ' : ' + input + ' (' + (alltime ? 'Japon, n°' + jpRank + ' de tous les temps' : 'Japon, n°' + jpRank) + ') → ' + country + ' : ' + (alltime ? 'n°' + outRank + ' de tous les temps' : 'n°' + outRank) + ' « ' + outName + ' »';
      },
      random: function (kind, input, outName) {
        return kind + ' : ' + input + ' (hors classement japonais) → tiré au hasard parmi les noms rares : « ' + outName + ' »';
      },
      overflow: function (kind, input, jpRank, country, outName, alltime) {
        return kind + ' : ' + input + ' (' + (alltime ? 'Japon, n°' + jpRank + ' de tous les temps' : 'Japon, n°' + jpRank) + ') est au-delà de la liste disponible → tiré au hasard parmi les noms rares : « ' + outName + ' »';
      },
      selfRank: function (kind, input, jpRank, alltime) {
        return kind + ' : ' + input + ' (' + (alltime ? 'Japon, n°' + jpRank + ' de tous les temps' : 'Japon, n°' + jpRank) + ')';
      },
      selfOut: function (kind, input, alltime) {
        return kind + ' : ' + input + (alltime ? ' (hors du classement japonais de tous les temps)' : ' (hors du classement japonais des noms)');
      }
    }
  },
  zh: {
    htmlLang: 'zh-CN',
    title: 'なまえパスポート｜你的名字在国外会变成什么？',
    h1: 'なまえパスポート',
    tagline: '你的名字在国外是"第几名"？<br>我们按人气排名转换姓氏和名字：换成目的地国家相同排名的名字。',
    langLabel: '语言',
    statusLoading: '正在加载数据…',
    statusReady: function (a, b, c) { return '数据加载完成（日本姓氏 ' + a + ' 个／名字：男 ' + b + ' 个、女 ' + c + ' 个）'; },
    statusPreparing: '日本数据正在准备中，数据就绪后即可转换。',
    surnameLabel: '姓氏（汉字）', givenLabel: '名字（汉字）',
    surnamePh: '例：佐藤', givenPh: '例：太郎',
    sexLabel: '性别', sexMale: '男', sexFemale: '女',
    countryLabel: '目的地国家', convertBtn: '转换',
    cardPlaceholder: '护照风格卡片将显示在这里',
    rerollBtn: '重新抽取稀有名字', saveBtn: '保存图片',
    shareXBtn: '在 X 上分享', shareThreadsBtn: '在 Threads 上分享', shareLineBtn: '在 LINE 上分享',
    shareImgBtn: '带图分享',
    shareImgHint: '图片已保存，发布时记得附上哦',
    saveHint: '长按图片，选择「添加到照片」', saveClose: '关闭',
    animInquiry: '正在查询…', animChecking: '正在确认排名…', animPrinting: '正在打印…', animIssued: '已发行。', animRerolling: '正在重新抽取…', animRerolled: '已重新抽取。',
    snsText: function (origName, countryName, fullName) { return '听说' + origName + '换成' + countryName + '版，就会变成"' + fullName + '"。一个按名字人气排名原样转换的搞笑网站。你的名字会变成什么？'; },
    msgNeedBoth: '请输入姓氏和名字。',
    msgNotReady: '日本数据尚未加载，无法转换。',
    msgLoadFailed: '目的地数据加载失败。',
    msgPngFailed: '图片生成失败。',
    aboutTitle: '原理',
    about1: '姓氏：日本姓氏排名中的名次 → 目的地国家相同名次的姓氏。',
    about2: '名字：日本历代排名（汇总1912年以来全部数据的全时段统计）中的名次 → 目的地国家历代相同名次的名字。',
    about3: '不在排名中的稀有名字，会从该国的"稀有名字库"中随机抽取（可以重新抽取）。',
    about4: '中国和韩国的数据以官方公布资料为准（中国姓氏为公安部公布的102个；韩国名字为大法院2008—2025年每年前20名的汇总）。若日本排名超出名单深度，将从稀有名字库中随机抽取。中国以简体字、姓名顺序显示；韩国以谚文、姓名顺序显示。',
    aboutNote: '这张卡片是搞笑戏仿作品，并非真正的护照或身份证件（PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT）。人脸照片从 AI 生成的虚构人物面孔中随机选取（并非真实人物）。',
    footer: '世界名字转换局 World Name Rank Office（虚构机构）',
    basis: {
      surname: '姓氏', given: '名字',
      rank: function (kind, input, jpRank, country, outRank, outName, alltime) {
        return kind + '：' + input + '（日本' + (alltime ? '历代' : '') + '第' + jpRank + '位）→ ' + country + (alltime ? '历代' : '') + '第' + outRank + '位"' + outName + '"';
      },
      random: function (kind, input, outName) {
        return kind + '：' + input + '（不在日本排名中）→ 从稀有名字库中随机抽取"' + outName + '"';
      },
      overflow: function (kind, input, jpRank, country, outName, alltime) {
        return kind + '：' + input + '（日本' + (alltime ? '历代' : '') + '第' + jpRank + '位）超出' + country + '名单深度，从稀有名字库中随机抽取"' + outName + '"';
      },
      selfRank: function (kind, input, jpRank, alltime) {
        return kind + '：' + input + '（日本' + (alltime ? '历代' : '') + '第' + jpRank + '位）';
      },
      selfOut: function (kind, input, alltime) {
        return kind + '：' + input + (alltime ? '（不在日本历代排名中）' : '（不在日本姓氏排名中）');
      }
    }
  },
  ko: {
    htmlLang: 'ko',
    title: 'なまえパスポート | 당신의 이름, 외국에서는 몇 위?',
    h1: 'なまえパスポート',
    tagline: '당신의 이름, 외국에서는 "몇 위"일까요?<br>성과 이름을 일본에서의 인기 순위 → 목적지 국가의 같은 순위 이름으로 변환합니다.',
    langLabel: '언어',
    statusLoading: '데이터를 불러오는 중…',
    statusReady: function (a, b, c) { return '데이터 로드 완료 (일본 성씨 ' + a + '개 / 이름: 남 ' + b + '개, 여 ' + c + '개)'; },
    statusPreparing: '일본 데이터가 준비 중입니다. 데이터가 도착하면 변환할 수 있습니다.',
    surnameLabel: '성 (한자)', givenLabel: '이름 (한자)',
    surnamePh: '예: 佐藤', givenPh: '예: 太郎',
    sexLabel: '성별', sexMale: '남성', sexFemale: '여성',
    countryLabel: '변환할 국가', convertBtn: '변환하기',
    cardPlaceholder: '여권 스타일 카드가 여기에 표시됩니다',
    rerollBtn: '희귀 이름 다시 뽑기', saveBtn: '이미지 저장',
    shareXBtn: 'X에 공유', shareThreadsBtn: 'Threads에 공유', shareLineBtn: 'LINE에 공유',
    shareImgBtn: '이미지와 함께 공유',
    shareImgHint: '이미지가 저장됐어요. 게시할 때 첨부해 주세요',
    saveHint: '이미지를 길게 눌러 "사진에 추가"를 선택하세요', saveClose: '닫기',
    animInquiry: '조회 중…', animChecking: '순위를 확인 중…', animPrinting: '인자 중…', animIssued: '발급했습니다.', animRerolling: '다시 뽑는 중…', animRerolled: '다시 뽑았습니다.',
    snsText: function (origName, countryName, fullName) { return origName + ', ' + countryName + ' 버전으로는 "' + fullName + '"가 된대요. 이름 인기 순위를 그대로 바꿔주는 조크 사이트. 당신의 이름은 어떻게 바뀔까요?'; },
    msgNeedBoth: '성과 이름을 모두 입력해 주세요.',
    msgNotReady: '일본 데이터가 아직 로드되지 않아 변환할 수 없습니다.',
    msgLoadFailed: '목적지 데이터를 불러오지 못했습니다.',
    msgPngFailed: '이미지를 만들지 못했습니다.',
    aboutTitle: '작동 방식',
    about1: '성: 일본 성씨 순위 → 목적지 국가의 같은 순위 성씨.',
    about2: '이름: 일본 역대 순위(1912년부터의 데이터를 모두 모은 올타임 집계) → 목적지 국가의 역대 같은 순위 이름.',
    about3: '순위에 없는 희귀한 이름은 그 나라의 "희귀 이름 풀"에서 무작위로 뽑습니다 (다시 뽑기 가능).',
    about4: '중국·한국 데이터는 공표 자료 범위입니다 (중국 성씨는 공안부가 발표한 102개, 한국 이름은 대법원 연간 톱20을 2008~2025년분 모은 집계). 일본 순위가 그 깊이를 넘으면 희귀 이름 풀에서 무작위로 뽑습니다. 중국은 간체자·성명 순, 한국은 한글·성명 순으로 표시합니다.',
    aboutNote: '이 카드는 조크용 패러디입니다. 실제 여권이나 신분증이 아닙니다 (PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT). 얼굴 사진은 AI가 생성한 가상의 인물 얼굴 중에서 무작위로 표시됩니다 (실존 인물이 아닙니다).',
    footer: '세계 이름 변환국 World Name Rank Office (가상의 기관입니다)',
    basis: {
      surname: '성', given: '이름',
      rank: function (kind, input, jpRank, country, outRank, outName, alltime) {
        return kind + ': ' + input + ' (일본 ' + (alltime ? '역대 ' : '') + jpRank + '위) → ' + country + ' ' + (alltime ? '역대 ' : '') + outRank + '위 "' + outName + '"';
      },
      random: function (kind, input, outName) {
        return kind + ': ' + input + ' (일본 순위권 밖) → 희귀 이름 풀에서 무작위로 "' + outName + '"';
      },
      overflow: function (kind, input, jpRank, country, outName, alltime) {
        return kind + ': ' + input + ' (일본 ' + (alltime ? '역대 ' : '') + jpRank + '위)는 ' + country + ' 목록보다 깊어 희귀 이름 풀에서 무작위로 "' + outName + '"';
      },
      selfRank: function (kind, input, jpRank, alltime) {
        return kind + ': ' + input + ' (일본 ' + (alltime ? '역대 ' : '') + jpRank + '위)';
      },
      selfOut: function (kind, input, alltime) {
        return kind + ': ' + input + (alltime ? ' (일본 역대 순위권 밖)' : ' (일본 성씨 순위권 밖)');
      }
    }
  }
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
 * 戻り値: { name, rank, mode: 'rank'|'random'|'overflow'|'none' }
 */
function convertPart(jpRank, targetList, rng) {
  if (!targetList || !targetList.length) return { name: null, rank: null, mode: 'none' };
  if (jpRank == null) {
    var p1 = pickRandom(rarePool(targetList), rng);
    return { name: p1.name, rank: p1.rank, mode: 'random' };
  }
  if (jpRank >= 1 && jpRank <= targetList.length) {
    var hit = targetList[jpRank - 1];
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
var FACE_POOL_SIZE = 100;

function faceFileName(i) {
  return ('00' + i).slice(-3) + '.jpg';
}

function facePath(country, sex, i) {
  return 'faces/' + country + '/' + sex + '/' + faceFileName(i);
}

function pickFaceIndex(count, rng) {
  var n = (count && count > 0) ? count : FACE_POOL_SIZE;
  var r = (typeof rng === 'function') ? rng() : Math.random();
  return 1 + (Math.floor(r * n) % n);
}

/* ---------- SNSシェア文・URL（純粋関数） ---------- */
// シェア文に使う変換後フルネーム（カード表示に合わせ、西洋圏は姓→名・大文字、中韓日は姓＋名を連結）
function shareFullName(r) {
  if (COUNTRIES[r.country].order === 'givenFirst') {
    return (r.surnameOut.name + ' ' + r.givenOut.name).toUpperCase();
  }
  return r.surnameOut.name + r.givenOut.name;
}

function snsTextFor(lang, r) {
  var t = I18N[lang] || I18N.ja;
  var names = COUNTRY_NAMES[lang] || COUNTRY_NAMES.ja;
  return t.snsText(r.surnameIn + r.givenIn, names[r.country], shareFullName(r));
}

function snsShareUrl(sns, lang, r) {
  var text = snsTextFor(lang, r);
  if (sns === 'x') {
    // ハッシュタグを文末に置くため、URLまで含めた全文を text に入れる
    return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text + ' ' + SITE_URL + ' #なまえパスポート');
  }
  if (sns === 'threads') {
    return 'https://www.threads.net/intent/post?text=' + encodeURIComponent(text + '\n' + SITE_URL);
  }
  if (sns === 'line') {
    return 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(SITE_URL) + '&text=' + encodeURIComponent(text);
  }
  return null;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COUNTRIES: COUNTRIES, COUNTRY_ORDER: COUNTRY_ORDER, I18N: I18N, COUNTRY_NAMES: COUNTRY_NAMES, buildRankMap: buildRankMap, rarePool: rarePool, pickRandom: pickRandom, convertPart: convertPart, FACE_POOL_SIZE: FACE_POOL_SIZE, faceFileName: faceFileName, facePath: facePath, pickFaceIndex: pickFaceIndex, SITE_URL: SITE_URL, shareFullName: shareFullName, snsTextFor: snsTextFor, snsShareUrl: snsShareUrl };
}

/* ---------- ブラウザ側 ---------- */
if (typeof document !== 'undefined') {
  init();
}

function init() {
  var state = {
    jpSurnames: null,
    jpGiven: null,
    jpReady: false,
    counts: null,
    targetCache: {},
    faceCountCache: {},
    lastInput: null,
    lastResult: null,
    uiLang: 'ja',
    animTimers: [],
    animIntervals: [],
    displayNames: null,
    animating: false
  };
  try {
    var saved = window.localStorage.getItem('nr-ui-lang');
    if (saved && I18N[saved]) state.uiLang = saved;
  } catch (e) { /* localStorage 不可の環境では既定の日本語 */ }

  var $ = function (id) { return document.getElementById(id); };
  var statusEl = $('dataStatus');
  var convertBtn = $('convertBtn');
  var rerollBtn = $('rerollBtn');
  var saveBtn = $('saveBtn');
  var shareXBtn = $('shareXBtn');
  var shareThreadsBtn = $('shareThreadsBtn');
  var shareLineBtn = $('shareLineBtn');
  var shareImgBtn = $('shareImgBtn');
  var saveModal = $('saveModal');
  var saveModalImg = $('saveModalImg');
  var saveModalText = $('saveModalText');
  var saveModalClose = $('saveModalClose');
  var msgEl = $('formMsg');

  function T() { return I18N[state.uiLang]; }

  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  function updateStatus() {
    var t = T();
    if (state.jpReady && state.counts) {
      statusEl.textContent = t.statusReady(state.counts.surnames, state.counts.male, state.counts.female);
      statusEl.className = 'status ok';
    } else if (state.jpReady === false && state.loadFailed) {
      statusEl.textContent = t.statusPreparing;
      statusEl.className = 'status preparing';
    } else {
      statusEl.textContent = t.statusLoading;
      statusEl.className = 'status loading';
    }
  }

  function applyLang(lang) {
    if (!I18N[lang]) lang = 'ja';
    state.uiLang = lang;
    try { window.localStorage.setItem('nr-ui-lang', lang); } catch (e) {}
    var t = T();
    document.documentElement.lang = t.htmlLang;
    document.title = t.title;
    var sel = $('langSelect');
    if (sel) sel.value = lang;
    setText('siteTitle', t.h1);
    var tag = $('tagline');
    if (tag) tag.innerHTML = t.tagline;
    setText('langLabel', t.langLabel);
    setText('surnameLabel', t.surnameLabel);
    setText('givenLabel', t.givenLabel);
    var sIn = $('surname'); if (sIn) sIn.setAttribute('placeholder', t.surnamePh);
    var gIn = $('given'); if (gIn) gIn.setAttribute('placeholder', t.givenPh);
    setText('sexLabel', t.sexLabel);
    setText('sexMale', t.sexMale);
    setText('sexFemale', t.sexFemale);
    setText('countryLabel', t.countryLabel);
    COUNTRY_ORDER.forEach(function (cc) {
      setText('countryName-' + cc, COUNTRY_NAMES[lang][cc]);
    });
    convertBtn.textContent = t.convertBtn;
    setText('cardPlaceholder', t.cardPlaceholder);
    rerollBtn.textContent = t.rerollBtn;
    saveBtn.textContent = t.saveBtn;
    if (shareXBtn) shareXBtn.textContent = t.shareXBtn;
    if (shareThreadsBtn) shareThreadsBtn.textContent = t.shareThreadsBtn;
    if (shareLineBtn) shareLineBtn.textContent = t.shareLineBtn;
    if (shareImgBtn) shareImgBtn.textContent = t.shareImgBtn;
    var imgHintEl = $('shareImgHint');
    if (imgHintEl && imgHintEl.style.display !== 'none') imgHintEl.textContent = t.shareImgHint;
    setText('saveModalText', t.saveHint);
    setText('saveModalClose', t.saveClose);
    setText('aboutTitle', t.aboutTitle);
    setText('about1', t.about1);
    setText('about2', t.about2);
    setText('about3', t.about3);
    setText('about4', t.about4);
    setText('aboutNote', t.aboutNote);
    setText('footerText', t.footer);
    updateStatus();
    if (state.lastResult) renderBasis(state.lastResult);
  }

  var langSel = $('langSelect');
  if (langSel) {
    langSel.addEventListener('change', function () { applyLang(langSel.value); });
  }

  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> ' + r.status);
      return r.json();
    });
  }

  // 日本側データ
  Promise.all([
    fetchJson('data/jp_surnames.json'),
    fetchJson('data/jp_given_alltime.json')
  ]).then(function (res) {
    state.jpSurnames = buildRankMap(res[0]);
    state.jpGiven = {
      male: buildRankMap(res[1].male || []),
      female: buildRankMap(res[1].female || [])
    };
    state.counts = { surnames: state.jpSurnames.size, male: state.jpGiven.male.size, female: state.jpGiven.female.size };
    state.jpReady = true;
    updateStatus();
    convertBtn.disabled = false;
  }).catch(function () {
    state.jpReady = false;
    state.loadFailed = true;
    updateStatus();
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

  // 顔プールからランダムに1枚選び、data URI 化して返す（失敗時は null → プレースホルダ）。
  // 公開用（GitHub Pages）: push-files がテキストのみのため、顔JPEGは .b64 テキストで配置する。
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
      var b64Path = path.replace(/\.jpg$/, '.b64');
      return fetch(b64Path).then(function (r) {
        if (!r.ok) throw new Error(b64Path + ' -> ' + r.status);
        return r.text();
      }).then(function (b64) {
        var dataUri = 'data:image/jpeg;base64,' + b64.replace(/\s+/g, '');
        return { dataUri: dataUri, path: path, index: idx };
      });
    }).catch(function () { return null; });
  }

  function todayStr() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
  }

  // カード印字用の日付（DESIGN.md §9: 米・英・仏は「30 NOV 2026」形式、日・中・韓は yyyy.mm.dd）
  var MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function cardDateStr(country) {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    if (country === 'us' || country === 'uk' || country === 'fr') {
      return p(d.getDate()) + ' ' + MONTHS_EN[d.getMonth()] + ' ' + d.getFullYear();
    }
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
  }

  /* ---------- 根拠テキスト（カード外・UI言語に追随） ---------- */
  function basisLine(part, inputName, jpRank, out, countryCode, alltime) {
    var B = T().basis;
    var kind = B[part];
    var country = COUNTRY_NAMES[state.uiLang][countryCode];
    if (out.mode === 'self') {
      return jpRank == null ? B.selfOut(kind, inputName, alltime) : B.selfRank(kind, inputName, jpRank, alltime);
    }
    if (out.mode === 'rank') return B.rank(kind, inputName, jpRank, country, out.rank, out.name, alltime);
    if (out.mode === 'overflow') return B.overflow(kind, inputName, jpRank, country, out.name, alltime);
    return B.random(kind, inputName, out.name);
  }

  function renderBasis(r) {
    var l1 = $('basisLine1'), l2 = $('basisLine2'), wrap = $('basisText');
    if (!l1 || !l2 || !wrap) return;
    l1.textContent = basisLine('surname', r.surnameIn, r.jpSurnameRank, r.surnameOut, r.country, false);
    l2.textContent = basisLine('given', r.givenIn, r.jpGivenRank, r.givenOut, r.country, true);
    wrap.style.display = '';
  }

  function doConvert(isReroll) {
    msgEl.textContent = '';
    var surname = $('surname').value.trim();
    var given = $('given').value.trim();
    var sex = document.querySelector('input[name="sex"]:checked').value;
    var country = document.querySelector('input[name="country"]:checked').value;
    if (!surname || !given) {
      msgEl.textContent = T().msgNeedBoth;
      return;
    }
    if (!state.jpReady) {
      msgEl.textContent = T().msgNotReady;
      return;
    }
    // 再変換時: 読み込みが終わるまで前回のカードと「発行しました。」が残って見えないよう、
    // 開始時点でステータスを切り替え、旧カードを薄くして新しい発行アニメーションにつなぐ
    if (state.lastResult) {
      forceFinalState();
      setIssue(isReroll ? T().animRerolling : T().animInquiry);
      var cwEl = $('cardWrap');
      if (cwEl) cwEl.classList.add('reconverting');
    }
    loadTarget(country).then(function (t) {
      var jpSurnameRank = state.jpSurnames.has(surname) ? state.jpSurnames.get(surname) : null;
      var jpGivenRank = state.jpGiven[sex].has(given) ? state.jpGiven[sex].get(given) : null;
      var s, g;
      if (country === 'jp') {
        // 日本版は入力そのものを表示し、順位は日本の順位そのもの
        s = { name: surname, rank: jpSurnameRank, mode: 'self' };
        g = { name: given, rank: jpGivenRank, mode: 'self' };
      } else {
        s = convertPart(jpSurnameRank, t.surnames);
        g = convertPart(jpGivenRank, t.given[sex]);
      }
      var result = {
        surnameIn: surname, givenIn: given, sex: sex, country: country,
        jpSurnameRank: jpSurnameRank, jpGivenRank: jpGivenRank,
        surnameOut: s, givenOut: g, date: todayStr(), dateDisp: cardDateStr(country)
      };
      state.lastInput = { surname: surname, given: given, sex: sex, country: country };
      state.lastResult = result;
      loadFace(country, sex).then(function (face) {
        result.faceDataUri = face ? face.dataUri : null;
        result.facePath = face ? face.path : null;
        renderCard(result);
        renderBasis(result);
        var hasRandom = (s.mode === 'random' || s.mode === 'overflow' || g.mode === 'random' || g.mode === 'overflow');
        rerollBtn.style.display = hasRandom ? '' : 'none';
        $('resultTools').style.display = '';
        $('cardWrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
        playIssueAnimation(isReroll);
      });
    }).catch(function () {
      var cwEl2 = $('cardWrap');
      if (cwEl2) cwEl2.classList.remove('reconverting');
      msgEl.textContent = T().msgLoadFailed;
    });
  }

  convertBtn.addEventListener('click', function () { doConvert(false); });
  rerollBtn.addEventListener('click', function () { doConvert(true); });

  /* ---------- カード描画の共通部品 ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 地紋パターン群（織り地紋＋細密地紋＋ロゼット＋紋章＋イーグル風モチーフ）。
  // line: 地紋の線色。実在の国章・紋章の複製ではなく、線画のオリジナルモチーフのみ。
  function patternDefs(line) {
    var w = '<path d="M0 6q12-10 24 0t24 0M0 6q12 10 24 0t24 0" fill="none" stroke="' + line + '" stroke-width=".35"/>';
    var wf = '<path d="M0 3q6-5 12 0t12 0M0 3q6 5 12 0t12 0" fill="none" stroke="' + line + '" stroke-width=".25"/>';
    return '' +
    '<pattern id="weave" width="48" height="12" patternUnits="userSpaceOnUse">' + w + '</pattern>' +
    '<pattern id="weaveB" width="48" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(60)">' + w + '</pattern>' +
    '<pattern id="weaveC" width="48" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(120)">' + w + '</pattern>' +
    '<pattern id="weaveF" width="24" height="6" patternUnits="userSpaceOnUse">' + wf + '</pattern>' +
    '<pattern id="weaveFB" width="24" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">' + wf + '</pattern>' +
    '<pattern id="weaveF2" width="24" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">' + wf + '</pattern>' +
    '<pattern id="weaveR" width="48" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">' + w + '</pattern>' +
    '<pattern id="coarse" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="6.5" cy="6.5" r="4.8" fill="#22344a"/></pattern>' +
    '<radialGradient id="sheen" cx="30%" cy="-10%" r="130%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".20"/><stop offset="45%" stop-color="#ffffff" stop-opacity=".05"/><stop offset="100%" stop-color="#000000" stop-opacity=".06"/>' +
    '</radialGradient>' +
    '<pattern id="hatch" width="3.5" height="3.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<path d="M0 0V3.5" stroke="' + line + '" stroke-width=".3"/>' +
    '</pattern>' +
    '<g id="ros1"><ellipse rx="230" ry="84"/><ellipse rx="230" ry="84" transform="rotate(7.5)"/></g>' +
    '<g id="ros2"><use href="#ros1" xlink:href="#ros1"/><use href="#ros1" xlink:href="#ros1" transform="rotate(15)"/></g>' +
    '<g id="ros3"><use href="#ros2" xlink:href="#ros2"/><use href="#ros2" xlink:href="#ros2" transform="rotate(30)"/></g>' +
    '<g id="rosette"><use href="#ros3" xlink:href="#ros3"/><use href="#ros3" xlink:href="#ros3" transform="rotate(60)"/><use href="#ros3" xlink:href="#ros3" transform="rotate(120)"/></g>' +
    '<g id="petal"><path d="M0-3C-5.5-8-5.5-15 0-20C5.5-15 5.5-8 0-3Z"/><path d="M0-6.5V-16"/></g>' +
    '<g id="pt2"><use href="#petal" xlink:href="#petal"/><use href="#petal" xlink:href="#petal" transform="rotate(45)"/></g>' +
    '<g id="pt4"><use href="#pt2" xlink:href="#pt2"/><use href="#pt2" xlink:href="#pt2" transform="rotate(90)"/></g>' +
    '<g id="pt8"><use href="#pt4" xlink:href="#pt4"/><use href="#pt4" xlink:href="#pt4" transform="rotate(180)"/></g>' +
    '<g id="leaf">' +
      '<path d="M0 0C-3 5-9 8-14 6C-11 1-5-1 0 0Z"/><path d="M-2.5 1.2L-11 5"/>' +
      '<path d="M0 0C-3-5-9-8-14-6C-11-1-5 1 0 0Z"/><path d="M-2.5-1.2L-11-5"/>' +
    '</g>' +
    '<g id="branch">' +
      '<path d="M-3.4 32.8A33 33 0 0 1-18.5-27.4"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(14) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(32) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(50) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(68) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(86) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(104) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(122) translate(0 33)"/>' +
      '<use href="#leaf" xlink:href="#leaf" transform="rotate(138) translate(0 33) scale(.8)"/>' +
      '<path d="M-18.5-27.4C-17-32-14-35.5-10-37.5C-11-33-13.5-29.5-18.5-27.4Z"/>' +
    '</g>' +
    '<g id="emblem" fill="none" stroke="' + line + '" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">' +
      '<use href="#branch" xlink:href="#branch"/><use href="#branch" xlink:href="#branch" transform="scale(-1 1)"/>' +
      '<path d="M-6 30.5Q0 36 6 30.5M-6 35.5Q0 30 6 35.5"/>' +
      '<use href="#pt8" xlink:href="#pt8"/>' +
      '<use href="#pt8" xlink:href="#pt8" transform="rotate(22.5) scale(.62)"/>' +
      '<circle r="3.2"/><circle r="1" fill="' + line + '" stroke="none"/>' +
      '<circle r="22.5" stroke-width=".35" stroke-dasharray=".4 2.2"/>' +
    '</g>' +
    // 星の印章「風」の汎用モチーフ（実在の国章・紋章の複製ではなく、星＋二重円の抽象線画）
    '<g id="starSeal" fill="none" stroke="' + line + '" stroke-linejoin="round">' +
      '<circle r="38" stroke-width="1.4"/>' +
      '<circle r="33" stroke-width=".5"/>' +
      '<path stroke-width="1.4" d="M0-26 L6.1-8.4 L24.7-8 L9.9 3.2 L15.3 21 L0 10.4 L-15.3 21 L-9.9 3.2 L-24.7-8 L-6.1-8.4 Z"/>' +
    '</g>' +
    '<filter id="stampRough" x="-20%" y="-20%" width="140%" height="140%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="11" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.8"/>' +
    '</filter>' +
    '<filter id="grain" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>' +
      '<feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  .5 0 0 0 -.22"/>' +
    '</filter>';
  }

  // 正弦波の地紋フィールド（v5/v6水準の密度。決定的な疑似ランダムで毎回同じ絵にする）
  function wavePaths(color, op, seed, yStep, ampBase) {
    var out = '';
    var rows = Math.floor(618 / yStep);
    for (var i = 0; i <= rows; i++) {
      var y0 = i * yStep + 6;
      var f1 = 0.004 + ((i * 7 + seed) % 5) * 0.0007;
      var f2 = 0.011 + ((i * 3 + seed) % 4) * 0.0013;
      var p1 = seed + i * 1.7, p2 = seed * 2 + i * 0.6;
      var a1 = ampBase * (0.7 + ((i * 13 + seed) % 10) / 16);
      var d = 'M-10 ' + y0.toFixed(1);
      for (var x = 15; x <= 1010; x += 25) {
        var y = y0 + Math.sin(x * f1 + p1) * a1 + Math.sin(x * f2 + p2) * a1 * 0.35;
        d += 'L' + x + ' ' + y.toFixed(1);
      }
      out += '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width=".4" opacity="' + op + '"/>';
    }
    return out;
  }

  // 枠のギョーシェ二重線（矩形の周囲をサインで揺らした閉パス）
  function borderWavePath(inset, amp, freq, phase) {
    var x0 = inset, y0 = inset, x1 = 1000 - inset, y1 = 618 - inset;
    var d = '', dist = 0, first = true, step = 6, x, y;
    function pt(px, py, nx, ny) {
      var o = Math.sin(dist * freq + phase) * amp;
      d += (first ? 'M' : 'L') + (px + nx * o).toFixed(1) + ' ' + (py + ny * o).toFixed(1);
      first = false;
    }
    for (x = x0; x <= x1; x += step) { pt(x, y0, 0, 1); dist += step; }
    for (y = y0; y <= y1; y += step) { pt(x1, y, -1, 0); dist += step; }
    for (x = x1; x >= x0; x -= step) { pt(x, y1, 0, -1); dist += step; }
    for (y = y1; y >= y0; y -= step) { pt(x0, y, 1, 0); dist += step; }
    return d + 'Z';
  }

  function guillocheLayers(line, frame) {
    return '<g opacity=".55">' +
      '<rect width="1000" height="618" fill="url(#weave)" opacity=".30"/>' +
      '<rect width="1000" height="618" fill="url(#weaveB)" opacity=".20"/>' +
      '<rect width="1000" height="618" fill="url(#weaveC)" opacity=".20"/>' +
      '<rect width="1000" height="618" fill="url(#weaveR)" opacity=".10"/>' +
      '<rect width="1000" height="618" fill="url(#weaveF)" opacity=".16"/>' +
      '<rect width="1000" height="618" fill="url(#weaveFB)" opacity=".12"/>' +
      '<rect width="1000" height="618" fill="url(#weaveF2)" opacity=".12"/>' +
    '</g>' +
    wavePaths(line, .055, 3, 23, 7) +
    wavePaths(STAMP_RED, .028, 8, 23, 7) +
    '<g transform="translate(648,318)" fill="none" stroke="' + line + '">' +
      '<use href="#rosette" xlink:href="#rosette" transform="scale(1.45)" stroke-width=".42" opacity=".13"/>' +
      '<use href="#rosette" xlink:href="#rosette" transform="rotate(3.75) scale(.72)" stroke-width=".6" opacity=".10"/>' +
    '</g>' +
    '<g transform="translate(648,318)" fill="none" stroke="' + STAMP_RED + '">' +
      '<use href="#rosette" xlink:href="#rosette" transform="rotate(1.8) scale(1.02)" stroke-width=".45" opacity=".045"/>' +
    '</g>' +
    '<g transform="translate(862,392)" fill="none" stroke="' + line + '" opacity=".13">' +
      '<use href="#rosette" xlink:href="#rosette" stroke-width=".5"/>' +
      '<use href="#rosette" xlink:href="#rosette" transform="rotate(3.75) scale(.5)" stroke-width=".8"/>' +
    '</g>' +
    '<g transform="translate(150,556)" fill="none" stroke="' + line + '" opacity=".09">' +
      '<use href="#rosette" xlink:href="#rosette" transform="scale(.45)" stroke-width=".9"/>' +
    '</g>' +
    '<path d="' + borderWavePath(25, 1.6, 0.11, 0) + '" fill="none" stroke="' + frame + '" stroke-width=".45" opacity=".5"/>' +
    '<path d="' + borderWavePath(25, 1.6, 0.11, 2.1) + '" fill="none" stroke="' + STAMP_RED + '" stroke-width=".35" opacity=".25"/>';
  }

  // マイクロテキスト帯（罫線代わりの極小文字の繰り返し）
  function microBand(y, color) {
    var s = '';
    for (var i = 0; i < 10; i++) s += 'WORLD NAME RANK OFFICE · PARODY · ';
    return '<text x="26" y="' + y + '" font-family="' + LABEL_FONT + '" font-size="7.5" font-weight="500" letter-spacing="1.1" fill="' + color + '" opacity=".75">' + s + '</text>';
  }

  // 顔写真（data URI があれば実画像、無ければシルエット）。p = {x,y,w,h}
  function photoBlock(r, p, frameColor, line) {
    var inner;
    if (r.faceDataUri) {
      inner = '<g id="photoImg">' +
        '<image href="' + r.faceDataUri + '" xlink:href="' + r.faceDataUri + '" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#phClip)"/>' +
        '<g clip-path="url(#phClip)" style="mix-blend-mode:multiply">' +
          '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="url(#weave)" opacity=".07"/>' +
          '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="url(#weaveF)" opacity=".06"/>' +
        '</g>' +
      '</g>' +
      '<rect id="photoCoarse" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="url(#coarse)" clip-path="url(#phClip)" style="mix-blend-mode:multiply" opacity="0"/>';
    } else {
      var cx = p.x + p.w / 2;
      inner = '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="#000000" opacity=".16"/>' +
        '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="url(#hatch)" opacity=".25"/>' +
        '<g clip-path="url(#phClip)" fill="' + line + '" opacity=".3">' +
          '<ellipse cx="' + cx + '" cy="' + (p.y + p.h * 0.38) + '" rx="' + (p.w * 0.19) + '" ry="' + (p.h * 0.17) + '"/>' +
          '<path d="M' + (p.x + p.w * 0.16) + ' ' + (p.y + p.h) + ' C' + (p.x + p.w * 0.2) + ' ' + (p.y + p.h * 0.72) + ' ' + (p.x + p.w * 0.36) + ' ' + (p.y + p.h * 0.66) + ' ' + cx + ' ' + (p.y + p.h * 0.66) +
            ' C' + (p.x + p.w * 0.64) + ' ' + (p.y + p.h * 0.66) + ' ' + (p.x + p.w * 0.8) + ' ' + (p.y + p.h * 0.72) + ' ' + (p.x + p.w * 0.84) + ' ' + (p.y + p.h) + ' Z"/>' +
        '</g>';
      inner = '<g id="photoImg">' + inner + '</g>' +
        '<rect id="photoCoarse" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="url(#coarse)" clip-path="url(#phClip)" style="mix-blend-mode:multiply" opacity="0"/>';
    }
    return inner +
      '<g fill="none" stroke="' + frameColor + '">' +
        '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" stroke-width="1.4"/>' +
        '<rect x="' + (p.x + 5) + '" y="' + (p.y + 5) + '" width="' + (p.w - 10) + '" height="' + (p.h - 10) + '" stroke-width=".4" opacity=".7"/>' +
      '</g>';
  }

  // ゴーストイメージ（同じ顔の薄いコピー。右上の空き領域に置き、縁は放射グラデーションで溶かす）
  function ghostBlock(r, g) {
    if (!r.faceDataUri || !g) return '';
    return '<defs>' +
      '<radialGradient id="ghostFade" cx="50%" cy="46%" r="55%">' +
        '<stop offset="55%" stop-color="#fff"/><stop offset="88%" stop-color="#fff" stop-opacity=".55"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<mask id="ghostMask" maskUnits="userSpaceOnUse" x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '">' +
        '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" fill="url(#ghostFade)"/>' +
      '</mask>' +
    '</defs>' +
    '<image href="' + r.faceDataUri + '" xlink:href="' + r.faceDataUri + '" x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" preserveAspectRatio="xMidYMid slice" opacity="' + g.op + '" mask="url(#ghostMask)"/>';
  }

  // 順位変換済ハンコ（架空機関のジョーク印。公印の複製ではない）
  // 乗算ブレンド＋輪郭のかすれ（feTurbulence変位）で「後から人が押した」質感にする。
  function stampBlock(x, y, scale, dateStr) {
    return '<g id="stampG" opacity=".92">' +
      '<g transform="translate(' + x + ',' + y + ') rotate(-6) scale(' + scale + ')" style="mix-blend-mode:multiply">' +
        '<g filter="url(#stampRough)" fill="' + STAMP_RED + '">' +
          '<circle r="30" fill="none" stroke="' + STAMP_RED + '" stroke-width="2"/>' +
          '<circle r="24" fill="none" stroke="' + STAMP_RED + '" stroke-width=".8"/>' +
          '<text y="-14.5" font-size="6.2" letter-spacing=".5" text-anchor="middle" font-family="' + KAISEI + '">世界名前変換局</text>' +
          '<text y="-1" font-size="12.5" font-weight="700" text-anchor="middle" font-family="' + KAISEI + '">順位</text>' +
          '<text y="12" font-size="12.5" font-weight="700" text-anchor="middle" font-family="' + KAISEI + '">変換済</text>' +
          '<text y="21" font-size="6.8" text-anchor="middle" font-family="' + VALUE_FONT + '">' + esc(dateStr) + '</text>' +
        '</g>' +
      '</g>' +
    '</g>';
  }

  // 項目（主ラベル＋小さい副ラベル／値）
  function field2(x, y, main, sub, value, d) {
    var subPart = sub ? ' <tspan font-size="9.5" opacity=".62">' + esc(sub) + '</tspan>' : '';
    return '<text x="' + x + '" y="' + y + '" font-family="' + LABEL_FONT + '" font-size="12" font-weight="500" letter-spacing=".8" fill="' + d.labelColor + '">' + esc(main) + subPart + '</text>' +
      '<text x="' + x + '" y="' + (y + 27) + '" font-family="' + VALUE_FONT + '" font-size="17.5" font-weight="700" letter-spacing="0" fill="' + d.valueColor + '">' + esc(value) + '</text>' +
      '<path d="M' + x + ' ' + (y + 36) + 'H' + (x + 248) + '" stroke="' + d.labelColor + '" stroke-width=".4" opacity=".35" fill="none"/>';
  }

  /* ---------- 国別カードデザイン（実物のデータページの表記慣行に寄せる） ---------- */
  // 記載事項は「その国の言語（＋実物慣行の副言語）」で固定し、UI言語には連動しない。
  // 全版共通: 発行体は架空の世界名前変換局を明記、PARODY透かし＋下部の英語注記、
  // 順位変換済スタンプ、カード番号は RANK- 形式、MRZ・署名欄・実在紋章の複製は無し。
  function designsFor(r, cardNo) {
    var male = r.sex === 'male';
    var D = {
      jp: {
        bg: '#f8f3e6', line: '#c08a7e', frame: '#8a1220', titleColor: '#8a1220',
        labelColor: '#96604f', valueColor: '#2e2a26',
        titleMain: '日本国', titleMainSize: 38, titleAlign: 'left', titleSub: 'JAPAN',
        docWord: '旅券', docWordSub: 'PASSPORT',
        photo: { x: 64, y: 196, w: 236, h: 296 }, ghost: { x: 800, y: 148, w: 138, h: 138, op: 0.13 },
        motif: { kind: 'emblem', x: 806, y: 318, scale: 2.3, op: 0.07 },
        nameMode: 'split', nameLabels: [['姓', 'SURNAME'], ['名', 'GIVEN NAMES']],
        fields: [
          ['国籍', 'NATIONALITY', '日本 JAPAN'], ['性別', 'SEX', male ? '男 M' : '女 F'],
          ['カード番号', 'CARD No.', cardNo], ['有効期間満了日', 'DATE OF EXPIRY', '一生有効'],
          ['発行日', 'DATE OF ISSUE', r.dateDisp], ['発行機関', 'ISSUING AUTHORITY', '世界名前変換局']
        ],
        parodyNote: '本カードはパロディです。本物の身分証ではありません', parodyColor: '#8a1220', ribbon: null, accentLine: null
      },
      us: {
        bg: '#dce9f4', line: '#7ea6cc', frame: '#1d3f66', titleColor: '#1d3f66',
        labelColor: '#52719c', valueColor: '#1d2f47',
        titleMain: 'THE UNITED STATES OF AMERICA', titleMainSize: 29, titleAlign: 'center', titleSub: 'PASSPORT',
        docWord: '', docWordSub: '',
        photo: { x: 64, y: 190, w: 250, h: 310 }, ghost: { x: 800, y: 148, w: 138, h: 138, op: 0.15 },
        motif: { kind: 'starSeal', x: 790, y: 300, scale: 2.0, op: 0.12 },
        nameMode: 'split', nameLabels: [['SURNAME', ''], ['GIVEN NAMES', '']],
        fields: [
          ['NATIONALITY', '', 'UNITED STATES'], ['SEX', '', male ? 'M' : 'F'],
          ['CARD No.', '', cardNo], ['DATE OF EXPIRY', '', 'LIFETIME'],
          ['DATE OF ISSUE', '', r.dateDisp], ['ISSUING AUTHORITY', '', 'WORLD NAME RANK OFFICE']
        ],
        parodyNote: null, parodyColor: '#b03a48', ribbon: null, accentLine: null
      },
      uk: {
        bg: '#182c50', line: '#8fa3cc', frame: '#c9b98f', titleColor: '#f0e7d3',
        labelColor: '#c8b98f', valueColor: '#f4efe2',
        titleMain: 'UNITED KINGDOM', titleMainSize: 34, titleAlign: 'center', titleSub: 'PASSPORT · PASSEPORT',
        docWord: '', docWordSub: '',
        photo: { x: 64, y: 196, w: 240, h: 300 }, ghost: { x: 800, y: 148, w: 138, h: 138, op: 0.12 },
        motif: { kind: 'emblem', x: 806, y: 330, scale: 2.4, op: 0.08 },
        nameMode: 'split', nameLabels: [['SURNAME', 'NOM'], ['GIVEN NAMES', 'PRÉNOMS']],
        fields: [
          ['NATIONALITY', 'NATIONALITÉ', 'UNITED KINGDOM'], ['SEX', 'SEXE', male ? 'M' : 'F'],
          ['CARD No.', 'N° DE CARTE', cardNo], ['DATE OF EXPIRY', "DATE D'EXPIRATION", 'LIFETIME'],
          ['DATE OF ISSUE', 'DATE DE DÉLIVRANCE', r.dateDisp], ['ISSUING AUTHORITY', 'AUTORITÉ DE DÉLIVRANCE', 'WORLD NAME RANK OFFICE']
        ],
        parodyNote: null, parodyColor: '#d98c7d', ribbon: null, accentLine: '#7a1f2b'
      },
      fr: {
        bg: '#f4eeee', line: '#9db6d9', frame: '#27418f', titleColor: '#27418f',
        labelColor: '#5b74a8', valueColor: '#26324a',
        titleMain: 'RÉPUBLIQUE FRANÇAISE', titleMainSize: 35, titleAlign: 'center', titleSub: 'PASSEPORT · PASSPORT',
        docWord: '', docWordSub: '',
        photo: { x: 64, y: 196, w: 240, h: 300 }, ghost: { x: 800, y: 148, w: 138, h: 138, op: 0.13 },
        motif: { kind: 'emblem', x: 806, y: 330, scale: 2.4, op: 0.07 },
        nameMode: 'split', nameLabels: [['Nom', 'Surname'], ['Prénoms', 'Given names']],
        fields: [
          ['Nationalité', 'Nationality', 'FRANCE'], ['Sexe', 'Sex', male ? 'M' : 'F'],
          ['N° de carte', 'Card No.', cardNo], ["Date d'expiration", 'Date of expiry', 'À VIE'],
          ['Date de délivrance', 'Date of issue', r.dateDisp], ['Autorité de délivrance', 'Issuing authority', 'WORLD NAME RANK OFFICE']
        ],
        parodyNote: "Document parodique — ceci n'est pas un document officiel", parodyColor: '#b03a48',
        ribbon: ['#2a4a9e', '#f2f2f2', '#b03a48'], accentLine: null
      },
      cn: {
        bg: '#f6e8e4', line: '#d9a08e', frame: '#a31621', titleColor: '#a31621',
        labelColor: '#b06a55', valueColor: '#3a2c28',
        titleMain: '中华人民共和国', titleMainSize: 36, titleAlign: 'center', titleSub: "PEOPLE'S REPUBLIC OF CHINA · PASSPORT",
        docWord: '', docWordSub: '',
        photo: { x: 64, y: 196, w: 240, h: 300 }, ghost: { x: 800, y: 148, w: 138, h: 138, op: 0.15 },
        motif: { kind: 'emblem', x: 806, y: 330, scale: 2.4, op: 0.07 },
        nameMode: 'single', nameLabels: [['姓名', 'Name']],
        fields: [
          ['国籍', 'Nationality', '中国'], ['性别', 'Sex', male ? '男' : '女'],
          ['卡号', 'Card No.', cardNo], ['有效期', 'Date of expiry', '终身有效'],
          ['签发日期', 'Date of issue', r.dateDisp], ['签发机关', 'Issuing authority', '世界名字转换局']
        ],
        parodyNote: '本卡为戏仿作品，并非官方证件', parodyColor: '#a31621', ribbon: null, accentLine: null
      },
      kr: {
        bg: '#f3ead8', line: '#c2a878', frame: '#8a6d3f', titleColor: '#5a4632',
        labelColor: '#97794e', valueColor: '#3d3226',
        titleMain: '대한민국', titleMainSize: 36, titleAlign: 'center', titleSub: 'REPUBLIC OF KOREA · 여권 PASSPORT',
        docWord: '', docWordSub: '',
        photo: { x: 64, y: 196, w: 240, h: 300 }, ghost: { x: 800, y: 148, w: 138, h: 138, op: 0.13 },
        motif: null,
        nameMode: 'single', nameLabels: [['성명', 'Name']],
        fields: [
          ['국적', 'Nationality', '대한민국'], ['성별', 'Sex', male ? '남' : '여'],
          ['카드 번호', 'Card No.', cardNo], ['유효기간', 'Date of expiry', '평생 유효'],
          ['발급일', 'Date of issue', r.dateDisp], ['발급 기관', 'Issuing authority', 'WORLD NAME RANK OFFICE']
        ],
        parodyNote: '패러디 샘플 — 공식 신분증이 아닙니다', parodyColor: '#b4503f', ribbon: null, accentLine: null
      }
    };
    return D[r.country];
  }

  function renderCard(r) {
    var c = COUNTRIES[r.country];
    var cardNo = r.jpSurnameRank != null
      ? 'RANK-' + ('0000' + r.jpSurnameRank).slice(-4)
      : 'RANK-RARE';
    var d = designsFor(r, cardNo);
    var p = d.photo;
    var fieldsX = p.x + p.w + 44;
    var upper = c.order === 'givenFirst';

    var nameArea = '';
    var displayNames = null;
    if (d.nameMode === 'split') {
      var sv = upper ? r.surnameOut.name.toUpperCase() : r.surnameOut.name;
      var gv = upper ? r.givenOut.name.toUpperCase() : r.givenOut.name;
      displayNames = { surname: sv, given: gv, full: null };
      nameArea =
        '<text x="' + fieldsX + '" y="208" font-family="' + LABEL_FONT + '" font-size="12" font-weight="500" letter-spacing=".8" fill="' + d.labelColor + '">' + esc(d.nameLabels[0][0]) +
          (d.nameLabels[0][1] ? ' <tspan font-size="9.5" opacity=".62">' + esc(d.nameLabels[0][1]) + '</tspan>' : '') + '</text>' +
        '<text id="surnameText" x="' + (fieldsX - 2) + '" y="240" font-family="' + VALUE_FONT + '" font-size="32" font-weight="700" letter-spacing="0" fill="' + d.valueColor + '">' + esc(sv) + '</text>' +
        '<text x="' + fieldsX + '" y="278" font-family="' + LABEL_FONT + '" font-size="12" font-weight="500" letter-spacing=".8" fill="' + d.labelColor + '">' + esc(d.nameLabels[1][0]) +
          (d.nameLabels[1][1] ? ' <tspan font-size="9.5" opacity=".62">' + esc(d.nameLabels[1][1]) + '</tspan>' : '') + '</text>' +
        '<text id="givenText" x="' + (fieldsX - 2) + '" y="310" font-family="' + VALUE_FONT + '" font-size="32" font-weight="700" letter-spacing="0" fill="' + d.valueColor + '">' + esc(gv) + '</text>' +
        '<path d="M' + fieldsX + ' 326H938" stroke="' + d.labelColor + '" stroke-width=".5" opacity=".5" fill="none"/>';
    } else {
      var fullName = r.surnameOut.name + r.givenOut.name;
      displayNames = { surname: null, given: null, full: fullName };
      nameArea =
        '<text x="' + fieldsX + '" y="212" font-family="' + LABEL_FONT + '" font-size="12" font-weight="500" letter-spacing=".8" fill="' + d.labelColor + '">' + esc(d.nameLabels[0][0]) +
          (d.nameLabels[0][1] ? ' <tspan font-size="9.5" opacity=".62">' + esc(d.nameLabels[0][1]) + '</tspan>' : '') + '</text>' +
        '<text id="fullNameText" x="' + (fieldsX - 2) + '" y="256" font-family="' + VALUE_FONT + '" font-size="36" font-weight="700" letter-spacing=".5" fill="' + d.valueColor + '">' + esc(fullName) + '</text>' +
        '<path d="M' + fieldsX + ' 276H938" stroke="' + d.labelColor + '" stroke-width=".5" opacity=".5" fill="none"/>';
    }
    state.displayNames = displayNames;

    var gridStartY = d.nameMode === 'split' ? 356 : 308;
    var grid = '';
    for (var i = 0; i < d.fields.length; i++) {
      var fx = fieldsX + (i % 2) * 316;
      var fy = gridStartY + Math.floor(i / 2) * 66;
      grid += field2(fx, fy, d.fields[i][0], d.fields[i][1], d.fields[i][2], d);
    }

    var header = '';
    if (d.titleAlign === 'left') {
      header =
        '<text x="64" y="94" font-family="' + TITLE_FONT + '" font-size="' + d.titleMainSize + '" font-weight="700" letter-spacing="4" fill="' + d.titleColor + '">' + esc(d.titleMain) + '</text>' +
        '<text x="66" y="122" font-family="' + LABEL_FONT + '" font-size="12.5" font-weight="500" letter-spacing="4" fill="' + d.labelColor + '">' + esc(d.titleSub) + '</text>' +
        '<text x="938" y="94" font-family="' + TITLE_FONT + '" font-size="30" font-weight="700" letter-spacing="6" fill="' + d.titleColor + '" text-anchor="end">' + esc(d.docWord) + '</text>' +
        '<text x="938" y="118" font-family="' + LABEL_FONT + '" font-size="9.5" font-weight="500" letter-spacing="2" fill="' + d.labelColor + '" text-anchor="end">' + esc(d.docWordSub) + '</text>';
    } else {
      header =
        '<text x="500" y="96" font-family="' + TITLE_FONT + '" font-size="' + d.titleMainSize + '" font-weight="700" letter-spacing="2" fill="' + d.titleColor + '" text-anchor="middle">' + esc(d.titleMain) + '</text>' +
        '<text x="500" y="124" font-family="' + LABEL_FONT + '" font-size="12.5" font-weight="500" letter-spacing="3" fill="' + d.labelColor + '" text-anchor="middle">' + esc(d.titleSub) + '</text>';
    }

    var ribbon = '';
    if (d.ribbon) {
      ribbon = '<rect x="30" y="140" width="313" height="4" fill="' + d.ribbon[0] + '"/>' +
        '<rect x="343" y="140" width="313" height="4" fill="' + d.ribbon[1] + '"/>' +
        '<rect x="656" y="140" width="314" height="4" fill="' + d.ribbon[2] + '"/>';
    }
    var accentLine = d.accentLine
      ? '<rect x="30" y="140" width="940" height="3" fill="' + d.accentLine + '" opacity=".85"/>'
      : '';

    var motif = '';
    if (d.motif) {
      motif = '<use href="#' + d.motif.kind + '" xlink:href="#' + d.motif.kind + '" transform="translate(' + d.motif.x + ',' + d.motif.y + ') scale(' + d.motif.scale + ')" opacity="' + d.motif.op + '"/>';
    }

    var parodyNote = d.parodyNote
      ? '<text x="500" y="562" font-size="10.5" letter-spacing="2" text-anchor="middle" fill="' + d.parodyColor + '" opacity=".9" font-family="' + SERIF_CJK + '">' + esc(d.parodyNote) + '</text>'
      : '';

    var svg =
    '<svg id="cardSvg" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 618" role="img" aria-label="変換結果カード">' +
      '<defs>' +
        '<clipPath id="cardClip"><rect width="1000" height="618" rx="3"/></clipPath>' +
        '<clipPath id="phClip"><rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '"/></clipPath>' +
        patternDefs(d.line) +
      '</defs>' +
      '<g clip-path="url(#cardClip)">' +
        '<rect width="1000" height="618" fill="' + d.bg + '"/>' +
        '<rect width="1000" height="618" fill="url(#sheen)"/>' +
        guillocheLayers(d.line, d.frame) +
        motif +
        ghostBlock(r, d.ghost) +
        '<rect width="1000" height="618" filter="url(#grain)" opacity=".35"/>' +
        // フレーム
        '<rect x="14" y="14" width="972" height="590" rx="2" fill="none" stroke="' + d.frame + '" stroke-width="1.3"/>' +
        '<rect x="20" y="20" width="960" height="578" rx="1" fill="none" stroke="' + d.frame + '" stroke-width=".4" opacity=".6"/>' +
        header +
        ribbon +
        accentLine +
        '<path d="M30 148H970" stroke="' + d.frame + '" stroke-width=".6" opacity=".55" fill="none"/>' +
        microBand(164, d.labelColor) +
        // 顔写真＋項目
        photoBlock(r, p, d.frame, d.line) +
        nameArea +
        grid +
        // PARODY 透かし（斜め・全面）
        '<text x="500" y="352" font-family="' + TITLE_FONT + '" font-size="112" font-weight="800" letter-spacing="8" fill="' + d.parodyColor + '" opacity=".08" text-anchor="middle" transform="rotate(-22 500 330)">PARODY</text>' +
        // ハンコ（写真の隅に重ねる）
        stampBlock(p.x + p.w - 2, p.y + p.h - 2, 1.2, r.dateDisp) +
        // フッター注記（全版共通）
        microBand(544, d.labelColor) +
        parodyNote +
        '<text x="500" y="588" font-family="' + LABEL_FONT + '" font-size="9" font-weight="500" letter-spacing="2.5" text-anchor="middle" fill="' + d.labelColor + '">PARODY / SAMPLE — NOT A GOVERNMENT DOCUMENT</text>' +
      '</g>' +
    '</svg>';

    var wrapEl = $('cardWrap');
    wrapEl.classList.remove('reconverting');
    wrapEl.innerHTML = '<div class="card-anim" id="cardAnim">' + svg + '</div>';
    if (d.nameMode === 'split') {
      fitText('surnameText', 592, 32);
      fitText('givenText', 592, 32);
    } else {
      fitText('fullNameText', 592, 36);
    }
  }

  function fitText(id, max, size) {
    var el = document.getElementById(id);
    if (!el) return;
    el.setAttribute('font-size', size);
    try {
      while (el.getComputedTextLength() > max && size > 14) {
        size -= 2;
        el.setAttribute('font-size', size);
      }
    } catch (e) { /* 測れない環境ではそのまま */ }
  }

  /* ---------- 発行アニメーション（v6参照実装の流れ） ---------- */
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function setIssue(text) {
    var el = $('issueStatus');
    if (el) el.textContent = text;
  }

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    state.animTimers.push(id);
    return id;
  }

  function clearAnim() {
    state.animTimers.forEach(clearTimeout);
    state.animTimers = [];
    state.animIntervals.forEach(clearInterval);
    state.animIntervals = [];
    ['cardAnim', 'photoImg', 'photoCoarse', 'stampG'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getAnimations) {
        el.getAnimations().forEach(function (a) { a.cancel(); });
      }
    });
  }

  // スロット用の文字プール（対象文字列の文字種に合わせる）
  function slotCharsFor(target) {
    if (!target) return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (/[가-힣]/.test(target)) return '가나다라마바사아자차카타파하도하민준서연지우현승';
    if (/[一-鿿]/.test(target)) return '佐藤鈴木高橋田中渡辺山本中村小林加藤吉田山田山口松本井上木村林斎藤清水王李刘陈杨黄赵周吴徐孙胡朱高何郭罗梁宋郑谢韩唐冯董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎余潘杜戴夏钟汪田任姜范方石姚谭廖邹熊金陆郝孔白崔康毛邱秦江史顾侯邵孟龙万段钱汤尹黎易常武莫贺赖龚文一郎太子花美健翔陽凛葵蓮颯太悠真大和光明日香雪結愛莉乃';
    return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  }

  function scrambleText(target) {
    if (!target) return target;
    var chars = slotCharsFor(target);
    var s = '';
    for (var i = 0; i < target.length; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function slotText(el, target, duration, done) {
    if (!el || target == null) { if (done) done(); return; }
    var iv = setInterval(function () { el.textContent = scrambleText(target); }, 45);
    state.animIntervals.push(iv);
    later(function () {
      clearInterval(iv);
      el.textContent = target;
      if (done) done();
    }, duration);
  }

  // アニメーション状態をすべて解き、最終静止状態に固定する（PNG書き出し前にも使う）
  function forceFinalState() {
    clearAnim();
    var dn = state.displayNames;
    if (dn) {
      var f = document.getElementById('fullNameText');
      if (f && dn.full != null) f.textContent = dn.full;
      var s = document.getElementById('surnameText');
      if (s && dn.surname != null) s.textContent = dn.surname;
      var g = document.getElementById('givenText');
      if (g && dn.given != null) g.textContent = dn.given;
    }
    var img = document.getElementById('photoImg');
    if (img) { img.style.opacity = '1'; img.style.filter = 'none'; }
    var co = document.getElementById('photoCoarse');
    if (co) co.setAttribute('opacity', '0');
    var st = document.getElementById('stampG');
    if (st) { st.setAttribute('opacity', '.92'); st.style.transform = 'none'; }
    var ca = document.getElementById('cardAnim');
    if (ca) ca.style.transform = 'none';
    var cw = $('cardWrap');
    if (cw) cw.style.overflow = '';
    state.animating = false;
  }

  function playIssueAnimation(isReroll) {
    var t = T();
    clearAnim();
    if (reduceMotion || typeof Element === 'undefined' || !Element.prototype.animate) {
      forceFinalState();
      setIssue(isReroll ? t.animRerolled : t.animIssued);
      return;
    }
    var dn = state.displayNames || {};
    var surnameEl = document.getElementById('surnameText');
    var givenEl = document.getElementById('givenText');
    var fullEl = document.getElementById('fullNameText');

    if (isReroll) {
      // 再抽選は名前スロットのみ短く再生
      state.animating = true;
      setIssue(t.animRerolling);
      var pending = 0;
      var fin = function () {
        if (--pending <= 0) { state.animating = false; setIssue(t.animRerolled); }
      };
      if (fullEl) {
        pending = 1;
        slotText(fullEl, dn.full, 520, fin);
      } else {
        pending = 2;
        slotText(surnameEl, dn.surname, 520, fin);
        slotText(givenEl, dn.given, 520, fin);
      }
      return;
    }

    state.animating = true;
    setIssue(t.animInquiry);
    var wrap = $('cardWrap');
    var anim = document.getElementById('cardAnim');
    var img = document.getElementById('photoImg');
    var coarse = document.getElementById('photoCoarse');
    var stamp = document.getElementById('stampG');
    // 初期状態（発行口の中・未印刷・スタンプなし・名前はスクランブル）
    if (anim) anim.style.transform = 'translateY(106%) rotate(1.6deg)';
    if (wrap) wrap.style.overflow = 'hidden';
    if (img) img.style.opacity = '0.08';
    if (coarse) coarse.setAttribute('opacity', '0.85');
    if (stamp) { stamp.setAttribute('opacity', '0'); stamp.style.transform = 'scale(2.2) rotate(-18deg)'; }
    if (surnameEl) surnameEl.textContent = scrambleText(dn.surname);
    if (givenEl) givenEl.textContent = scrambleText(dn.given);
    if (fullEl) fullEl.textContent = scrambleText(dn.full);

    /* 1. 照会フェーズ（約0.7秒） */
    later(function () { setIssue(t.animChecking); }, 350);
    /* 2. カード発行スライド */
    later(function () {
      if (!anim) return;
      var a = anim.animate([
        { transform: 'translateY(106%) rotate(1.6deg)' },
        { transform: 'translateY(-1.2%) rotate(-.35deg)', offset: .78 },
        { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 600, easing: 'cubic-bezier(.22,.9,.26,1)', fill: 'forwards' });
      a.onfinish = function () {
        anim.style.transform = 'none';
        if (wrap) wrap.style.overflow = '';
      };
    }, 450);
    /* 3+4. 名前スロット＆写真の段階印刷 */
    later(function () {
      setIssue(t.animPrinting);
      if (img) {
        var pa = img.animate([
          { opacity: .08, filter: 'brightness(1.55) contrast(.5)' },
          { opacity: 1, filter: 'brightness(1) contrast(1)' }
        ], { duration: 1100, easing: 'steps(7, end)', fill: 'forwards' });
        pa.onfinish = function () { img.style.opacity = '1'; img.style.filter = 'none'; };
      }
      if (coarse) {
        var ca = coarse.animate([
          { opacity: .85 }, { opacity: 0 }
        ], { duration: 1100, easing: 'steps(5, end)', fill: 'forwards' });
        ca.onfinish = function () { coarse.setAttribute('opacity', '0'); };
      }
      if (fullEl) {
        slotText(fullEl, dn.full, 1000, null);
      } else {
        slotText(surnameEl, dn.surname, 550, function () {
          slotText(givenEl, dn.given, 600, null);
        });
      }
    }, 1050);
    /* 5. スタンプ落下＋カード微振動 */
    later(function () {
      if (!stamp) { state.animating = false; setIssue(t.animIssued); return; }
      stamp.setAttribute('opacity', '.92');
      var sa = stamp.animate([
        { transform: 'scale(2.2) rotate(-18deg)', opacity: 0 },
        { transform: 'scale(1.45) rotate(-7deg)', opacity: .92, offset: .55 },
        { transform: 'scale(1) rotate(0deg)', opacity: .92 }
      ], { duration: 230, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' });
      sa.onfinish = function () {
        stamp.style.transform = 'none';
        if (anim) {
          anim.animate([
            { transform: 'translate(0,0) rotate(0deg)' },
            { transform: 'translate(.6px,1.6px) rotate(.18deg)', offset: .3 },
            { transform: 'translate(-.5px,.6px) rotate(-.12deg)', offset: .6 },
            { transform: 'translate(0,0) rotate(0deg)' }
          ], { duration: 260, easing: 'ease-out' });
        }
        later(function () { state.animating = false; setIssue(t.animIssued); }, 200);
      };
    }, 2320);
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
        canvas.width = 1000 * scale;
        canvas.height = 618 * scale;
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

  function downloadBlob(b) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = fileName();
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  /* スマート保存: 共有シート → iOSモーダル → ダウンロード の順に振り分け */
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function openSaveModal(b) {
    if (!saveModal || !saveModalImg) { downloadBlob(b); return; }
    if (saveModalImg.src) URL.revokeObjectURL(saveModalImg.src);
    saveModalImg.src = URL.createObjectURL(b);
    saveModal.style.display = 'flex';
  }

  function closeSaveModal() {
    if (!saveModal) return;
    saveModal.style.display = 'none';
    if (saveModalImg && saveModalImg.src) {
      URL.revokeObjectURL(saveModalImg.src);
      saveModalImg.removeAttribute('src');
    }
  }

  if (saveModalClose) saveModalClose.addEventListener('click', closeSaveModal);
  if (saveModal) {
    saveModal.addEventListener('click', function (e) {
      if (e.target === saveModal) closeSaveModal();
    });
  }

  saveBtn.addEventListener('click', function () {
    // アニメーション途中でも、書き出すのは必ず最終静止状態
    var wasAnimating = state.animating;
    forceFinalState();
    if (wasAnimating) setIssue(T().animIssued);
    cardToPngBlob().then(function (b) {
      var file = new File([b], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: T().h1 }).catch(function () {});
      } else if (isIOS()) {
        openSaveModal(b);
      } else {
        downloadBlob(b);
      }
    }).catch(function () { msgEl.textContent = T().msgPngFailed; });
  });

  /* SNS別シェア: 各サービスの投稿画面を新しいタブで開く */
  function openSns(sns) {
    if (!state.lastResult) return;
    var url = snsShareUrl(sns, state.uiLang, state.lastResult);
    if (url) window.open(url, '_blank', 'noopener');
  }
  if (shareXBtn) shareXBtn.addEventListener('click', function () { openSns('x'); });
  if (shareThreadsBtn) shareThreadsBtn.addEventListener('click', function () { openSns('threads'); });
  if (shareLineBtn) shareLineBtn.addEventListener('click', function () { openSns('line'); });

  /* 画像つきシェア: Web Share API の files 共有でカードPNGを添付して投稿できるようにする */
  function showShareImgHint() {
    var el = $('shareImgHint');
    if (!el) return;
    el.textContent = T().shareImgHint;
    el.style.display = '';
  }
  if (shareImgBtn) shareImgBtn.addEventListener('click', function () {
    // 保存と同様、アニメーション途中でも書き出すのは必ず最終静止状態
    var wasAnimating = state.animating;
    forceFinalState();
    if (wasAnimating) setIssue(T().animIssued);
    cardToPngBlob().then(function (b) {
      var file = new File([b], fileName(), { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        // 汎用のシェア文（snsText流用）にハッシュタグとサイトURLを付けて共有シートを開く。
        // （intent URL と違い files 共有では URL が自動で付かないため text 側に入れる）
        // ユーザーがキャンセルした場合（AbortError 等）は何もしない。
        var payload = { files: [file] };
        if (state.lastResult) payload.text = snsTextFor(state.uiLang, state.lastResult) + '\n#なまえパスポート\n' + SITE_URL;
        navigator.share(payload).catch(function () {});
      } else if (isIOS()) {
        // files共有が使えない環境では保存フローに流し、添付を促すヒントを出す
        openSaveModal(b);
        showShareImgHint();
      } else {
        downloadBlob(b);
        showShareImgHint();
      }
    }).catch(function () { msgEl.textContent = T().msgPngFailed; });
  });

  applyLang(state.uiLang);
}
