'use strict';
const members = ['野中美希','小田さくら','岡村ほまれ','山﨑愛生','櫻井梨央','井上春華','弓桁朱琴','杉原明紗','安田美結','鈴木もあ','石川華望'];
const otherMembers = members.filter(name => name !== '小田さくら');
const groups = [
  ['臨時店先行販売', [
    ['ミニフォトセット（4枚）',600,['小田さくら'],null,352],
    ['ミニフォトセット（3枚）',300,otherMembers,null,355],
    ['トートバッグ',3000,null,null,363]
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
    ['YesかNoか私か（ベージュ・ピンク衣装）',1300,members,1,485],
    ['ショップオリジナル ギークコア',1300,members,1,491]
  ]],
  ['季節・メンバーグッズ', [
    ['2026クリスマスカード＆フォト',800,members,null,500],
    ['おなまえ缶バッジ',500,members,null,509]
  ]],
  ['コレクション（ランダム）', [
    ['モーニング娘。衣装キーホルダー第二弾',1200,null,3,519]
  ]]
];
// Keep the original catalog keys so saved plans and transfer codes still work.
const displayNames = new Map([
  ['ミニフォトセット（3枚）','ミニフォトセット（2枚）'],
  ['Lonely...But not Alone（カラフル衣装）','Lonely...But not Alone 【A】'],
  ['Lonely...But not Alone（青衣装）','Lonely...But not Alone 【B】'],
  ['YesかNoか私か（パステル衣装）','YesかNoか私か 【A】'],
  ['YesかNoか私か（ベージュ・ピンク衣装）','YesかNoか私か 【B】']
]);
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
    line.querySelector('.receipt-product span').textContent = [yen.format(row.price)+' / 点', memo].filter(Boolean).join(' · ');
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
  get('open-counter').hidden = !count;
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
  for (const [name,price,variants,officialLimit,images] of products) {
    const displayName = displayNames.get(name) ?? name;
    const imageFor = index => 'products/'+(Array.isArray(images) ? images[index] : images)+'.webp';
    let memberGroup;
    if (variants?.length > 1) {
      const element = document.createElement('details');
      element.className = 'member-group';
      element.innerHTML = '<summary><strong></strong><span class="meta"></span></summary><div class="member-options"></div>';
      element.querySelector('strong').textContent = displayName;
      if (officialImagesEnabled) element.querySelector('summary').prepend(productImage(imageFor(0)));
      const info = element.querySelector('.meta');
      info.append(yen.format(price)+' · '+variants.length+'種');
      const count = document.createElement('span');
      info.append(count);
      memberGroup = {element,count,rows:[]};
      memberGroups.push(memberGroup);
      section.append(element);
    }
    for (const [variantIndex, variant] of (variants || ['']).entries()) {
      const imageSource = imageFor(variantIndex);
      const id = [group,name,variant].join('|');
      const label = variant ? displayName+'（'+variant+'）' : displayName;
      const element = document.createElement('div');
      element.className = 'item';
      element.innerHTML = '<div class="item-head"><div><div class="item-name"></div><span class="variant"></span><span class="meta"></span><span class="sub"></span></div><div class="controls"><button type="button">−</button><input class="qty" type="number" min="0" step="1" inputmode="numeric"><button type="button">＋</button></div></div><details><summary></summary><input class="memo" type="text" placeholder="例：友人の分も購入"></details>';
      element.querySelector('.item-name').textContent = displayName;
      if (officialImagesEnabled) element.querySelector('.item-head').prepend(productImage(imageSource));
      element.querySelector('.item-name').hidden = Boolean(memberGroup);
      element.querySelector('.variant').textContent = variant;
      element.querySelector('.meta').textContent = yen.format(price)+(officialLimit ? ' · 1会計'+officialLimit+'点まで' : '');
      const [minus,plus] = element.querySelectorAll('button');
      const input = element.querySelector('.qty');
      const memo = element.querySelector('.memo');
      const memoTitle = element.querySelector('summary');
      const limit = officialLimit || 9999;
      const clamp = value => Math.min(limit,Math.max(0,Math.floor(Number(value)||0)));
      const counterName = group === 'フィギュアスタンドキーホルダー' ? displayName+' フィギュアスタンドキーホルダー' :
        group === '小田さくら 卒業記念' ? '小田さくら '+displayName : displayName;
      const row = {id,element,label,counterName,variant,price,limit,officialLimit,imageSource,qty:clamp(saved[id]?.qty),minus,plus,sub:element.querySelector('.sub'),search:normalize(group+' '+label)};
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
const counterDialog = get('counter-dialog');
const counterList = get('counter-list');
const counterTotal = get('counter-total');
const counterStatus = get('counter-status');
const counterPreview = get('counter-preview');
const counterDownload = get('counter-download');
const counterPhoto = get('counter-photo');
const counterFallback = get('counter-copy-fallback');
const counterVenue = counterDialog.querySelector('.counter-venue').textContent;
let counterItems = [];
let counterImageUrl;
let counterShareData;

get('open-counter').onclick = () => {
  counterItems = rows.filter(row => row.qty > 0).map(({counterName,variant,qty,price}) => ({counterName,variant,qty,price}));
  const count = counterItems.reduce((sum,item) => sum+item.qty,0);
  const total = counterItems.reduce((sum,item) => sum+item.qty*item.price,0);
  counterTotal.textContent = '合計 '+count+'点　税込 '+yen.format(total);
  counterList.replaceChildren(...counterItems.map(item => {
    const line = document.createElement('li');
    const product = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = item.counterName;
    product.append(name);
    if (item.variant) {
      const variant = document.createElement('span');
      variant.textContent = item.variant;
      product.append(variant);
    }
    const quantity = document.createElement('b');
    quantity.textContent = item.qty+'点';
    line.append(product,quantity);
    return line;
  }));
  counterStatus.textContent = '';
  counterDialog.showModal();
};

get('counter-copy').onclick = async () => {
  const items = counterItems;
  const lines = counterItems.map(item => item.counterName+(item.variant ? '（'+item.variant+'）' : '')+' × '+item.qty+'点');
  const order = ['注文メモ',counterVenue,'',...lines,'',counterTotal.textContent].join('\n');
  counterFallback.value = order;
  counterFallback.hidden = false;
  try {
    await navigator.clipboard.writeText(order);
    if (counterDialog.open && counterItems === items) {
      counterStatus.textContent = '注文メモをコピーしました。下のテキストから手動でもコピーできます。';
    }
  } catch {
    if (!counterDialog.open || counterItems !== items) return;
    counterFallback.focus();
    counterFallback.select();
    counterFallback.setSelectionRange(0,order.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    counterStatus.textContent = copied ? '注文メモをコピーしました。' :
      '下のテキストを長押しして「すべてを選択」→「コピー」を選んでください。';
  }
};

function wrapImageText(context, text, width) {
  const lines = [];
  let line = '';
  for (const character of text) {
    if (line && context.measureText(line+character).width > width) {
      lines.push(line);
      line = '';
    }
    line += character;
  }
  if (line) lines.push(line);
  return lines;
}

function makeCounterImage(items) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = 720;
  const nameFont = 'bold 26px system-ui, sans-serif';
  context.font = nameFont;
  const blocks = items.map(item => {
    const lines = wrapImageText(context,item.counterName,520);
    return {lines,item,height:Math.max(66,lines.length*34+(item.variant ? 34 : 0)+28)};
  });
  canvas.height = 202+blocks.reduce((height,block) => height+block.height,0);
  context.fillStyle = '#fff';
  context.fillRect(0,0,canvas.width,canvas.height);
  context.fillStyle = '#241831';
  context.textBaseline = 'top';
  context.font = 'bold 40px system-ui, sans-serif';
  context.fillText('注文メモ',28,22);
  context.font = '24px system-ui, sans-serif';
  context.fillText(counterVenue,28,79);
  let y = 120;
  for (const {lines,item,height} of blocks) {
    context.fillStyle = '#d9d0e3';
    context.fillRect(28,y,664,2);
    context.fillStyle = '#241831';
    context.font = nameFont;
    lines.forEach((line,index) => context.fillText(line,28,y+14+index*34));
    if (item.variant) {
      context.font = '24px system-ui, sans-serif';
      context.fillText(item.variant,28,y+14+lines.length*34);
    }
    context.font = 'bold 34px system-ui, sans-serif';
    context.textAlign = 'right';
    context.fillText(item.qty+'点',692,y+12);
    context.textAlign = 'left';
    y += height;
  }
  context.fillStyle = '#f0e7f8';
  context.fillRect(0,y,720,82);
  context.fillStyle = '#241831';
  context.font = 'bold 29px system-ui, sans-serif';
  context.fillText(counterTotal.textContent,28,y+22);
  return canvas;
}

get('counter-image').onclick = () => {
  const items = counterItems;
  try {
    makeCounterImage(items).toBlob(blob => {
      if (!counterDialog.open || counterItems !== items) return;
      if (!blob) {
        counterStatus.textContent = '画像を作れませんでした。テキストのコピーをお試しください。';
        return;
      }
      if (counterImageUrl) URL.revokeObjectURL(counterImageUrl);
      counterImageUrl = URL.createObjectURL(blob);
      counterPreview.src = counterDownload.href = counterImageUrl;
      counterPreview.hidden = counterDownload.hidden = false;
      const file = new File([blob],counterDownload.download,{type:'image/png'});
      counterShareData = {files:[file]};
      counterPhoto.hidden = !(typeof navigator.share === 'function' && navigator.canShare?.(counterShareData));
      counterStatus.textContent = counterPhoto.hidden ?
        '写真に保存するには、プレビューを長押しして、画像を保存する項目を選んでください。' :
        '「写真に保存…」を押し、共有メニューで「画像を保存」などを選んでください。';
    },'image/png');
  } catch {
    counterStatus.textContent = '画像を作れませんでした。テキストのコピーをお試しください。';
  }
};
counterPhoto.onclick = async () => {
  if (!counterShareData) return;
  counterPhoto.disabled = true;
  try {
    await navigator.share(counterShareData);
  } catch (error) {
    if (error.name !== 'AbortError') {
      counterStatus.textContent = '共有メニューを開けませんでした。プレビューを長押しして画像を保存するか、「ファイルに保存」を使ってください。';
    }
  } finally {
    counterPhoto.disabled = false;
  }
};
counterDialog.addEventListener('close', () => {
  counterFallback.hidden = counterPreview.hidden = counterDownload.hidden = counterPhoto.hidden = true;
  counterFallback.value = '';
  counterPreview.removeAttribute('src');
  counterDownload.removeAttribute('href');
  if (counterImageUrl) URL.revokeObjectURL(counterImageUrl);
  counterImageUrl = undefined;
  counterShareData = undefined;
});
refresh();
