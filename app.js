(function(){
  var MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function norm(s){return String(s||"").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}).toLowerCase();}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
  function dparts(iso){var p=iso.split("-");return {y:p[0],m:MONTHS[+p[1]-1],d:+p[2]};}
  function fmtDate(iso){var d=dparts(iso);return d.d+" "+d.m+" "+d.y;}
  function tagHtml(t){return (t||[]).map(function(k){return '<span class="tg">'+esc(window.TAGS[k]||k)+'</span>'}).join("");}
  function dtHtml(iso){var d=dparts(iso);return '<time class="dt" datetime="'+iso+'"><b>'+d.d+'</b><span>'+d.m+'</span><i>'+d.y+'</i></time>';}

  function lawText(x){return [x.no,x.year,"قانون",x.title,x.change,x.ref,x.src,fmtDate(x.date),(x.tags||[]).map(function(k){return window.TAGS[k]}).join(" ")].join(" ");}
  function rulText(x){return [x.ref,x.chamber,x.principle,x.cond,x.src,fmtDate(x.date),"نقض الطعن",(x.tags||[]).map(function(k){return window.TAGS[k]}).join(" ")].join(" ");}
  function lawHtml(x){
    return '<li class="it" data-y="'+x.date.slice(0,4)+'">'+dtHtml(x.date)+
      '<div class="bd"><h3><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">قانون رقم '+x.no+' لسنة '+x.year+'</a>'+tagHtml(x.tags)+'</h3>'+
      '<p><b>'+esc(x.title)+'.</b> '+esc(x.change)+'</p>'+
      '<span class="meta">الجهة: '+esc(x.auth)+' · '+esc(x.ref)+' · المصدر: '+esc(x.src)+'</span></div>'+
      '<a class="go" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+(/\.pdf/i.test(x.url)?'فتح الملف':'فتح النص')+'</a></li>';
  }
  function rulHtml(x){
    return '<li class="it" data-y="'+x.date.slice(0,4)+'">'+dtHtml(x.date)+
      '<div class="bd"><h3><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.ref)+'</a><small>'+esc(x.chamber)+'</small>'+tagHtml(x.tags)+'</h3>'+
      '<p class="pr"><b>المبدأ:</b> '+esc(x.principle)+'<em class="cond"><b>الشرط:</b> '+esc(x.cond)+'</em></p>'+
      '<span class="meta">الجهة: '+esc(x.auth)+' · جلسة '+fmtDate(x.date)+' · المصدر: '+esc(x.src)+'</span></div>'+
      '<a class="go" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">فتح المصدر</a></li>';
  }
  function listHtml(items,fn,withYears){
    var out="",y="";
    items.forEach(function(x){
      var yy=x.date.slice(0,4);
      if(withYears&&yy!==y){y=yy;out+='<li class="yr" aria-hidden="true"><span>'+yy+'</span></li>';}
      out+=fn(x);
    });
    return out;
  }
  function sortNew(a){return a.slice().sort(function(p,q){return q.date.localeCompare(p.date)||(+q.no||0)-(+p.no||0)});}
  function match(text,q){var t=norm(text),ws=norm(q).split(/\s+/).filter(Boolean);return ws.every(function(w){return t.indexOf(w)>-1});}

  /* header: hide on scroll down, show on scroll up */
  (function(){
    var hd=$(".hd"),last=0,menu=$(".nv"),mb=$(".mb");
    if(mb){mb.addEventListener("click",function(){var o=menu.classList.toggle("open");mb.setAttribute("aria-expanded",o)});}
    if(!hd)return;
    window.addEventListener("scroll",function(){
      var y=window.scrollY;
      if(menu&&menu.classList.contains("open")){last=y;return;}
      if(y>last+8&&y>120)hd.classList.add("off");else if(y<last-6||y<60)hd.classList.remove("off");
      last=y;
    },{passive:true});
  })();

  /* contact links */
  document.addEventListener("DOMContentLoaded",function(){
    var S=window.SITE||{phone:"01227396991",whatsapp:"201227396991"};
    $$("[data-site]").forEach(function(e){e.textContent=S[e.dataset.site]});
    $$("[data-tel]").forEach(function(e){e.href="tel:"+S.phone});
    $$("[data-wa]").forEach(function(e){e.href="https://wa.me/"+S.whatsapp});
    var u=$("[data-updated]");if(u&&window.LIB_UPDATED)u.textContent=fmtDate(window.LIB_UPDATED);
    if(!$('link[rel="icon"]')){var ic=document.createElement("link");ic.rel="icon";ic.type="image/svg+xml";ic.href="favicon.svg";document.head.appendChild(ic);}
  });

  /* hero 3D tilt + live chips */
  document.addEventListener("DOMContentLoaded",function(){
    var st=$(".stack");if(!st)return;
    var L=sortNew(window.LAWS)[0],R=sortNew(window.RULINGS)[0];
    var a=$(".chipdoc.a",st),b=$(".chipdoc.b",st);
    if(a&&L)a.innerHTML='<b>قانون '+L.no+' لسنة '+L.year+'</b><span>'+fmtDate(L.date)+'</span>';
    if(b&&R)b.innerHTML='<b>'+esc(R.ref.replace(/ \(.*/,""))+'</b><span>جلسة '+fmtDate(R.date)+'</span>';
    var sc=$(".scene");
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    function mv(cx,cy){var r=sc.getBoundingClientRect();var x=(cx-r.left)/r.width-.5,y=(cy-r.top)/r.height-.5;st.style.setProperty("--ry",(-12-x*26)+"deg");st.style.setProperty("--rx",(6-y*18)+"deg");}
    sc.addEventListener("pointermove",function(e){mv(e.clientX,e.clientY)});
    sc.addEventListener("pointerleave",function(){st.style.setProperty("--ry","-12deg");st.style.setProperty("--rx","6deg")});
  });

  /* shelves */
  function hl(root,q){
    if(!q)return;var ws=norm(q).split(/\s+/).filter(function(w){return w.length>1});if(!ws.length)return;
    /* highlight only plain text of principle/title nodes, safe approach: skip */
  }
  function initShelf(opts){
    var box=$(opts.mount),input=$(opts.input),cnt=$(opts.count),chipsBox=$(opts.chips),yearSel=$(opts.year);
    var all=sortNew(opts.data),state={q:"",t:"",y:""};
    var qs=new URLSearchParams(location.search);
    state.q=qs.get("q")||"";state.t=qs.get("t")||"";state.y=qs.get("y")||"";
    if(input)input.value=state.q;
    var years=Array.from(new Set(all.map(function(x){return x.date.slice(0,4)})));
    if(yearSel){yearSel.innerHTML='<option value="">كل السنوات</option>'+years.map(function(y){return '<option value="'+y+'">'+y+'</option>'}).join("");yearSel.value=state.y;}
    if(chipsBox){
      var used={};all.forEach(function(x){(x.tags||[]).forEach(function(k){used[k]=1})});
      chipsBox.innerHTML='<button class="chip" data-t="" aria-pressed="true">الكل</button>'+Object.keys(window.TAGS).filter(function(k){return used[k]}).map(function(k){return '<button class="chip" data-t="'+k+'" aria-pressed="false">'+window.TAGS[k]+'</button>'}).join("");
      chipsBox.addEventListener("click",function(e){var b=e.target.closest(".chip");if(!b)return;state.t=b.dataset.t;draw();});
    }
    if(input)input.addEventListener("input",function(){state.q=input.value;draw();});
    if(yearSel)yearSel.addEventListener("change",function(){state.y=yearSel.value;draw();});
    var rs=$(opts.reset);if(rs)rs.addEventListener("click",function(){state={q:"",t:"",y:""};if(input)input.value="";if(yearSel)yearSel.value="";draw();});
    function draw(){
      var res=all.filter(function(x){
        if(state.t&&(x.tags||[]).indexOf(state.t)<0)return false;
        if(state.y&&x.date.slice(0,4)!==state.y)return false;
        if(state.q&&!match(opts.text(x),state.q))return false;
        return true;
      });
      if(chipsBox)$$(".chip",chipsBox).forEach(function(c){c.setAttribute("aria-pressed",String(c.dataset.t===state.t))});
      box.innerHTML=res.length?listHtml(res,opts.html,!state.q):'<li class="empty">لا توجد نتائج لهذا البحث. جرّب كلمة أقصر أو امسح الفلاتر.</li>';
      if(cnt)cnt.textContent=res.length+" من "+all.length;
      var p=new URLSearchParams();if(state.q)p.set("q",state.q);if(state.t)p.set("t",state.t);if(state.y)p.set("y",state.y);
      try{history.replaceState(null,"",location.pathname+(p.toString()?"?"+p:""))}catch(_){}
    }
    draw();
  }
  document.addEventListener("DOMContentLoaded",function(){
    var pg=document.body.dataset.page;
    if(pg==="laws")initShelf({mount:"#list",input:"#q",count:"#cnt",chips:"#chips",year:"#yr",reset:"#rs",data:window.LAWS,text:lawText,html:lawHtml});
    if(pg==="rulings")initShelf({mount:"#list",input:"#q",count:"#cnt",chips:"#chips",year:"#yr",reset:"#rs",data:window.RULINGS,text:rulText,html:rulHtml});
    if(pg==="home"){
      var q=$("#hq"),out=$("#hres"),LS=sortNew(window.LAWS),RS=sortNew(window.RULINGS);
      function home(){
        var v=q.value.trim();
        var l=v?LS.filter(function(x){return match(lawText(x),v)}):LS.slice(0,3);
        var r=v?RS.filter(function(x){return match(rulText(x),v)}):RS.slice(0,3);
        out.innerHTML=
          '<h3 class="t3">تشريعات '+(v?'('+l.length+')':'<small>الأحدث</small>')+'</h3><ul class="shelf">'+(l.length?l.map(lawHtml).join(""):'<li class="empty">لا نتائج في التشريعات.</li>')+'</ul>'+(v?'':'<a class="more" href="laws.html">كل التشريعات ←</a>')+
          '<h3 class="t3">أحكام النقض '+(v?'('+r.length+')':'<small>الأحدث</small>')+'</h3><ul class="shelf">'+(r.length?r.map(rulHtml).join(""):'<li class="empty">لا نتائج في أحكام النقض.</li>')+'</ul>'+(v?'':'<a class="more" href="rulings.html">كل أحكام النقض ←</a>');
      }
      q.addEventListener("input",home);
      var qq=new URLSearchParams(location.search).get("q");if(qq)q.value=qq;
      home();
    }
  });
})();
