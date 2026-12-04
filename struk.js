/* Pembaca struk: mengubah teks hasil OCR menjadi daftar item dan biaya. */
(function (root) {
  const SVC = /\b(service|servis|svc|s\/c|sc|layanan)\b/i;
  const TAX = /\b(ppn|pajak|tax|pb\s*1|pb1|vat)\b/i;
  const DISC = /\b(diskon|discount|disc|promo|potongan|voucher|hemat)\b/i;
  const SUB = /\b(sub\s*-?\s*total|subtotal|sub\s*ttl)\b/i;
  const TOT = /\b(grand\s*total|total\s*bayar|total|jumlah|ttl)\b/i;
  const SKIP = /\b(tunai|cash|kembali|kembalian|change|bayar|payment|debit|kredit|credit|card|kartu|qris|ovo|gopay|dana|shopeepay|linkaja|edc|npwp|telp|tlp|phone|hp|wa|tgl|tanggal|date|jam|time|kasir|cashier|meja|table|struk|invoice|nota|order|receipt|rounding|pembulatan|terima\s*kasih|thank|member|poin|point|saldo|alamat|jl|jln|jalan)\b/i;
  const NUM = /(?<![A-Za-z\d])(?:rp\.?\s*)?(\(?-?\d{1,3}(?:[.,]\s?\d{3})+(?:[.,]\d{2})?\)?|\(?-?\d{3,7}(?:[.,]\d{2})?\)?)(?![\dA-Za-z])/gi;

  function toNum(raw) {
    let s = raw.replace(/\s/g, '');
    const neg = /^\(|-/.test(s);
    s = s.replace(/[()\-]/g, '');
    if (/[.,]\d{2}$/.test(s) && !/[.,]\d{3}$/.test(s)) s = s.slice(0, -3);
    const n = Number(s.replace(/[.,]/g, ''));
    return isFinite(n) ? (neg ? -n : n) : 0;
  }
  function clean(name) {
    return name
      .replace(/[|_~=*#"`'<>\[\]{}]/g, ' ')
      .replace(/^\s*\d{1,2}\s*[x×X@]?\s+(?=\D)/, '')
      .replace(/\s+\d{1,2}\s*[x×X@]\s*$/, '')
      .replace(/\s*[x×X@]\s*$/, '')
      .replace(/^[\s.,:;\-]+|[\s.,:;\-]+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  function qtyOf(line) {
    const m = line.match(/(?:^|\s)(\d{1,2})\s*[x×X@]/) || line.match(/^\s*(\d{1,2})\s+[A-Za-z]/);
    return m ? Number(m[1]) : 1;
  }

  function parse(text) {
    const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const items = [];
    const fees = { subtotal: 0, service: 0, tax: 0, discount: 0, total: 0 };
    let pending = '';
    for (const line of lines) {
      const nums = [...line.matchAll(NUM)];
      const letters = (line.match(/[A-Za-z]/g) || []).length;
      if (!nums.length) {
        pending = letters >= 3 && !SKIP.test(line) && !TOT.test(line) ? clean(line) : '';
        continue;
      }
      const amount = toNum(nums[nums.length - 1][1]);
      const abs = Math.abs(amount);
      if (SUB.test(line)) { fees.subtotal = abs; pending = ''; continue; }
      if (SVC.test(line)) { fees.service = abs; pending = ''; continue; }
      if (TAX.test(line)) { fees.tax = abs; pending = ''; continue; }
      if (DISC.test(line)) { fees.discount += abs; pending = ''; continue; }
      if (TOT.test(line)) { if (!fees.total || abs > fees.total) fees.total = abs; pending = ''; continue; }
      if (SKIP.test(line)) { pending = ''; continue; }
      if (abs < 500 || abs > 10000000) { continue; }
      let name = clean(line.slice(0, nums[0].index));
      let tailQty = 0;
      if (nums.length >= 2) {
        const m = name.match(/\s(\d{1,2})$/);
        if (m) { tailQty = Number(m[1]); name = name.slice(0, m.index).trim(); }
      }
      if (amount < 0) { fees.discount += abs; pending = ''; continue; }
      if ((name.replace(/[^A-Za-z]/g, '').length < 2) && pending) name = pending;
      if (name.replace(/[^A-Za-z]/g, '').length < 2) { pending = ''; continue; }
      const qty = tailQty || qtyOf(line);
      items.push({ name: qty > 1 && !/[x×]\s*\d/i.test(name) ? name + ' ×' + qty : name, price: abs });
      pending = '';
    }
    const sum = items.reduce((a, i) => a + i.price, 0);
    const base = fees.subtotal || sum;
    const servicePct = base && fees.service ? Math.round(fees.service / base * 200) / 2 : 0;
    const taxBase = base + (fees.service || 0);
    const taxPct = taxBase && fees.tax ? Math.round(fees.tax / taxBase * 200) / 2 : 0;
    return { items, fees, sum, servicePct, taxPct };
  }

  const api = { parse, toNum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Struk = api;
})(typeof window !== 'undefined' ? window : this);
