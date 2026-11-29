// Entity facts a China enterprise official site is expected to state in text.
// Operator-supplied values are checks, never text the tool invents onto the page.
// The 18-character unified social credit code follows GB 32100-2015's shape
// (checksum is not verified here). ICP numbers are the filing numbers sites print.
// SPDX-License-Identifier: MIT

const USCC = /[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}/g;
const ICP = /[\u4e00-\u9fff]{0,3}ICP(?:备|证)\s*\d+号(?:-\d+)?/g;
const PHONE = /(?:400[- ]?\d{3}[- ]?\d{4}|0\d{2,3}[- ]?\d{7,8}|1[3-9]\d{9})/g;
const PRICE = /(?:¥|￥)?\s*\d+(?:\.\d+)?\s*元(?:\s*[/／]\s*[\u4e00-\u9fffa-zA-Z]+)?/g;
const COMPANY = /[\u4e00-\u9fffA-Za-z0-9][\u4e00-\u9fffA-Za-z0-9（）()]{1,39}(?:有限公司|股份有限公司|有限责任公司)/g;
const PROV = '京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼';
const ICP_BEI = new RegExp(`([${PROV}])ICP备\\s*(\\d+)(号)?(?:-(\\d+))?`, 'g');
const ICP_ZHENG = new RegExp(`([${PROV}])ICP证\\s*(\\d+)(号)?`, 'g');
// Older footer spelling recorded on Huawei: 粤A2-20044005号. Not the ICP备 regex.
const ICP_LEGACY = new RegExp(`([${PROV}])([A-Z]\\d?)-(\\d+)号`, 'g');
const LIMIT = /不含|不包含|仅限|最少|至少|起售|不提供|有效期|不含税|不含实施/;

export const FIELDS = [
  ['legal-name', '法定名称'],
  ['brand', '品牌'],
  ['uscc', '统一社会信用代码'],
  ['icp', 'ICP 备案号'],
  ['phone', '电话'],
  ['address', '地址'],
  ['product-spec', '产品规格'],
  ['price', '价格口径'],
  ['price-limits', '价格限制'],
  ['credential', '资质与有效期'],
];

function uniq(list) {
  const out = [];
  const seen = new Set();
  for (const item of list) {
    const key = item.norm;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function hit(value, where, pageUrl, raw) {
  return { value, norm: normalize(value), where, pageUrl, raw: raw || value };
}

export function normalize(value) {
  return String(value || '').replace(/[\s\-—]/g, '').toUpperCase();
}

export function legalEntityNames(text) {
  const re = new RegExp(COMPANY.source, 'g');
  return [...String(text || '').matchAll(re)].map((m) => m[0]);
}

export function hasLegalEntityName(text) {
  return legalEntityNames(text).length > 0;
}

export function extractIcp(text) {
  const source = String(text || '');
  const out = [];
  for (const m of source.matchAll(new RegExp(ICP_BEI.source, 'g'))) {
    out.push({
      kind: 'bei', raw: m[0], province: m[1], digits: m[2], hao: Boolean(m[3]), suffix: m[4] || '',
    });
  }
  for (const m of source.matchAll(new RegExp(ICP_ZHENG.source, 'g'))) {
    out.push({
      kind: 'zheng', raw: m[0], province: m[1], digits: m[2], hao: Boolean(m[3]), suffix: '',
    });
  }
  for (const m of source.matchAll(new RegExp(ICP_LEGACY.source, 'g'))) {
    out.push({
      kind: 'legacy', raw: m[0], province: m[1], digits: m[3], hao: true, suffix: '', code: m[2],
    });
  }
  return out;
}

export function extractPageFacts(page) {
  const text = page.text || '';
  const alt = (page.alts || []).join(' ');
  const pdfText = (page.pdfs || []).map((p) => `${p.text} ${p.href}`).join(' ');
  const found = [];

  const take = (re, source, where) => {
    re.lastIndex = 0;
    for (const m of source.matchAll(re)) {
      found.push({ kind: 'raw', value: m[0].replace(/\s+/g, ' ').trim(), where, pageUrl: page.finalUrl });
    }
  };

  // Addresses and labelled phones stay contextual.
  const address = text.match(/地址\s*[:：]\s*([^\n。]{6,80})/);
  if (address) found.push({ kind: 'address', value: address[1].trim(), where: 'body', pageUrl: page.finalUrl });
  for (const source of [['body', text], ['alt', alt], ['pdf', pdfText]]) {
    take(USCC, source[1], source[0]);
    take(ICP, source[1], source[0]);
    take(PHONE, source[1], source[0]);
    take(PRICE, source[1], source[0]);
    take(COMPANY, source[1], source[0]);
  }
  const cred = text.match(/((?:许可证|资质|认证|营业执照)[^。\n]{0,48})/);
  if (cred) found.push({ kind: 'credential', value: cred[1].trim(), where: 'body', pageUrl: page.finalUrl });
  const validity = text.match(/有效期(?:至|到)?\s*[:：]?\s*\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?/);
  if (validity) found.push({ kind: 'validity', value: validity[0].replace(/\s+/g, ''), where: 'body', pageUrl: page.finalUrl });
  if (LIMIT.test(text)) {
    const window = text.match(/.{0,24}(?:不含|不包含|仅限|最少|至少|起售|不提供|有效期|不含税|不含实施).{0,24}/);
    if (window) found.push({ kind: 'limit', value: window[0].trim(), where: 'body', pageUrl: page.finalUrl });
  }
  for (const pdf of page.pdfs || []) {
    if (/营业执照|资质|许可证|证书/.test(pdf.text + pdf.href)) {
      found.push({ kind: 'credential-file', value: pdf.text || pdf.href, where: 'pdf', pageUrl: page.finalUrl });
    }
  }
  return { found, address: address ? address[1].trim() : null };
}

function whereRank(where) {
  if (where === 'body') return 3;
  if (where === 'alt') return 2;
  return 1;
}

function bestWhere(items) {
  return items.reduce((b, x) => (whereRank(x.where) > whereRank(b) ? x.where : b), items[0].where);
}

function placeLabel(where, lang) {
  const zh = { body: '正文', alt: '图片替代文本', pdf: 'PDF 链接' };
  const en = { body: 'body text', alt: 'image alt text', pdf: 'a PDF link' };
  return (lang === 'en' ? en : zh)[where] || where;
}

export function buildChecklist(pages, operator, lang = 'zh') {
  const en = lang === 'en';
  const extracted = pages.map((p) => ({ page: p, ...extractPageFacts(p) }));
  const rows = [];

  const say = (zh, enText) => (en ? enText : zh);

  function row(field, label, status, summary, places, severity) {
    rows.push({ field, label, status, summary, places, severity });
  }

  function icpRow(pageList) {
    const label = say('ICP 备案号', 'ICP filing number');
    const records = [];
    for (const p of pageList) {
      for (const rec of extractIcp(p.text || '')) {
        records.push({ ...rec, pageUrl: p.finalUrl, where: 'body' });
      }
    }
    const bei = records.filter((r) => r.kind === 'bei');
    const byBase = new Map();
    for (const rec of bei) {
      const base = `${rec.province}|${rec.digits}`;
      if (!byBase.has(base)) byBase.set(base, []);
      byBase.get(base).push(rec);
    }
    const conflicts = [];
    for (const items of byBase.values()) {
      const forms = new Set(items.map((item) => `${item.hao ? 'hao' : 'nohao'}|${item.suffix}`));
      if (forms.size > 1) conflicts.push(...items);
    }
    if (conflicts.length) {
      const shown = uniq(conflicts.map((item) => hit(item.raw, 'body', item.pageUrl)));
      row('icp', label, 'conflict',
        say(`ICP 备案号写法不一致：${shown.map((item) => `${item.value}（${item.pageUrl}）`).join('；')}。`,
          `ICP filing text differs: ${shown.map((item) => `${item.value} (${item.pageUrl})`).join('; ')}.`),
        conflicts.map((item) => ({ pageUrl: item.pageUrl, where: 'body', value: item.raw })),
        'fail');
      return;
    }
    const present = records.find((r) => r.kind === 'bei' || r.kind === 'zheng' || r.kind === 'legacy');
    if (!present) {
      row('icp', label, 'not-observed',
        say('没有抽出 ICP 备案号。操作者没有给出对照值，所以这不是冲突，只是没看到。',
          'No ICP filing number was extracted. The operator did not supply one to check.'),
        [], 'info');
      return;
    }
    const legacyOnly = present.kind === 'legacy' && !records.some((r) => r.kind === 'bei' || r.kind === 'zheng');
    row('icp', label, 'present-in-body',
      legacyOnly
        ? say(`页脚有备案号「${present.raw}」。它不是「ICP备」这四个字，这次不把它当成没有备案。`,
          `The footer prints filing number "${present.raw}". It does not use the ICP备 spelling; this run does not treat that as a missing filing.`)
        : say(`ICP 备案号出现在正文：${present.raw}。`,
          `An ICP filing number appears in body text: ${present.raw}.`),
      records.filter((r) => r.kind === present.kind).slice(0, 4).map((r) => ({ pageUrl: r.pageUrl, where: 'body', value: r.raw })),
      'pass');
  }

  // Legal name
  const legal = operator.legalName || '';
  const legalPlaces = [];
  if (legal) {
    for (const p of pages) {
      if (p.text.includes(legal)) legalPlaces.push({ pageUrl: p.finalUrl, where: 'body', value: legal });
      else if ((p.alts || []).some((a) => a.includes(legal))) legalPlaces.push({ pageUrl: p.finalUrl, where: 'alt', value: legal });
    }
  }
  const companyHits = [];
  for (const ex of extracted) {
    for (const f of ex.found) {
      if (COMPANY.test(f.value) || /有限公司|股份有限公司/.test(f.value)) {
        COMPANY.lastIndex = 0;
        if (f.where === 'body') companyHits.push({ ...f, pageUrl: ex.page.finalUrl });
      }
    }
  }
  const wrongCompanies = legal
    ? uniq(companyHits.filter((h) => normalize(h.value) !== normalize(legal)).map((h) => hit(h.value, h.where, h.pageUrl)))
    : [];
  if (wrongCompanies.length) {
    row('legal-name', say('法定名称', 'Legal name'), 'conflict',
      say(`正文里的公司名与操作者给出的法定名称不一致：${wrongCompanies.map((w) => w.value).join('、')}`,
        `A company name in the body does not match the legal name supplied by the operator: ${wrongCompanies.map((w) => w.value).join(', ')}`),
      wrongCompanies.map((w) => ({ pageUrl: w.pageUrl, where: 'body', value: w.value })),
      'fail');
  } else if (legal && legalPlaces.some((p) => p.where === 'body')) {
    row('legal-name', say('法定名称', 'Legal name'), 'present-in-body',
      say(`法定名称出现在正文。`, `The legal name appears in body text.`),
      legalPlaces, 'pass');
  } else if (legal && legalPlaces.length) {
    row('legal-name', say('法定名称', 'Legal name'), 'image-or-pdf-only',
      say('法定名称只出现在图片替代文本或 PDF 链接，不执行 JavaScript 的爬虫读不到正文里的这句话。',
        'The legal name is only in image alt text or a PDF link, not in body text.'),
      legalPlaces, 'fail');
  } else if (legal) {
    row('legal-name', say('法定名称', 'Legal name'), 'missing',
      say('操作者给出了法定名称，抽到的页面正文、图片替代文本和 PDF 链接里都没有。',
        'The operator supplied a legal name, and it is not in the fetched body text, alts, or PDF links.'),
      [], 'fail');
  } else {
    const seen = uniq(companyHits.map((h) => hit(h.value, 'body', h.pageUrl)));
    const aboutPages = pages.filter((p) => p.role === 'about' && p.status >= 200 && p.status < 300);
    const aboutNames = uniq(companyHits
      .filter((h) => aboutPages.some((p) => p.finalUrl === h.pageUrl))
      .map((h) => hit(h.value, 'body', h.pageUrl)))
      .filter((item, _, all) => !all.some((other) => other.value !== item.value && item.value.includes(other.value)));
    const home = pages.find((p) => p.role === 'home');
    const missingOnHome = aboutNames.filter((n) => home && !(home.text || '').includes(n.value));
    const absentSummary = say(
      '抽到的页面原文里没有法定全称（有限公司、股份有限公司或有限责任公司）。这只说明这些 HTML 里没有，不是说公司没有法定名称。',
      'The fetched pages do not contain a legal-entity suffix. That only means these HTML responses omit it.',
    );
    if (aboutPages.length && aboutNames.length === 0) {
      row('legal-name', say('法定名称', 'Legal name'), 'absent',
        say(`关于页原文没有法定全称。${seen.length ? '首页里其他公司名没有当成该站自己的法定名称。' : '首页原文里也没有。'}这只说明这些 HTML 里没有，不是说公司没有法定名称。`,
          'The about page HTML has no legal-entity name. That only means these responses omit it.'),
        aboutPages.map((p) => ({ pageUrl: p.finalUrl, where: 'body', value: '未出现' })),
        'warn');
    } else if (aboutNames.length > 0 && aboutNames.length <= 3 && missingOnHome.length) {
      row('legal-name', say('法定名称', 'Legal name'), 'missing-on-home',
        say(`关于页写出「${missingOnHome.map((n) => n.value).join('、')}」，首页正文没有这句。首页里其他「有限公司」字样不能当成这家公司的法定名称。`,
          `The about page states "${missingOnHome.map((n) => n.value).join(', ')}", and the homepage body does not.`),
        missingOnHome.map((n) => ({ pageUrl: n.pageUrl, where: 'body', value: n.value })),
        'warn');
    } else if (seen.length) {
      row('legal-name', say('法定名称', 'Legal name'), 'present-in-body',
        say(`正文里看到公司名 ${seen.map((s) => s.value).join('、')}。操作者没有另给法定名称，所以没有做对照。`,
          `Body text includes ${seen.map((s) => s.value).join(', ')}. No operator legal name was supplied, so this is not a check against a confirmed name.`),
        seen, 'info');
    } else {
      row('legal-name', say('法定名称', 'Legal name'), 'absent', absentSummary,
        pages.slice(0, 3).map((p) => ({ pageUrl: p.finalUrl, where: 'body', value: '未出现' })),
        'warn');
    }
  }

  const keywordForms = [];
  for (const p of pages) {
    const names = uniq(legalEntityNames(p.keywords || '').map((value) => hit(value, 'meta', p.finalUrl)));
    if (names.length < 2) continue;
    if (names.some((n) => (p.text || '').includes(n.value))) continue;
    keywordForms.push(...names);
  }
  if (keywordForms.length) {
    row('legal-name-form', say('法定名称口径', 'Legal-name wording'), 'ambiguous',
      say(`keywords 同时列出${uniq(keywordForms.map((n) => hit(n.value, 'meta', n.pageUrl))).map((n) => `「${n.value}」`).join('和')}，正文没有选定一个法定名称。这里只记录口径不唯一，不是两家公司互相矛盾。`,
        'Keywords list more than one legal-entity name, and the body does not pick one. This records the wording only.'),
      keywordForms, 'warn');
  }

  // Brand mixed into a company suffix
  const brand = operator.brand || '';
  const brandPlaces = [];
  if (brand) {
    for (const p of pages) {
      if (p.text.includes(brand)) brandPlaces.push({ pageUrl: p.finalUrl, where: 'body', value: brand });
    }
  }
  const mix = [];
  if (brand && legal && brand !== legal) {
    const re = new RegExp(brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '.{0,8}(?:有限公司|股份有限公司)');
    for (const p of pages) {
      if (p.text.includes(legal)) continue;
      const m = p.text.match(re);
      if (m) mix.push({ pageUrl: p.finalUrl, where: 'body', value: m[0] });
    }
  }
  if (mix.length) {
    row('brand', say('品牌', 'Brand'), 'conflict',
      say(`品牌被写成了公司名（${mix.map((m) => m.value).join('、')}），该页正文没有法定名称。`,
        `The brand is written as the company name (${mix.map((m) => m.value).join(', ')}) on a page whose body does not contain the legal name.`),
      mix, 'fail');
  } else if (brand && brandPlaces.length) {
    row('brand', say('品牌', 'Brand'), 'present-in-body',
      say('品牌出现在正文，且没有被当成法定名称。', 'The brand appears in body text and is not standing in for the legal name.'),
      brandPlaces, 'pass');
  } else if (brand) {
    row('brand', say('品牌', 'Brand'), 'missing',
      say('操作者给出了品牌，抽到的正文里没有。', 'The operator supplied a brand, and it is not in the fetched body text.'),
      [], 'fail');
  } else {
    row('brand', say('品牌', 'Brand'), 'not-observed',
      say('操作者没有给出品牌，无法核对品牌和法定名称有没有混用。',
        'No brand was supplied, so brand and legal name cannot be compared.'),
      [], 'info');
  }

  function patterned(field, label, re, operatorValue) {
    const places = [];
    for (const p of pages) {
      const sources = [['body', p.text], ['alt', (p.alts || []).join(' ')], ['pdf', (p.pdfs || []).map((x) => `${x.text} ${x.href}`).join(' ')]];
      for (const [where, source] of sources) {
        re.lastIndex = 0;
        for (const m of source.matchAll(re)) {
          places.push({ pageUrl: p.finalUrl, where, value: m[0].replace(/\s+/g, '') });
        }
      }
    }
    const values = uniq(places.map((p) => hit(p.value, p.where, p.pageUrl)));
    const distinct = uniq(places.map((p) => hit(p.value, 'body', p.pageUrl)));
    if (operatorValue) {
      const wanted = normalize(operatorValue);
      const matched = places.filter((p) => normalize(p.value) === wanted || normalize(p.value).includes(wanted) || wanted.includes(normalize(p.value)));
      if (!matched.length && !places.some((p) => p.value.includes(operatorValue) || operatorValue.includes(p.value))) {
        // also accept the raw operator string somewhere
        const rawHit = pages.flatMap((p) => {
          const bag = [];
          if (p.text.includes(operatorValue)) bag.push({ pageUrl: p.finalUrl, where: 'body', value: operatorValue });
          if ((p.alts || []).some((a) => a.includes(operatorValue))) bag.push({ pageUrl: p.finalUrl, where: 'alt', value: operatorValue });
          return bag;
        });
        if (!rawHit.length) {
          row(field, label, 'missing',
            say(`操作者给出的${label}没有出现在抽到的正文、图片替代文本或 PDF 链接里。`,
              `The supplied ${label} does not appear in fetched body text, alts, or PDF links.`),
            [], 'fail');
          return;
        }
        places.push(...rawHit);
      }
    }
    const norms = new Set(places.map((p) => normalize(p.value)));
    if (norms.size > 1) {
      row(field, label, 'conflict',
        say(`${label}在不同位置不一致：${[...norms].join('、')}。`,
          `${label} differs across the site: ${[...norms].join(', ')}.`),
        places, 'fail');
      return;
    }
    if (!places.length) {
      const absent = field === 'uscc';
      row(field, label, absent ? 'absent' : 'not-observed',
        absent
          ? say(`抽到的页面原文里没有${label}。这只说明这些 HTML 里没有出现该字段，不是说主体没有这个代码。`,
            `The fetched pages do not contain ${label}. That only means these HTML responses omit the field.`)
          : say(`没有抽出${label}。操作者没有给出对照值，所以这不是冲突，只是没看到。`,
            `No ${label} was extracted. The operator did not supply a value to check.`),
        absent ? pages.slice(0, 4).map((p) => ({ pageUrl: p.finalUrl, where: 'body', value: '未出现' })) : [],
        absent ? 'warn' : 'info');
      return;
    }
    const where = bestWhere(places);
    if (where === 'body') {
      row(field, label, 'present-in-body',
        say(`${label}出现在正文：${places.find((p) => p.where === 'body').value}。`,
          `${label} appears in body text: ${places.find((p) => p.where === 'body').value}.`),
        places, 'pass');
    } else {
      row(field, label, 'image-or-pdf-only',
        say(`${label}只出现在${placeLabel(where, lang)}，正文里没有。`,
          `${label} appears only in ${placeLabel(where, lang)}, not in body text.`),
        places, 'fail');
    }
  }

  patterned('uscc', say('统一社会信用代码', 'Unified social credit code'), USCC, operator.uscc);
  const usccRow = rows.find((item) => item.field === 'uscc');
  if (usccRow && usccRow.status === 'present-in-body'
    && !pages.some((p) => (p.text || '').includes('统一社会信用代码'))) {
    row('uscc-label', say('统一社会信用代码字样', 'Unified social credit code label'), 'absent',
      say('正文里有符合 GB 32100-2015 形状的 18 位代码，但没有「统一社会信用代码」这七个字。',
        'Body text has an 18-character code in the GB 32100-2015 shape, and does not contain the label 统一社会信用代码.'),
      usccRow.places, 'warn');
  }
  icpRow(pages, say, row);
  patterned('phone', say('电话', 'Phone'), PHONE, operator.phone);

  // Address
  const addresses = [];
  for (const p of pages) {
    const m = p.text.match(/地址\s*[:：]\s*([^\n。]{6,80})/);
    if (m) addresses.push({ pageUrl: p.finalUrl, where: 'body', value: m[1].trim() });
    else if (operator.address && (p.alts || []).some((a) => a.includes(operator.address))) {
      addresses.push({ pageUrl: p.finalUrl, where: 'alt', value: operator.address });
    }
  }
  const addrNorms = new Set(addresses.map((a) => a.value.replace(/\s/g, '')));
  if (addrNorms.size > 1) {
    row('address', say('地址', 'Address'), 'conflict',
      say(`地址不一致：${[...addrNorms].join('、')}。`, `Addresses differ: ${[...addrNorms].join(', ')}.`),
      addresses, 'fail');
  } else if (addresses.some((a) => a.where === 'body')) {
    row('address', say('地址', 'Address'), 'present-in-body',
      say(`地址出现在正文：${addresses[0].value}。`, `An address appears in body text: ${addresses[0].value}.`),
      addresses, 'pass');
  } else if (operator.address) {
    row('address', say('地址', 'Address'), 'missing',
      say('操作者给出了地址，抽到的正文里没有「地址：」这一句。',
        'The operator supplied an address, and no fetched page states it in body text.'),
      [], 'fail');
  } else {
    row('address', say('地址', 'Address'), 'not-observed',
      say('没有抽出地址。操作者没有给出对照值。', 'No address was extracted, and none was supplied.'),
      [], 'info');
  }

  // Product specs
  const products = operator.products || [];
  if (!products.length) {
    row('product-spec', say('产品规格', 'Product specs'), 'not-observed',
      say('操作者没有给出产品规格。工具不从记忆里补规格。',
        'No product spec was supplied. The tool does not invent one.'),
      [], 'info');
  } else {
    const missing = [];
    const found = [];
    for (const product of products) {
      const name = product.name;
      const spec = product.spec;
      const namePages = pages.filter((p) => name && p.text.includes(name));
      const specPages = pages.filter((p) => spec && p.text.includes(spec));
      if (name && !namePages.length) missing.push(name);
      if (spec && !specPages.length) missing.push(spec);
      for (const p of specPages) found.push({ pageUrl: p.finalUrl, where: 'body', value: spec });
      for (const p of namePages) found.push({ pageUrl: p.finalUrl, where: 'body', value: name });
    }
    if (missing.length) {
      row('product-spec', say('产品规格', 'Product specs'), 'missing',
        say(`这些已确认的产品说法没有出现在正文：${missing.join('、')}。`,
          `These confirmed product statements are not in body text: ${missing.join(', ')}.`),
        found, 'fail');
    } else {
      row('product-spec', say('产品规格', 'Product specs'), 'present-in-body',
        say('给出的产品名和规格都能在正文里找到。', 'The supplied product name and spec both appear in body text.'),
        found, 'pass');
    }
  }

  // Prices
  const pricePlaces = [];
  for (const p of pages) {
    PRICE.lastIndex = 0;
    for (const m of p.text.matchAll(PRICE)) pricePlaces.push({ pageUrl: p.finalUrl, where: 'body', value: m[0].replace(/\s+/g, '') });
    for (const alt of p.alts || []) {
      PRICE.lastIndex = 0;
      for (const m of alt.matchAll(PRICE)) pricePlaces.push({ pageUrl: p.finalUrl, where: 'alt', value: m[0].replace(/\s+/g, '') });
    }
  }
  const priceNorms = [...new Set(pricePlaces.map((p) => normalize(p.value)))];
  if (priceNorms.length > 1) {
    row('price', say('价格口径', 'Price terms'), 'conflict',
      say(`价格口径不一致：${pricePlaces.map((p) => `${p.value}（${p.pageUrl}）`).join('；')}。`,
        `Price terms differ: ${pricePlaces.map((p) => `${p.value} (${p.pageUrl})`).join('; ')}.`),
      pricePlaces, 'fail');
  } else if (operator.prices?.length) {
    const absent = operator.prices.filter((price) => !pages.some((p) => p.text.includes(price)));
    if (absent.length) {
      row('price', say('价格口径', 'Price terms'), 'missing',
        say(`操作者给出的价格口径没有出现在正文：${absent.join('、')}。`,
          `Supplied price terms are not in body text: ${absent.join(', ')}.`),
        pricePlaces, 'fail');
    } else if (pricePlaces.length) {
      row('price', say('价格口径', 'Price terms'), 'present-in-body',
        say(`价格出现在正文：${pricePlaces[0].value}。`, `A price appears in body text: ${pricePlaces[0].value}.`),
        pricePlaces, 'pass');
    } else {
      row('price', say('价格口径', 'Price terms'), 'present-in-body',
        say('操作者给出的价格口径出现在正文。', 'The supplied price terms appear in body text.'),
        [], 'pass');
    }
  } else if (pricePlaces.length) {
    row('price', say('价格口径', 'Price terms'), pricePlaces[0].where === 'body' ? 'present-in-body' : 'image-or-pdf-only',
      pricePlaces[0].where === 'body'
        ? say(`看到价格 ${pricePlaces[0].value}。操作者没有另给口径，所以只记录看到的句子。`,
          `Saw price ${pricePlaces[0].value}. No operator term was supplied, so this only records the sentence.`)
        : say('价格只出现在图片替代文本。', 'The price appears only in image alt text.'),
      pricePlaces, pricePlaces[0].where === 'body' ? 'info' : 'fail');
  } else {
    row('price', say('价格口径', 'Price terms'), 'not-observed',
      say('没有抽出价格，操作者也没有给出价格口径。', 'No price was extracted, and none was supplied.'),
      [], 'info');
  }

  const limitPlaces = [];
  for (const p of pages) {
    if (LIMIT.test(p.text)) {
      const window = p.text.match(/.{0,30}(?:不含|不包含|仅限|最少|至少|起售|不提供|不含税|不含实施).{0,30}/);
      if (window) limitPlaces.push({ pageUrl: p.finalUrl, where: 'body', value: window[0].trim() });
    }
  }
  const pricedPages = pages.filter((p) => {
    PRICE.lastIndex = 0;
    return PRICE.test(p.text);
  });
  if (limitPlaces.length) {
    row('price-limits', say('价格限制', 'Price limits'), 'present-in-body',
      say(`限制条件出现在正文：${limitPlaces[0].value}。`, `A limit appears in body text: ${limitPlaces[0].value}.`),
      limitPlaces, 'pass');
  } else if (pricedPages.length || operator.prices?.length) {
    row('price-limits', say('价格限制', 'Price limits'), 'missing',
      say('看到了价格或操作者给了价格口径，但同一批正文里没有「不含 / 仅限 / 最少」这类限制。',
        'A price is present, but the fetched body text has no limit such as what is excluded or a minimum term.'),
      [], 'fail');
  } else {
    row('price-limits', say('价格限制', 'Price limits'), 'not-observed',
      say('没有价格，也就没有可核对的限制。', 'No price was found, so there is no limit to check.'),
      [], 'info');
  }

  // Credentials
  const credPlaces = [];
  for (const p of pages) {
    const m = p.text.match(/((?:许可证|资质证书|认证证书|营业执照)[^。\n]{0,60})/);
    if (m) credPlaces.push({ pageUrl: p.finalUrl, where: 'body', value: m[1].trim() });
    const validity = p.text.match(/有效期(?:至|到)?\s*[:：]?\s*\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?/);
    if (validity) credPlaces.push({ pageUrl: p.finalUrl, where: 'body', value: validity[0].replace(/\s+/g, '') });
    for (const pdf of p.pdfs || []) {
      if (/营业执照|资质|许可证/.test(pdf.text + pdf.href) && !m) {
        credPlaces.push({ pageUrl: p.finalUrl, where: 'pdf', value: pdf.text || pdf.href });
      }
    }
  }
  const credBody = credPlaces.filter((p) => p.where === 'body');
  if (credBody.length) {
    const hasValidity = credBody.some((p) => /有效期|\d{4}/.test(p.value));
    row('credential', say('资质与有效期', 'Credentials and validity'), 'present-in-body',
      hasValidity
        ? say(`资质出现在正文：${credBody[0].value}。`, `A credential appears in body text: ${credBody[0].value}.`)
        : say(`资质名称出现在正文（${credBody[0].value}），没有看到有效期。`,
          `A credential name appears in body text (${credBody[0].value}); no validity date was extracted.`),
      credPlaces, hasValidity ? 'pass' : 'warn');
  } else if (credPlaces.length) {
    row('credential', say('资质与有效期', 'Credentials and validity'), 'image-or-pdf-only',
      say('资质只出现在 PDF 链接或图片上，正文没有名称和有效期。',
        'Credentials are only a PDF link or image, not a name and validity date in body text.'),
      credPlaces, 'fail');
  } else {
    row('credential', say('资质与有效期', 'Credentials and validity'), 'not-observed',
      say('没有抽出资质名称或有效期。', 'No credential name or validity date was extracted.'),
      [], 'info');
  }

  return rows;
}

export function visibleValue(pages, value) {
  if (!value) return false;
  return pages.some((p) => (p.text || '').includes(value));
}
