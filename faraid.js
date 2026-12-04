/* حاسب المواريث — القانون 77 لسنة 1943
   النسخة الأولى: الزوج/الزوجات، الأب، الأم، الأبناء، البنات، الإخوة والأخوات الأشقاء، أولاد الأم.
   كل نتيجة بترجع المواد اللي بنيت عليها. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FARAID = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- كسور ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { d = d === undefined ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function div(a, b) { return F(a.n * b.d, a.d * b.n); }
  function cmp(a, b) { var l = a.n * b.d, r = b.n * a.d; return l < r ? -1 : l > r ? 1 : 0; }
  function isZero(a) { return a.n === 0; }
  function frStr(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  function toNum(a) { return a.n / a.d; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  var ZERO = F(0, 1);

  /* ---------- أسماء ---------- */
  var LABEL = {
    husband: 'الزوج', wife: 'الزوجة', father: 'الأب', mother: 'الأم',
    son: 'الابن', daughter: 'البنت',
    fullBrother: 'الأخ الشقيق', fullSister: 'الأخت الشقيقة',
    maternalBrother: 'أولاد الأم', maternalSister: 'أولاد الأم', maternalGroup: 'أولاد الأم'
  };

  function num(v) { var n = parseInt(v, 10); return isFinite(n) && n > 0 ? n : 0; }

  /* ---------- الحساب ---------- */
  function calc(input) {
    var i = input || {};
    var h = {
      husband: num(i.husband) ? 1 : 0,
      wives: Math.min(num(i.wives), 4),
      father: num(i.father) ? 1 : 0,
      mother: num(i.mother) ? 1 : 0,
      sons: num(i.sons),
      daughters: num(i.daughters),
      fullBrothers: num(i.fullBrothers),
      fullSisters: num(i.fullSisters),
      maternalBrothers: num(i.maternalBrothers),
      maternalSisters: num(i.maternalSisters)
    };
    var estate = Number(i.estate) || 0;

    var heirs = [];
    function push(key, count, fraction, articles, role, note) {
      heirs.push({ key: key, label: LABEL[key], count: count, frac: fraction, articles: articles || [], role: role || 'فرض', note: note || '' });
    }

    var hasChild = (h.sons + h.daughters) > 0;
    var hasSon = h.sons > 0;
    var spousePresent = h.husband > 0 || h.wives > 0;

    /* حجب: الإخوة الأشقاء يحجبهم الأب والفرع الوارث الذكر (م١٧/١ و٢، م٢٣-٢٨) */
    var fullBlocked = (h.father > 0) || hasSon;
    /* أولاد الأم يحجبهم الولد (ذكرا أو أنثى) والأب (م٢٦) */
    var maternalBlocked = hasChild || (h.father > 0);

    var fb = fullBlocked ? 0 : h.fullBrothers;
    var fs = fullBlocked ? 0 : h.fullSisters;
    var mb = maternalBlocked ? 0 : h.maternalBrothers;
    var ms = maternalBlocked ? 0 : h.maternalSisters;

    var blockedList = [];
    if (fullBlocked && (h.fullBrothers + h.fullSisters) > 0)
      blockedList.push({ label: 'الإخوة والأخوات الأشقاء', count: h.fullBrothers + h.fullSisters, why: h.father > 0 ? 'الأب يحجبهم' : 'وجود الابن يحجبهم', articles: [17, 23] });
    if (maternalBlocked && (h.maternalBrothers + h.maternalSisters) > 0)
      blockedList.push({ label: 'الإخوة والأخوات لأم', count: h.maternalBrothers + h.maternalSisters, why: hasChild ? 'وجود الفرع الوارث يحجبهم' : 'الأب يحجبهم', articles: [26] });

    /* م٢٣/٢: والمحجوب يحجب غيره. فعدّ الإخوة للأم (حجب نقصان) يشمل المحجوبين بالأب،
       ثم يُطبّق حجب الحرمان على الأنصبة. */
    var rawSiblings = h.fullBrothers + h.fullSisters + h.maternalBrothers + h.maternalSisters;
    var countedSiblings = fb + fs + mb + ms;

    /* ---- الفروض ---- */
    var fixed = [];

    /* الزوج (م١١) */
    if (h.husband) {
      fixed.push({ key: 'husband', count: 1, frac: hasChild ? F(1, 4) : F(1, 2), articles: [11], role: 'فرض', note: hasChild ? 'الربع لوجود الفرع الوارث' : 'النصف لعدم وجود الفرع الوارث' });
    }
    /* الزوجات (م١١) */
    if (h.wives) {
      fixed.push({ key: 'wife', count: h.wives, frac: hasChild ? F(1, 8) : F(1, 4), articles: [11], role: 'فرض', note: (hasChild ? 'الثمن' : 'الربع') + ' يقسم بين الزوجات بالتساوي' });
    }
    /* الأم (م١٤) */
    if (h.mother) {
      var motherFrac, motherNote;
      /* زوج/زوجة + أب + أم + أخ أو أخت واحد: النص (م١٤: «والأب فقط») لا يحسمها، فلا يحسبها الحاسب */
      if (spousePresent && h.father && !hasChild && rawSiblings === 1) {
        return {
          ok: false,
          reason: 'art14-single-sibling',
          title: 'هذه الحالة لا يحسمها النص.',
          message: 'نص المادة ١٤ لا يحسم حالة زوج أو زوجة مع الأب والأم وأخ أو أخت واحد، فلا يعطيك الحاسب رقمًا فيها. تحتاج إلى محامٍ يقرأ الأوراق.',
          details: { heirs: h }
        };
      }
      /* شرط ثلث الباقي (العمريتان/الغراء): زوج أو زوجة + أب + أم،
         ولا فرع وارث، ولا اثنان فأكثر من الإخوة والأخوات (ولو كانوا محجوبين، م١٤ وم٢٣):
         أخ أو أخت واحد لا ينقل الأم إلى السدس. */
      var gharra = spousePresent && h.father && !hasChild && rawSiblings < 2;
      if (gharra) {
        var spouseFrac = h.husband ? (hasChild ? F(1, 4) : F(1, 2)) : (hasChild ? F(1, 8) : F(1, 4));
        motherFrac = mul(sub(F(1, 1), spouseFrac), F(1, 3));
        motherNote = 'ثلث الباقي بعد فرض الزوج (مسألة الغراء)';
      } else if (hasChild || rawSiblings >= 2) {
        motherFrac = F(1, 6);
        motherNote = hasChild ? 'السدس لوجود الفرع الوارث'
          : 'السدس لوجود اثنين فأكثر من الإخوة والأخوات' + (countedSiblings < rawSiblings ? '، والمحجوب منهم يحجب غيره (م٢٣)' : '');
      } else {
        motherFrac = F(1, 3);
        motherNote = 'الثلث لعدم وجود الفرع الوارث وعدم تعدد الإخوة';
      }
      fixed.push({ key: 'mother', count: 1, frac: motherFrac, articles: [14], role: 'فرض', note: motherNote });
    }
    /* الأب (م٩، وم٢١ مع البنت) */
    var fatherFrac = ZERO, fatherArticles = [], fatherNote = '', fatherResidue = false;
    if (h.father) {
      if (hasChild) {
        fatherFrac = F(1, 6);
        fatherArticles = [9];
        fatherNote = 'السدس لوجود الفرع الوارث';
        if (!hasSon && h.daughters > 0) { fatherArticles = [9, 21]; fatherNote = 'السدس فرضا والباقي تعصيبا (م٢١)'; fatherResidue = true; }
      } else {
        fatherArticles = [16, 17];
        fatherNote = 'عصبة بالنفس: الباقي بعد أصحاب الفروض';
        fatherResidue = true;
      }
    }
    /* البنات (م١٢، وم١٩ مع الابن) */
    var daughtersFixed = ZERO;
    if (h.daughters > 0 && !hasSon) {
      daughtersFixed = h.daughters === 1 ? F(1, 2) : F(2, 3);
      fixed.push({ key: 'daughter', count: h.daughters, frac: daughtersFixed, articles: [12], role: 'فرض', note: h.daughters === 1 ? 'النصف للبنت الواحدة' : 'الثلثان للبنتين فأكثر' });
    }
    /* الأخوات الشقيقات (م١٣، وم١٩ مع الأخ الشقيق، وم٢٠ مع البنات) */
    var sistersAsabaWithDaughters = false;
    if (fs > 0 && fb === 0) {
      if (h.daughters > 0 && !hasSon) {
        sistersAsabaWithDaughters = true; /* عصبة مع الغير (م٢٠) */
      } else {
        var sf = fs === 1 ? F(1, 2) : F(2, 3);
        fixed.push({ key: 'fullSister', count: fs, frac: sf, articles: [13], role: 'فرض', note: fs === 1 ? 'النصف للأخت الشقيقة الواحدة' : 'الثلثان للأختين الشقيقتين فأكثر' });
      }
    }
    /* أولاد الأم (م١٠) */
    var maternalCount = mb + ms;
    var maternalFrac = ZERO;
    if (maternalCount > 0) {
      maternalFrac = maternalCount === 1 ? F(1, 6) : F(1, 3);
    }

    /* ---- المشاركة (المشتركة، م١٠ ف٢) ---- */
    var sumFixed = ZERO;
    fixed.forEach(function (x) { sumFixed = add(sumFixed, x.frac); });
    var mushtaraka = false;
    if (maternalCount > 0 && fb > 0 && !hasChild && !h.father &&
        cmp(add(sumFixed, maternalFrac), F(1, 1)) === 0) {
      mushtaraka = true;
    }
    if (maternalCount > 0 && !mushtaraka) {
      fixed.push({ key: mb ? 'maternalBrother' : 'maternalSister', count: maternalCount, frac: maternalFrac, articles: [10], role: 'فرض', note: maternalCount === 1 ? 'السدس للواحد' : 'الثلث للاثنين فأكثر، للذكر مثل الأنثى' });
      sumFixed = add(sumFixed, maternalFrac);
    }
    if (h.father && !isZero(fatherFrac)) {
      fixed.push({ key: 'father', count: 1, frac: fatherFrac, articles: fatherArticles, role: fatherResidue ? 'فرض وتعصيب' : 'فرض', note: fatherNote });
      sumFixed = add(sumFixed, fatherFrac);
    }

    /* ---- الباقي والتعصيب ---- */
    var residue = sub(F(1, 1), sumFixed);
    var extra = []; /* أسهم تعصيب بتوزيع داخلي */
    var aslNote = '';

    if (mushtaraka) {
      /* الثلث يقسم بين أولاد الأم والأخ الشقيق بالتساوي */
      var third = F(1, 3);
      var heads = maternalCount + fb + fs; /* م١٠: بالانفراد أو مع أخت شقيقة */
      extra.push({ key: 'maternalGroup', count: maternalCount, frac: mul(third, F(maternalCount, heads)), articles: [10], role: 'فرض (مشاركة)', note: 'المشتركة: يشارك أولاد الأم الأخ الشقيق في الثلث بالتساوي' });
      if (fb + fs > 0) {
        extra.push({ key: fb ? 'fullBrother' : 'fullSister', count: fb + fs, frac: mul(third, F(fb + fs, heads)), articles: [10], role: 'فرض (مشاركة)', note: 'المشتركة: يشارك الأخ الشقيق أولاد الأم في الثلث بالتساوي' });
      }
      sumFixed = add(sumFixed, third);
      residue = sub(F(1, 1), sumFixed);
    } else if (cmp(residue, ZERO) > 0) {
      if (hasSon) {
        /* الأبناء والبنات عصبة بالنفس وبالغير (م١٧/١، م١٩/١) */
        var parts = h.sons * 2 + h.daughters;
        if (h.sons) extra.push({ key: 'son', count: h.sons, frac: mul(residue, F(h.sons * 2, parts)), articles: [17, 19], role: 'تعصيب', note: 'للذكر مثل حظ الأنثيين' });
        if (h.daughters) extra.push({ key: 'daughter', count: h.daughters, frac: mul(residue, F(h.daughters, parts)), articles: [19], role: 'تعصيب', note: 'عصبة بالغير مع الابن، للذكر مثل حظ الأنثيين' });
      } else if (h.father) {
        extra.push({ key: 'father', count: 1, frac: residue, articles: fatherArticles, role: 'تعصيب', note: (hasChild ? 'الباقي تعصيبا مع البنت (م٢١)' : 'الباقي بعد أصحاب الفروض') });
      } else if (fb > 0) {
        var p2 = fb * 2 + fs;
        extra.push({ key: 'fullBrother', count: fb, frac: mul(residue, F(fb * 2, p2)), articles: [17, 19], role: 'تعصيب', note: 'للذكر مثل حظ الأنثيين' });
        if (fs > 0) extra.push({ key: 'fullSister', count: fs, frac: mul(residue, F(fs, p2)), articles: [19], role: 'تعصيب', note: 'عصبة بالغير مع الأخ الشقيق' });
      } else if (sistersAsabaWithDaughters) {
        extra.push({ key: 'fullSister', count: fs, frac: residue, articles: [20], role: 'تعصيب', note: 'عصبة مع الغير: الباقي بعد الفروض (م٢٠)' });
      } else {
        /* لا عصبة وباقٍ: الرد (م٣٠) خارج النسخة الأولى */
        return {
          ok: false,
          reason: 'radd',
          message: 'الباقي بعد الفروض مش ليه عصبة. الرد على أصحاب الفروض (م٣٠) مش مدعوم في النسخة الأولى.',
          details: { heirs: h, fixedTotal: frStr(sumFixed), residue: frStr(residue) }
        };
      }
    } else if (cmp(residue, ZERO) < 0) {
      aslNote = 'عالت المسألة (م١٥): الأنصباء زادت على التركة فتقسم بنسبة الأنصباء.';
    }

    /* ---- التجميع ---- */
    var all = fixed.concat(extra);
    var byKey = {};
    all.forEach(function (x) {
      if (!byKey[x.key]) byKey[x.key] = { key: x.key, label: LABEL[x.key] || x.label || x.key, count: 0, frac: ZERO, articles: [], role: x.role, notes: [] };
      var t = byKey[x.key];
      t.count += x.count;
      t.frac = add(t.frac, x.frac);
      x.articles.forEach(function (a) { if (t.articles.indexOf(a) < 0) t.articles.push(a); });
      if (x.note) t.notes.push(x.note);
      if (x.role === 'تعصيب') t.role = (t.role === 'فرض' || t.role === 'فرض وتعصيب') ? 'فرض وتعصيب' : 'تعصيب';
    });
    var rows = Object.keys(byKey).map(function (k) { return byKey[k]; });
    rows.forEach(function (r) { r.articles.sort(function (a, b) { return a - b; }); });

    /* أصل المسألة: مقام الفروض. ولو مفيش فروض، عدد رؤوس العصبة */
    var asl = 1, sumN = 0, awl = 0;
    if (fixed.length) {
      fixed.forEach(function (x) { asl = lcm(asl, x.frac.d); });
      fixed.forEach(function (x) { sumN += x.frac.n * (asl / x.frac.d); });
      awl = sumN > asl ? sumN : 0;
    } else {
      var heads = 0;
      if (hasSon) heads = h.sons * 2 + h.daughters;
      else if (fb > 0) heads = fb * 2 + fs;
      else if (h.father) heads = 1;
      else if (sistersAsabaWithDaughters) heads = fs;
      asl = heads || 1; sumN = asl;
    }

    /* النصيب الفعلي بعد العول (م١٥): الأنصباء تقسم بنسبة الأنصباء */
    var scale = awl ? F(asl, sumN) : F(1, 1);
    rows.forEach(function (r) {
      r.fracText = frStr(r.frac);
      r.eff = mul(r.frac, scale);
      r.effText = awl ? (r.eff.n * (awl / r.eff.d)) + '/' + awl : frStr(r.frac);
      r.percent = Math.round(toNum(r.eff) * 10000) / 100;
      r.amount = estate ? Math.round(toNum(r.eff) * estate * 100) / 100 : null;
      r.perPerson = r.count > 1 && r.amount !== null ? Math.round((r.amount / r.count) * 100) / 100 : null;
    });

    var total = estate ? Math.round(rows.reduce(function (s, r) { return s + (r.amount || 0); }, 0) * 100) / 100 : null;

    return {
      ok: true,
      estate: estate,
      total: total,
      asl: asl,
      awl: awl,
      rows: rows,
      blocked: blockedList,
      mushtaraka: mushtaraka,
      notes: aslNote ? [aslNote] : [],
      fixedTotal: frStr(sumFixed)
    };
  }

  return { calc: calc, _f: { F: F, add: add, sub: sub, mul: mul, cmp: cmp, frStr: frStr } };
});
