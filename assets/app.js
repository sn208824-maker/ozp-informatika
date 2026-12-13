/* ОЗП · Информатика — общий движок страниц дней (вкладки, слайды, тест, карточки, лайтбокс) */
(function(){
  "use strict";
  var D = window.DAY || {};
  var LETTERS = ["А","Б","В","Г","Д","Е"];
  function $(s,r){return (r||document).querySelector(s);}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}

  /* ---------- Вкладки (с адресом #вкладка) ---------- */
  var tabs=$$(".tab");
  function openTab(id,push){
    var found=false;
    tabs.forEach(function(t){var on=t.dataset.tab===id;t.setAttribute("aria-selected",on?"true":"false");if(on){found=true;t.scrollIntoView({block:"nearest",inline:"center"});}});
    if(!found)return;
    $$(".panel").forEach(function(p){p.classList.toggle("active",p.id==="tab-"+id);});
    if(push&&history.replaceState)history.replaceState(null,"","#"+id);
    var bar=$(".tabs");if(bar&&push){window.scrollTo({top:bar.offsetTop,behavior:"smooth"});}
  }
  tabs.forEach(function(t){t.addEventListener("click",function(){openTab(t.dataset.tab,true);});});
  $$("[data-goto]").forEach(function(b){b.addEventListener("click",function(e){e.preventDefault();openTab(b.dataset.goto,true);});});
  if(tabs.length){var h=(location.hash||"").slice(1);openTab(h&&$("#tab-"+h)?h:tabs[0].dataset.tab,false);}

  /* ---------- Лайтбокс ---------- */
  var lb=el("div","lightbox",'<button class="close" aria-label="Закрыть">×</button><img alt="">');
  document.body.appendChild(lb);
  function openLB(src,alt){$("img",lb).src=src;$("img",lb).alt=alt||"";lb.classList.add("open");}
  lb.addEventListener("click",function(e){if(e.target!==$("img",lb))lb.classList.remove("open");});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")lb.classList.remove("open");});
  $$("[data-zoom]").forEach(function(b){b.addEventListener("click",function(){openLB(b.dataset.zoom,b.getAttribute("aria-label"));});});

  /* ---------- Кнопка «наверх» ---------- */
  var top=el("button","to-top","↑");top.setAttribute("aria-label","Наверх");document.body.appendChild(top);
  top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});
  window.addEventListener("scroll",function(){top.classList.toggle("show",window.scrollY>600);},{passive:true});

  /* ---------- Слайды ---------- */
  var sv=$("#slides-viewer");
  if(sv&&D.slides&&D.slides.length){
    var cur=0,n=D.slides.length;
    sv.innerHTML='<div class="stage"><img alt=""><span class="counter"></span></div>'+
      '<div class="slide-nav"><button class="btn ghost" data-a="prev">← Назад</button><button class="btn" data-a="next">Вперёд →</button></div>'+
      '<h3 class="slide-title"></h3><div class="note"></div><div class="thumbs"></div>';
    var img=$(".stage img",sv),thumbs=$(".thumbs",sv);
    D.slides.forEach(function(s,i){var b=el("button");b.setAttribute("aria-label","Слайд "+(i+1));b.innerHTML='<img loading="lazy" src="'+s.src+'" alt="">';b.addEventListener("click",function(){show(i);});thumbs.appendChild(b);});
    function show(i){
      cur=(i+n)%n;var s=D.slides[cur];
      img.src=s.src;img.alt=s.title;
      $(".counter",sv).textContent="Слайд "+(cur+1)+" из "+n;
      $(".slide-title",sv).textContent=(cur+1)+". "+s.title;
      $(".note",sv).innerHTML="<b>Методическое пояснение.</b> "+esc(s.note);
      $$("button",thumbs).forEach(function(b,j){b.classList.toggle("on",j===cur);});
      var on=$$("button",thumbs)[cur];if(on)thumbs.scrollTo({left:on.offsetLeft-thumbs.clientWidth/2+on.clientWidth/2,behavior:"smooth"});
      if(D.slides[cur+1]){var pre=new Image();pre.src=D.slides[cur+1].src;}
    }
    $("[data-a=prev]",sv).addEventListener("click",function(){show(cur-1);});
    $("[data-a=next]",sv).addEventListener("click",function(){show(cur+1);});
    img.addEventListener("click",function(){openLB(D.slides[cur].src,D.slides[cur].title);});
    var x0=null;
    $(".stage",sv).addEventListener("touchstart",function(e){x0=e.touches[0].clientX;},{passive:true});
    $(".stage",sv).addEventListener("touchend",function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)show(cur+(dx<0?1:-1));x0=null;});
    document.addEventListener("keydown",function(e){if(!$("#tab-slides.active"))return;if(e.key==="ArrowRight")show(cur+1);if(e.key==="ArrowLeft")show(cur-1);});
    show(0);
  }

  /* ---------- Тест ---------- */
  var qz=$("#quiz");
  if(qz&&D.questions&&D.questions.length){
    var Q=D.questions,answered,score;
    function renderQuiz(){
      answered=0;score=0;qz.innerHTML="";
      var bar=el("div","score",'<span>Баллы: <b class="sc">0</b> из '+Q.length+'</span><div class="progress"><i></i></div><span class="done">Отвечено: 0/'+Q.length+'</span>');
      qz.appendChild(bar);
      var ctxShown=false;
      Q.forEach(function(q,qi){
        if(q.ctx&&!ctxShown&&D.contextHtml){ctxShown=true;qz.appendChild(el("div","card",D.contextHtml));}
        var box=el("div","q");
        box.innerHTML='<div class="meta"><span class="pill sap">Вопрос '+(qi+1)+'</span><span class="pill gold">Уровень '+esc(q.level)+'</span><span class="pill">'+esc(q.topic)+'</span> '+esc(q.src||"")+'</div><div class="qt">'+esc(q.text)+'</div>';
        var opts=el("div","opts");
        q.options.forEach(function(o,oi){
          var b=el("button","opt",'<span class="l">'+LETTERS[oi]+')</span><span>'+esc(o)+'</span>');
          b.addEventListener("click",function(){
            $$(".opt",opts).forEach(function(x,xi){x.disabled=true;if(xi===q.correct)x.classList.add("right");});
            var ok=oi===q.correct;if(!ok)b.classList.add("wrong");
            answered++;if(ok)score++;
            var fb=$(".fb",box);fb.className="fb show "+(ok?"ok":"no");
            fb.innerHTML='<div class="verdict">'+(ok?"Верно!":"Неверно. Правильный ответ: "+LETTERS[q.correct]+") "+esc(q.options[q.correct]))+'</div>'+
              '<div><b>Разбор.</b> '+esc(q.solution)+'</div>'+(q.trap?'<div class="trap"><b>⚠ Типичная ловушка ОЗП.</b> '+esc(q.trap)+'</div>':"");
            update();
          });
          opts.appendChild(b);
        });
        box.appendChild(opts);box.appendChild(el("div","fb"));
        qz.appendChild(box);
      });
      var res=el("div","card result");res.id="quiz-result";res.style.display="none";qz.appendChild(res);
      var again=el("div","btns");again.innerHTML='<button class="btn gold">↻ Пройти заново</button>';
      again.firstChild.addEventListener("click",function(){renderQuiz();qz.scrollIntoView({behavior:"smooth"});});
      qz.appendChild(again);
    }
    function update(){
      $(".sc",qz).textContent=score;$(".done",qz).textContent="Отвечено: "+answered+"/"+Q.length;
      $(".progress i",qz).style.width=(answered/Q.length*100)+"%";
      if(answered===Q.length){var r=$("#quiz-result");var p=Math.round(score/Q.length*100);
        r.innerHTML='<h3>Результат: '+score+' из '+Q.length+' ('+p+' %)</h3><p>'+(p>=85?"Отлично! Тема Дня усвоена.":p>=60?"Хорошо! Повторите разборы ошибок и ловушки.":"Перечитайте конспект и пройдите тест ещё раз.")+'</p>';
        r.style.display="block";}
    }
    renderQuiz();
  }

  /* ---------- Флеш-карточки ---------- */
  var fcBox=$("#flashcards");
  if(fcBox&&D.cards&&D.cards.length){
    var C=D.cards,order,pos,known={},key="ozp-known-"+(D.id||"day");
    try{known=JSON.parse(localStorage.getItem(key)||"{}");}catch(e){known={};}
    fcBox.innerHTML='<div class="fc-top"><span class="pill sap fc-count"></span><span class="pill gold fc-known"></span><div class="progress" style="background:#E6DCC6"><i></i></div></div>'+
      '<div class="flash" tabindex="0" role="button" aria-label="Перевернуть карточку"><div class="flash-inner"><div class="face front"><span class="t"></span><small>Нажмите, чтобы перевернуть</small></div><div class="face back"><span class="d"></span><small>Нажмите, чтобы вернуться к термину</small></div></div></div>'+
      '<div class="slide-nav"><button class="btn ghost" data-f="prev">← Назад</button><button class="btn teal" data-f="know">Знаю ✓</button><button class="btn" data-f="next">Вперёд →</button></div>'+
      '<div class="btns"><button class="btn gold" data-f="shuffle">⤮ Перемешать</button><button class="btn ghost" data-f="reset">↺ Сбросить</button></div>';
    var flash=$(".flash",fcBox);
    function save(){try{localStorage.setItem(key,JSON.stringify(known));}catch(e){}}
    function draw(){
      var c=C[order[pos]];flash.classList.remove("flipped");
      $(".t",fcBox).textContent=c.term;$(".d",fcBox).innerHTML="<b>"+esc(c.term)+"</b><br>"+esc(c.def);
      var k=Object.keys(known).length;
      $(".face.front",fcBox).classList.toggle("known",!!known[c.term]);
      $(".fc-count",fcBox).textContent="Карточка "+(pos+1)+" из "+C.length;
      $(".fc-known",fcBox).textContent="Знаю: "+k+" из "+C.length;
      $(".progress i",fcBox).style.width=(k/C.length*100)+"%";
    }
    function flip(){flash.classList.toggle("flipped");}
    flash.addEventListener("click",flip);
    flash.addEventListener("keydown",function(e){if(e.key===" "||e.key==="Enter"){e.preventDefault();flip();}});
    $("[data-f=prev]",fcBox).addEventListener("click",function(){pos=(pos-1+C.length)%C.length;draw();});
    $("[data-f=next]",fcBox).addEventListener("click",function(){pos=(pos+1)%C.length;draw();});
    $("[data-f=know]",fcBox).addEventListener("click",function(){known[C[order[pos]].term]=1;save();pos=(pos+1)%C.length;draw();});
    $("[data-f=shuffle]",fcBox).addEventListener("click",function(){order=shuffle(order);pos=0;draw();});
    $("[data-f=reset]",fcBox).addEventListener("click",function(){known={};save();order=C.map(function(_,i){return i;});pos=0;draw();});
    var fx0=null;
    flash.addEventListener("touchstart",function(e){fx0=e.touches[0].clientX;},{passive:true});
    flash.addEventListener("touchend",function(e){if(fx0==null)return;var dx=e.changedTouches[0].clientX-fx0;if(Math.abs(dx)>50){e.preventDefault();pos=(pos+(dx<0?1:-1)+C.length)%C.length;draw();}fx0=null;});
    order=C.map(function(_,i){return i;});pos=0;draw();
  }
})();
