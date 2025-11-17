/* -----------------------------------------
   フェンス積算シミュレーション app.js
   index.html / style.css と連携
------------------------------------------*/

// ------------------------------
// 単価テーブル（サンプル）
// ------------------------------
const PRICE_TABLE = {
  panel: 12000,     // 横パネル（1スパン）
  vertical: 14000,  // 縦格子（1スパン）
  lattice: 16000,   // 格子（1スパン）
  post: 3500,       // ポール（1本）
  gate: 38000,      // 片開き門扉
  cutting: 500      // カット加工（1本）
};

// 選択カラー保持
let selectedColor = null;

// ------------------------------
// カラースウォッチ選択
// ------------------------------
const swatches = document.querySelectorAll('.color-swatch');
swatches.forEach(s => {
  s.addEventListener('click', () => {
    swatches.forEach(x => x.classList.remove('active'));
    s.classList.add('active');
    selectedColor = s.dataset.color;

    // プレビュー色反映
    const preview = document.getElementById('preview');
    preview.style.background = selectedColor;
    preview.style.color = '#fff';
    preview.textContent = 'フェンスプレビュー（カラー適用）';
  });
});

// ------------------------------
// 見積もり計算
// ------------------------------
function calculate() {
  const type = document.getElementById('fenceType').value;
  const totalLength = parseFloat(document.getElementById('totalLength').value);
  const height = parseFloat(document.getElementById('height').value);
  const spanWidth = parseFloat(document.getElementById('spanWidth').value);
  const postInterval = parseFloat(document.getElementById('postInterval').value);

  const withGate = document.getElementById('withGate').checked;
  const cutting = document.getElementById('cutting').checked;

  // スパン数計算（切り上げ）
  const spanCount = Math.ceil(totalLength / spanWidth);

  // ポール本数（両端含む＋間隔）
  const postCount = Math.ceil(totalLength / postInterval) + 1;

  // 部材金額
  const panelPrice = PRICE_TABLE[type] * spanCount;
  const postPrice = PRICE_TABLE.post * postCount;
  const gatePrice = withGate ? PRICE_TABLE.gate : 0;
  const cutPrice = cutting ? PRICE_TABLE.cutting * postCount : 0;

  const subtotal = panelPrice + postPrice;
  const options = gatePrice + cutPrice;
  const total = subtotal + options;

  // 結果表示
  document.getElementById('r_type').textContent = type;
  document.getElementById('r_length').textContent = totalLength + ' m';
  document.getElementById('r_height').textContent = height + ' m';
  document.getElementById('r_panels').textContent = spanCount + ' 枚';
  document.getElementById('r_posts').textContent = postCount + ' 本';
  document.getElementById('r_subtotal').textContent = panelPrice.toLocaleString() + ' 円';
  document.getElementById('r_options').textContent = options.toLocaleString() + ' 円';
  document.getElementById('r_total').textContent = total.toLocaleString() + ' 円';

  return {
    type,
    totalLength,
    height,
    spanCount,
    postCount,
    subtotal,
    options,
    total
  };
}

// ------------------------------
// CSV出力
// ------------------------------
function downloadCSV(data) {
  const rows = [
    ['項目', '値'],
    ['フェンス種類', data.type],
    ['合計長さ', data.totalLength + 'm'],
    ['高さ', data.height + 'm'],
    ['パネル枚数', data.spanCount],
    ['ポール本数', data.postCount],
    ['部材金額', data.subtotal],
    ['オプション金額', data.options],
    ['合計金額', data.total]
  ];

  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'fence_estimate.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// ------------------------------
// イベント登録
// ------------------------------
document.getElementById('calcBtn').addEventListener('click', () => {
  calculate();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  document.getElementById('fenceType').value = 'panel';
  document.getElementById('totalLength').value = 6;
  document.getElementById('height').value = 1.0;
  document.getElementById('spanWidth').value = 2.0;
  document.getElementById('postInterval').value = 2.0;
  document.getElementById('withGate').checked = false;
  document.getElementById('cutting').checked = false;
  document.getElementById('note').value = '';

  swatches.forEach(x => x.classList.remove('active'));
  selectedColor = null;

  const preview = document.getElementById('preview');
  preview.style.background = '#e0e0e0';
  preview.style.color = '#333';
  preview.textContent = 'フェンスプレビュー';

  document.getElementById('resultCard').querySelectorAll('div[id]').forEach(el => {
    el.textContent = '-';
  });
});

document.getElementById('downloadCsv').addEventListener('click', () => {
  const data = calculate();
  downloadCSV(data);
});

document.getElementById('printBtn').addEventListener('click', () => {
  window.print();
});