'use strict';
const members = ['野中美希','小田さくら','岡村ほまれ','山﨑愛生','櫻井梨央','井上春華','弓桁朱琴','杉原明紗','安田美結','鈴木もあ','石川華望'];
const otherMembers = members.filter(name => name !== '小田さくら');
const groups = [
  ['臨時店先行販売', [
    ['ミニフォトセット（4枚）',600,['小田さくら'],null,352],
    ['ミニフォトセット（3枚）',450,otherMembers,null,355],
    ['トートバッグ',1300,null,null,363,'価格要確認']
  ]],
  ['小田さくら 卒業記念', [
    ['ポストカード5枚セット',1200,['ライブ A','ライブ B','ライブ C','ライブ D','卒業記念'],null,[371,374,377,380,383]],
    ['アクリルスタンドパネル',2500,null,null,392],
    ['フィギュアスタンドキーホルダー',1300,['Tokyoという片隅','二十歳のモーニング娘。','青春Night','春 〜BEST WISHES！〜','人間関係No way way'],null,[402,408,414,420,426]],
    ['フィギュアスタンドキーホルダー（ショップオリジナル卒業記念衣装）',1500,null,null,432]
  ]],
  ['生写真', [
    ['幸せでいてね 小田さくらさん（L判10枚セット）',2500,null,null,442]
  ]],
  ['フィギュアスタンドキーホルダー', [
    ['Lonely...But not Alone（カラフル衣装）',1300,members.slice(0,8),1,451],
    ['Lonely...But not Alone（青衣装）',1300,members,1,463],
    ['YesかNoか私か（パステル衣装）',1300,members,1,474],
    ['YesかNoか私か（ベージュ・ピンク衣装）',1300,members,1,485,'価格要確認'],
    ['ショップオリジナル ギークコア',1300,members,1,491]
  ]],
  ['季節・メンバーグッズ', [
    ['2026クリスマスカード＆フォト',1300,members,null,500,'価格要確認'],
    ['おなまえ缶バッジ',1300,members,null,509,'価格要確認']
  ]],
  ['コレクション（ランダム）', [
    ['モーニング娘。衣装キーホルダー第二弾',1200,null,3,519,'',true]
  ]]
];
const key = 'helloshop-212048-v1';
const get = id => document.getElementById(id);
let state = {};
try { state = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
let saved = state.items || {};
const yen = new Intl.NumberFormat('ja-JP',{style:'currency',currency:'JPY'});
const rows = [];
const sections = [];
const memberGroups = [];
const imagePreferenceKey = key+'-show-images';
const officialImagesEnabled = window.officialImagesEnabled === true;
const normalize = text => text.normalize('NFKC').replaceAll('﨑','崎').toLowerCase();
function productImage(source) {
  const img = document.createElement('img');
  img.className = 'product-thumb';
  img.src = source;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.width = 56;
  img.height = 56;
  return img;
}
function save() {
  try {
    localStorage.setItem(key,JSON.stringify({items:saved,note:get('note').value}));
    get('save-status').textContent = '個数とメモはこのブラウザに自動保存';
    return true;
  } catch {
    get('save-status').textContent = 'ブラウザに保存できませんでした';
    return false;
  }
}
function refresh() {
  const words = normalize(get('search').value).trim().split(/\s+/);
  const receipt = get('receipt');
  const lines = document.createDocumentFragment();
  let total = 0;
  let count = 0;
  let visible = 0;
  for (const row of rows) {
    const lineTotal = row.price * row.qty;
    const matches = words.every(word => row.search.includes(word));
    row.element.hidden = !matches || (get('selected').checked && !row.qty);
    if (!row.element.hidden) visible++;
    const wrapsAtZero = row.qty === 0 && row.officialLimit;
    row.minus.disabled = row.qty === 0 && !row.officialLimit;
    row.minus.setAttribute('aria-label', row.label+(wrapsAtZero ? ' 上限の'+row.officialLimit+'点にする' : ' 1点減らす'));
    row.plus.disabled = row.qty === row.limit;
    row.sub.textContent = row.qty ? ' · 小計 '+yen.format(lineTotal) : '';
    if (!row.qty) continue;
    total += lineTotal;
    count += row.qty;
    const line = document.createElement('li');
    line.innerHTML = '<div class="receipt-product"><strong></strong><span></span></div><span class="receipt-qty"></span><b></b>';
    line.querySelector('strong').textContent = row.label;
    const memo = saved[row.id]?.memo;
    line.querySelector('.receipt-product span').textContent = [yen.format(row.price)+' / 点', row.priceNote, memo].filter(Boolean).join(' · ');
    line.querySelector('.receipt-qty').textContent = '×'+row.qty;
    line.querySelector('b').textContent = yen.format(lineTotal);
    if (officialImagesEnabled) line.prepend(productImage(row.imageSource));
    lines.append(line);
  }
  for (const section of sections) section.hidden = !section.querySelector('.item:not([hidden])');
  for (const group of memberGroups) {
    group.element.hidden = group.rows.every(row => row.element.hidden);
    const picked = group.rows.reduce((sum, row) => sum + row.qty, 0);
    group.count.textContent = picked ? ' · 選択 '+picked+'点' : '';
  }
  get('empty').hidden = visible > 0;
  receipt.replaceChildren(lines);
  get('receipt-empty').hidden = count > 0;
  get('receipt-total').textContent = get('total').textContent = yen.format(total);
  get('receipt-count').textContent = get('count').textContent = count+'点';
}
for (const [group, products, notice] of groups) {
  const section = document.createElement('section');
  section.className = 'category';
  section.innerHTML = '<h3></h3>';
  section.firstChild.textContent = group;
  if (notice) {
    const detail = document.createElement('p');
    detail.className = 'meta';
    detail.textContent = notice;
    section.append(detail);
  }
  for (const [name,price,variants,officialLimit,images,priceNote,randomPack] of products) {
    const imageFor = index => 'products/'+(Array.isArray(images) ? images[index] : images)+'.webp';
    let memberGroup;
    if (variants?.length > 1) {
      const element = document.createElement('details');
      element.className = 'member-group';
      element.innerHTML = '<summary><strong></strong><span class="meta"></span></summary><div class="member-options"></div>';
      element.querySelector('strong').textContent = name;
      if (officialImagesEnabled) element.querySelector('summary').prepend(productImage(imageFor(0)));
      const info = element.querySelector('.meta');
      info.append(yen.format(price)+' · '+variants.length+'種'+(priceNote ? ' · '+priceNote : ''));
      const count = document.createElement('span');
      info.append(count);
      memberGroup = {element,count,rows:[]};
      memberGroups.push(memberGroup);
      section.append(element);
    }
    for (const [variantIndex, variant] of (variants || ['']).entries()) {
      const imageSource = imageFor(variantIndex);
      const id = [group,name,variant].join('|');
      const label = variant ? name+'（'+variant+'）' : name;
      const element = document.createElement('div');
      element.className = 'item';
      element.innerHTML = '<div class="item-head"><div><div class="item-name"></div><span class="variant"></span><span class="meta"></span><span class="sub"></span></div><div class="controls"><button type="button">−</button><input class="qty" type="number" min="0" step="1" inputmode="numeric"><button type="button">＋</button></div></div><details><summary></summary><input class="memo" type="text" placeholder="例：友人の分も購入"></details>';
      element.querySelector('.item-name').textContent = name;
      if (officialImagesEnabled) element.querySelector('.item-head').prepend(productImage(imageSource));
      element.querySelector('.item-name').hidden = Boolean(memberGroup);
      element.querySelector('.variant').textContent = variant;
      element.querySelector('.meta').textContent = yen.format(price)+(officialLimit ? ' · 1会計'+officialLimit+'点まで' : '')+(priceNote ? ' · '+priceNote : '');
      const [minus,plus] = element.querySelectorAll('button');
      const input = element.querySelector('.qty');
      const memo = element.querySelector('.memo');
      const memoTitle = element.querySelector('summary');
      const limit = officialLimit || 9999;
      const clamp = value => Math.min(limit,Math.max(0,Math.floor(Number(value)||0)));
      const row = {id,element,label,price,limit,officialLimit,imageSource,priceNote,qty:clamp(saved[id]?.qty),minus,plus,sub:element.querySelector('.sub'),search:normalize(group+' '+label)};
      row.randomPack = Boolean(randomPack);
      input.value = row.qty;
      input.max = limit;
      memo.value = saved[id]?.memo || '';
      memoTitle.textContent = memo.value ? 'メモあり' : '商品メモ';
      for (const [control,action] of [[input,'購入個数'],[plus,'1点増やす'],[memo,'商品メモ']]) {
        control.setAttribute('aria-label',label+' '+action);
      }
      function storeItem() {
        if (row.qty || memo.value) saved[id] = {qty:row.qty,memo:memo.value};
        else delete saved[id];
        save();
      }
      row.restore = entry => {
        row.qty = entry?.qty ?? 0;
        input.value = row.qty;
        memo.value = entry?.memo ?? '';
        memoTitle.textContent = memo.value ? 'メモあり' : '商品メモ';
      };
      function setQty(value) {
        row.qty = clamp(value);
        if (input.value !== '' || value !== '') input.value = row.qty;
        storeItem();
        refresh();
      }
      minus.onclick = () => setQty(row.qty === 0 ? (officialLimit ?? 0) : row.qty-1);
      plus.onclick = () => setQty(row.qty+1);
      input.oninput = () => setQty(input.value);
      input.onblur = () => { input.value = row.qty; };
      memo.oninput = () => {
        memoTitle.textContent = memo.value ? 'メモあり' : '商品メモ';
        storeItem();
      };
      rows.push(row);
      if (memberGroup) {
        memberGroup.rows.push(row);
        memberGroup.element.querySelector('.member-options').append(element);
      } else {
        section.append(element);
      }
    }
  }
  sections.push(section);
  get('catalog').append(section);
}
const empty = document.createElement('p');
empty.id = 'empty';
empty.textContent = '該当する商品がありません。';
get('catalog').append(empty);
get('note').value = state.note || '';
get('note').oninput = save;
function filterCatalog() {
  refresh();
  const filtering = get('search').value.trim() || get('selected').checked;
  for (const group of memberGroups) group.element.open = Boolean(filtering && !group.element.hidden);
}
get('search').oninput = filterCatalog;
get('selected').onchange = filterCatalog;
const imageToggle = get('show-product-images');
imageToggle.checked = officialImagesEnabled;
get('image-toggle-label').hidden = !officialImagesEnabled;
try {
  const preference = localStorage.getItem(imagePreferenceKey);
  if (officialImagesEnabled && (preference === '1' || preference === '0')) imageToggle.checked = preference === '1';
} catch {}
function updateImageVisibility() {
  const visible = officialImagesEnabled && imageToggle.checked;
  document.documentElement.classList.toggle('hide-product-images', !visible);
}
imageToggle.onchange = () => {
  updateImageVisibility();
  try { localStorage.setItem(imagePreferenceKey,imageToggle.checked ? '1' : '0'); } catch {}
};
updateImageVisibility();
get('open-receipt').onclick = () => {
  refresh();
  get('purchase-dialog').showModal();
};
const transferPrefix = 'HELLOSHOP212048-1.';
const transferField = get('transfer-code');
const transferStatus = get('transfer-status');
get('copy-transfer').onclick = async () => {
  const data = JSON.stringify({items:saved,note:get('note').value});
  const bytes = new TextEncoder().encode(data);
  transferField.value = transferPrefix + btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  try {
    await navigator.clipboard.writeText(transferField.value);
    transferStatus.textContent = '引き継ぎコードをコピーしました。';
  } catch {
    transferField.focus();
    transferField.select();
    transferStatus.textContent = 'コードを選択しました。ブラウザのコピー操作でコピーしてください。';
  }
};
get('restore-transfer').onclick = () => {
  const code = transferField.value.replace(/\s+/g,'');
  let imported;
  try {
    if (!code.startsWith(transferPrefix)) throw new Error();
    const bytes = Uint8Array.from(atob(code.slice(transferPrefix.length)), letter => letter.charCodeAt(0));
    imported = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if (typeof imported?.note !== 'string' || !imported.items || Array.isArray(imported.items) || typeof imported.items !== 'object') throw new Error();
    const limits = new Map(rows.map(row => [row.id,row.limit]));
    for (const [id, entry] of Object.entries(imported.items)) {
      if (!limits.has(id) || !Number.isInteger(entry?.qty) || entry.qty < 0 || entry.qty > limits.get(id) || typeof entry.memo !== 'string') throw new Error();
    }
  } catch {
    transferStatus.textContent = '引き継ぎコードを読み取れません。元のブラウザで作ったコードをすべて貼り付けてください。';
    return;
  }
  if ((Object.keys(saved).length || get('note').value) &&
      !window.confirm('このブラウザの購入個数とメモを、引き継ぎコードの内容で上書きしますか？')) return;
  saved = imported.items;
  get('note').value = imported.note;
  for (const row of rows) row.restore(saved[row.id]);
  const persisted = save();
  refresh();
  transferField.value = '';
  transferStatus.textContent = persisted ? '購入個数とメモを復元しました。' : '復元しましたが、このブラウザに保存できませんでした。';
};
const gachaDialog = get('gacha-dialog');
const gachaForm = get('gacha-form');
const gachaMode = get('gacha-mode');
const gachaBudget = get('gacha-budget');
const gachaProducts = get('gacha-products');
const gachaStatus = get('gacha-status');
const gachaResults = get('gacha-results');
const gachaAdd = get('gacha-add');
const gachaRoll = gachaForm.querySelector('button');
let proposal = [];
const productChoices = rows.filter(row => row.randomPack).map(row => {
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = true;
  label.append(checkbox,' '+row.label);
  gachaProducts.append(label);
  return {row,checkbox};
});
const gachaOpen = document.createElement('button');
gachaOpen.type = 'button';
gachaOpen.className = 'gacha-button';
gachaOpen.textContent = 'ランダムグッズガチャ';
gachaOpen.setAttribute('aria-haspopup','dialog');
document.querySelector('.filters').append(gachaOpen);
gachaOpen.onclick = () => gachaDialog.showModal();

function chooseGoods(candidates, budget, maximize = false) {
  const samplesByValue = new Map();
  const counts = [];
  function tryQuantities(index, total, quantity) {
    if (index === candidates.length) {
      if (!quantity) return;
      const value = maximize ? total : quantity;
      const sample = samplesByValue.get(value) || {combinations:0,counts:[]};
      sample.combinations++;
      if (Math.random() < 1/sample.combinations) sample.counts = counts.slice();
      samplesByValue.set(value,sample);
      return;
    }
    const row = candidates[index];
    const max = Math.min(row.limit, Math.floor((budget-total)/row.price));
    for (let qty = 0; qty <= max; qty++) {
      counts[index] = qty;
      tryQuantities(index+1, total+qty*row.price, quantity+qty);
    }
  }
  tryQuantities(0,0,0);
  if (!samplesByValue.size) return [];
  const highest = maximize ? Math.max(...samplesByValue.keys()) : 0;
  const tolerance = maximize ? Math.min(...candidates.map(row => row.price)) : 0;
  const samples = [...samplesByValue.entries()]
    .filter(([value]) => !maximize || value >= highest-tolerance)
    .map(([,sample]) => sample);
  const chosen = samples[Math.floor(Math.random()*samples.length)].counts;
  return chosen.map((qty,index) => ({row:candidates[index],qty})).filter(item => item.qty);
}

function drawQuantities(candidates) {
  if (!candidates.length) return [];
  const ranges = candidates.map(row => row.limit+1);
  const combinations = ranges.reduce((total,range) => total*range,1);
  // The all-zero combination is index 0. Sample the remaining combinations uniformly.
  let index = 1+Math.floor(Math.random()*(combinations-1));
  return candidates.map((row,i) => {
    const qty = index % ranges[i];
    index = Math.floor(index/ranges[i]);
    return {row,qty};
  }).filter(item => item.qty);
}

function clearProposal() {
  proposal = [];
  gachaResults.replaceChildren();
  gachaStatus.textContent = '';
  gachaAdd.hidden = true;
  gachaRoll.textContent = 'ガチャを回す';
}
function updateGachaMode() {
  const byBudget = gachaMode.value !== 'quantity';
  get('gacha-budget-label').hidden = !byBudget;
  gachaBudget.disabled = !byBudget;
  const help = {
    budget: '予算を上限に、合計点数と組み合わせを抽選します。',
    maximum: '予算内で高めの組み合わせを抽選します。予算ぴったりの候補があっても、おつりが出ることがあります。',
    quantity: '各商品の購入上限内で個数を抽選します。'
  };
  get('gacha-help').textContent = help[gachaMode.value]+' 反映すると、結果に出た商品の個数を上書きします。';
}
gachaForm.oninput = () => {
  updateGachaMode();
  clearProposal();
};
updateGachaMode();
gachaForm.onsubmit = event => {
  event.preventDefault();
  const byBudget = gachaMode.value !== 'quantity';
  const budget = gachaBudget.valueAsNumber;
  if (byBudget && (!Number.isSafeInteger(budget) || budget < 1)) return;
  clearProposal();
  const selected = productChoices.filter(choice => choice.checkbox.checked).map(choice => choice.row);
  if (!selected.length) {
    gachaStatus.textContent = '対象グッズを1種類以上選んでください。';
    return;
  }
  proposal = byBudget ? chooseGoods(selected,budget,gachaMode.value === 'maximum') : drawQuantities(selected);
  if (!proposal.length) {
    gachaStatus.textContent = '予算内で追加できるグッズがありません。';
    return;
  }
  let total = 0;
  let count = 0;
  for (const {row,qty} of proposal) {
    const subtotal = row.price*qty;
    total += subtotal;
    count += qty;
    const line = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = row.label+' × '+qty;
    const price = document.createElement('strong');
    price.textContent = yen.format(subtotal);
    if (officialImagesEnabled) line.append(productImage(row.imageSource));
    line.append(name,price);
    gachaResults.append(line);
  }
  gachaStatus.textContent = '税込 '+yen.format(total)+'（'+count+'点）'+(byBudget ? ' · 残り '+yen.format(budget-total) : '');
  gachaAdd.hidden = false;
  gachaRoll.textContent = 'もう一度回す';
};
gachaAdd.onclick = () => {
  for (const {row,qty} of proposal) {
    const entry = {qty,memo:saved[row.id]?.memo || ''};
    saved[row.id] = entry;
    row.restore(entry);
  }
  const updated = proposal.length;
  clearProposal();
  const persisted = save();
  refresh();
  gachaStatus.textContent = updated+'種類の購入予定数を上書きしました。'+(persisted ? '' : ' ブラウザへの保存に失敗しました。');
};
gachaDialog.addEventListener('close',clearProposal);
refresh();
