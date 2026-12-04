(function(){
  var KINDS=[["law","القوانين"],["ruling","الأحكام"],["book","الكتب والدراسات"]];
  var ORDER=["const","civil","criminal","procedure","commercial","labour","family","portal","court"];
  function norm(s){return String(s||"").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase();}
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}
  function $(s){return document.querySelector(s)}
  function mb(b){return (b/1048576).toFixed(b>1048576*9?0:1).replace(".",".")+" م.ب"}
  function text(x){return [x.title,x.auth,x.year,x.use,x.src,x.note,window.LIB_GROUPS[x.g]].join(" ")}
  function ext(u){return /^https?:/.test(u)?' target="_blank" rel="noopener noreferrer"':''}
  function relHtml(x){
    if(!x.rel||!x.rel.length)return '';
    return '<div class="rel"><b>مقالات ذات صلة:</b> '+x.rel.map(function(r){return '<a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(r.t)+'</a>'+(r.g?'<small> (المدونة الثانية)</small>':'')}).join('<span class="sep"> · </span>')+'</div>';
  }
  function card(x){
    var hosted=!!x.file,href=x.file||x.url;
    var st=hosted?'<span class="pill ok">ملف على الموقع</span>':(x.st==="private"?'<span class="pill pv">موقع خاص</span>':(x.internal?'<span class="pill ok">من موقعنا</span>':'<span class="pill ln">رابط خارجي</span>'));
    var icon=hosted?'<div class="fi file"><b>PDF</b><span>'+mb(x.bytes)+'</span>'+(x.pages?'<span>'+x.pages+' صفحة</span>':'')+'</div>':'<div class="fi link"><b>'+(x.internal?'←':'↗')+'</b><span>'+(x.internal?'صفحة':'مصدر')+'</span></div>';
    var meta='الجهة: '+esc(x.auth)+(x.year?' · '+esc(x.year):'')+' · المصدر: '+(hosted&&x.srcUrl?'<a href="'+esc(x.srcUrl)+'"'+ext(x.srcUrl)+'>'+esc(x.src)+'</a>':esc(x.src));
    var acts=hosted?'<a class="go" href="'+esc(href)+'" download>تحميل الملف</a><a class="go ghost" href="'+esc(href)+'" target="_blank" rel="noopener">فتح</a>'
      :'<a class="go"'+ext(href)+' href="'+esc(href)+'">'+(/\.pdf(\?|$)/i.test(href)?'فتح الملف':(x.internal?'فتح الرف':'فتح المصدر'))+'</a>'+(x.alt?'<a class="go ghost"'+ext(x.alt.u)+' href="'+esc(x.alt.u)+'">'+esc(x.alt.t)+'</a>':'');
    return '<li class="lb">'+icon+'<div class="bd"><div class="pillrow">'+st+'</div><h3>'+esc(x.title)+'</h3><p class="use">'+esc(x.use)+'</p><span class="meta">'+meta+'</span>'+(x.note?'<em class="cond">'+esc(x.note)+'</em>':'')+relHtml(x)+'</div><div class="acts">'+acts+'</div></li>';
  }
  var items=window.LIB_ITEMS,S={q:"",k:"law",g:""};
  var h=(location.hash||"").replace("#","");if(KINDS.some(function(k){return k[0]===h}))S.k=h;
  var qs=new URLSearchParams(location.search);S.q=qs.get("q")||"";if(qs.get("g"))S.g=qs.get("g");
  document.addEventListener("DOMContentLoaded",function(){
    var q=$("#q"),tabs=$("#tabs"),chips=$("#chips"),box=$("#lib"),cnt=$("#cnt");
    q.value=S.q;
    function matches(x){return !S.q||S.q.split(/\s+/).every(function(w){return norm(text(x)).indexOf(norm(w))>-1});}
    function draw(){
      tabs.innerHTML=KINDS.map(function(k){var n=items.filter(function(x){return x.kind===k[0]&&matches(x)}).length;return '<button class="tab" role="tab" data-k="'+k[0]+'" aria-selected="'+(S.k===k[0])+'">'+k[1]+'<small>'+n+'</small></button>'}).join("");
      var pool=items.filter(function(x){return x.kind===S.k});
      var used=ORDER.filter(function(g){return pool.some(function(x){return x.g===g})});
      if(S.g&&used.indexOf(S.g)<0)S.g="";
      chips.innerHTML=used.length>1&&S.k==="law"?'<button class="chip" data-g="" aria-pressed="'+(S.g==="")+'">الكل</button>'+used.map(function(g){return '<button class="chip" data-g="'+g+'" aria-pressed="'+(S.g===g)+'">'+window.LIB_GROUPS[g]+'</button>'}).join(""):"";
      var res=pool.filter(function(x){return matches(x)&&(!S.g||S.k!=="law"||x.g===S.g)});
      var out="";
      ORDER.forEach(function(g){var r=res.filter(function(x){return x.g===g});if(!r.length)return;
        r.sort(function(a,b){return (b.file?1:0)-(a.file?1:0)});
        out+='<h2 class="grp">'+window.LIB_GROUPS[g]+' <small>'+r.length+'</small></h2><ul class="lst">'+r.map(card).join("")+'</ul>';});
      box.innerHTML=out||'<div class="empty">لا توجد نتائج لهذا البحث. جرّب كلمة أقصر أو امسح الفلاتر.</div>';
      cnt.textContent=res.length+" من "+pool.length;
      var p=new URLSearchParams();if(S.q)p.set("q",S.q);if(S.g&&S.k==="law")p.set("g",S.g);
      try{history.replaceState(null,"",location.pathname+(p.toString()?"?"+p:"")+"#"+S.k)}catch(_){}
    }
    tabs.addEventListener("click",function(e){var b=e.target.closest(".tab");if(!b)return;S.k=b.dataset.k;S.g="";draw();});
    chips.addEventListener("click",function(e){var b=e.target.closest(".chip");if(!b)return;S.g=b.dataset.g;draw();});
    q.addEventListener("input",function(){S.q=q.value.trim();draw();});
    $("#rs").addEventListener("click",function(){S.q="";S.g="";q.value="";draw();});
    draw();
  });
})();
