/* واجهة حاسب المواريث — تعمل مع faraid.js */
(function () {
  'use strict';
  var IDS = ['husband', 'wives', 'father', 'mother', 'sons', 'daughters', 'fullBrothers', 'fullSisters', 'maternalBrothers', 'maternalSisters'];
  var OUT = document.getElementById('h-out');
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var nf = function (n) {
    var s;
    try { s = Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); } catch (e) { s = String(n); }
    return s.replace(/[0-9]/g, function (d) { return AR[+d]; });
  };

  function val(id) { var el = document.getElementById('h-' + id); var n = el ? parseInt(el.value, 10) : 0; return isFinite(n) && n > 0 ? n : 0; }

  function collect() {
    var o = {}; IDS.forEach(function (k) { o[k] = val(k); });
    o.estate = Math.max(0, Number(document.getElementById('h-estate').value) || 0);
    return o;
  }

  function artText(arts) {
    if (!arts || !arts.length) return '';
    return arts.map(function (a) { return 'م' + nf(a); }).join(' · ');
  }

  function render(r, input) {
    if (!r.ok) {
      OUT.innerHTML = '<div class="warn"><b>' + (r.title || 'الحالة دي مش مدعومة في النسخة الأولى.') + '</b> ' + r.message +
        ' <a href="#case">ابعتها لي على واتساب</a> وأقرأها بأوراقها.</div>';
      return;
    }
    var anyHeir = IDS.some(function (k) { return input[k] > 0; });
    if (!anyHeir) { OUT.innerHTML = '<p class="note">اكتب وارثًا واحدًا على الأقل.</p>'; return; }

    var h = '<div class="asl">أصل المسألة: <b>' + nf(r.asl) + '</b>';
    if (r.awl) h += ' · عالت إلى <b>' + nf(r.awl) + '</b> (م' + nf(15) + ')';
    h += '</div>';
    if (r.mushtaraka) h += '<p class="note">طُبّق حكم المشاركة (المشتركة) في المادة ١٠: الثلث يقسم بين أولاد الأم والأخ الشقيق بالتساوي.</p>';

    h += '<div class="rtab-wrap"><table class="rtab"><thead><tr><th>الوارث</th><th>العدد</th><th>النصيب</th><th>النسبة</th><th>المبلغ</th><th>الأساس</th></tr></thead><tbody>';
    r.rows.forEach(function (x) {
      h += '<tr><td class="nm" data-l="الوارث"><b>' + x.label + '</b>' + (x.role !== 'فرض' ? ' <span class="tag">' + x.role + '</span>' : '') + '</td>' +
        '<td data-l="العدد">' + nf(x.count) + '</td>' +
        '<td data-l="النصيب"><span dir="ltr">' + (r.awl ? x.effText : x.fracText) + '</span></td>' +
        '<td data-l="النسبة">' + nf(x.percent) + '٪</td>' +
        '<td data-l="المبلغ">' + (x.amount === null ? '—' : nf(x.amount) + (x.perPerson !== null ? '<br><small>لكل فرد ' + nf(x.perPerson) + '</small>' : '')) + '</td>' +
        '<td class="arts" data-l="الأساس">' + artText(x.articles) + (x.notes.length ? '<br><small>' + x.notes.join(' — ') + '</small>' : '') + '</td></tr>';
    });
    h += '</tbody></table></div>';

    if (r.total !== null) h += '<p class="tot">المجموع: <b>' + nf(r.total) + '</b> جنيه' + (Math.abs(r.total - input.estate) > 0.5 ? ' <small>(فرق ' + nf(Math.round((input.estate - r.total) * 100) / 100) + ' جنيه)</small>' : '') + '</p>';

    if (r.blocked && r.blocked.length) {
      h += '<div class="blocked"><b>محجوبون:</b><ul>';
      r.blocked.forEach(function (b) {
        h += '<li>' + b.label + ' (' + nf(b.count) + ') — ' + b.why + ' (' + artText(b.articles) + ')</li>';
      });
      h += '</ul></div>';
    }

    h += '<p class="note"><b>معلومات عامة وليست استشارة قانونية.</b> الأنصبة محسوبة على القانون ٧٧ لسنة ١٩٤٣، والرقم تقديري على المبلغ المدخل، وليس فتوى. المسألة الحقيقية تحتاج مراجعة الأوراق: حصر الإرث، والوصية، والديون، ومن قد يكون وارثًا غير مذكور هنا.</p>';
    OUT.innerHTML = h;
  }

  function run() {
    if (!window.FARAID) { OUT.innerHTML = '<p class="note">تعذر تحميل محرك الحساب.</p>'; return; }
    var input = collect();
    render(window.FARAID.calc(input), input);
  }

  var go = document.getElementById('h-go');
  if (go) go.addEventListener('click', run);

  /* أمثلة سريعة */
  var PRESETS = {
    kids: { wives: 1, sons: 2, daughters: 1, estate: 240000 },
    parents: { father: 1, mother: 1, daughters: 1, estate: 360000 },
    siblings: { fullBrothers: 1, fullSisters: 2, estate: 500000 },
    awl: { husband: 1, fullSisters: 2, mother: 1, estate: 800000 }
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (b) {
    b.addEventListener('click', function () {
      var p = PRESETS[b.getAttribute('data-preset')] || {};
      IDS.forEach(function (k) { document.getElementById('h-' + k).value = p[k] || 0; });
      document.getElementById('h-estate').value = p.estate || 0;
      run();
      OUT.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* الاختبارات السبعة */
  var TESTS = [
    { n: '١ زوجة وولدان وبنت', in: { wives: 1, sons: 2, daughters: 1, estate: 240000 }, asl: 8, awl: 0, amt: { wife: 30000, son: 168000, daughter: 42000 } },
    { n: '٢أ أبوان وابن وبنت', in: { father: 1, mother: 1, sons: 1, daughters: 1, estate: 360000 }, asl: 6, awl: 0, amt: { father: 60000, mother: 60000, son: 160000, daughter: 80000 } },
    { n: '٢ب أبوان وبنت واحدة', in: { father: 1, mother: 1, daughters: 1, estate: 360000 }, asl: 6, awl: 0, amt: { father: 120000, mother: 60000, daughter: 180000 } },
    { n: '٣أ أخ شقيق وأختان شقيقتان', in: { fullBrothers: 1, fullSisters: 2, estate: 500000 }, asl: 4, awl: 0, amt: { fullBrother: 250000, fullSister: 250000 } },
    { n: '٣ب المشتركة', in: { husband: 1, mother: 1, maternalBrothers: 2, fullBrothers: 1, estate: 540000 }, asl: 6, awl: 0, amt: { husband: 270000, mother: 90000, maternalGroup: 120000, fullBrother: 60000 } },
    { n: '٤أ العول', in: { husband: 1, fullSisters: 2, mother: 1, estate: 800000 }, asl: 6, awl: 8, amt: { husband: 300000, fullSister: 400000, mother: 100000 } },
    { n: '٤ب المنبرية', in: { wives: 1, daughters: 2, father: 1, mother: 1, estate: 2700000 }, asl: 24, awl: 27, amt: { wife: 300000, daughter: 1600000, father: 400000, mother: 400000 } },
    { n: '٥أ زوج وأبوان (العمريتان)', in: { husband: 1, father: 1, mother: 1, estate: 600000 }, asl: 6, awl: 0, amt: { husband: 300000, mother: 100000, father: 200000 } },
    { n: '٥ب زوجة وأبوان (العمريتان)', in: { wives: 1, father: 1, mother: 1, estate: 600000 }, asl: 4, awl: 0, amt: { wife: 150000, mother: 150000, father: 300000 } },
    { n: '٥ج زوج وأبوان وأخوان محجوبان (الأم سدس)', in: { husband: 1, father: 1, mother: 1, fullBrothers: 2, estate: 600000 }, asl: 6, awl: 0, amt: { husband: 300000, mother: 100000, father: 200000 } },
    { n: '٥د زوجة وأبوان وأختان محجوبتان (الأم سدس)', in: { wives: 1, father: 1, mother: 1, fullSisters: 2, estate: 600000 }, asl: 12, awl: 0, amt: { wife: 150000, mother: 100000, father: 350000 } }
  ];
  var tb = document.getElementById('h-test');
  if (tb) tb.addEventListener('click', function () {
    var out = document.getElementById('h-testout'), ok = 0, rows = '';
    TESTS.forEach(function (t) {
      var r = window.FARAID.calc(t.in), errs = [];
      if (!r.ok) errs.push('رُفض الحساب');
      else {
        if (r.asl !== t.asl) errs.push('أصل المسألة ' + r.asl + ' بدل ' + t.asl);
        if (r.awl !== t.awl) errs.push('العول ' + r.awl + ' بدل ' + t.awl);
        Object.keys(t.amt).forEach(function (k) {
          var row = r.rows.filter(function (x) { return x.key === k; })[0];
          if (!row) errs.push('ناقص: ' + k);
          else if (Math.abs(row.amount - t.amt[k]) > 0.5) errs.push(k + ': ' + row.amount + ' بدل ' + t.amt[k]);
        });
      }
      if (errs.length) rows += '<li class="bad">✗ ' + t.n + ' — ' + errs.join('، ') + '</li>';
      else { ok++; rows += '<li class="good">✓ ' + t.n + ' — أصل ' + nf(r.asl) + (r.awl ? ' عالت إلى ' + nf(r.awl) : '') + '</li>'; }
    });
    out.innerHTML = '<ul class="tstout">' + rows + '</ul><p class="note">' + nf(ok) + ' من ' + nf(TESTS.length) + ' مطابق تمامًا.</p>';
  });
})();
