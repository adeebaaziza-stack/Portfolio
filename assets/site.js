(function(){
  /* fade-in on scroll */
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  } else { els.forEach(function(e){e.classList.add('in')}); }

  /* mobile menu */
  var btn=document.querySelector('.menu-btn'), links=document.querySelector('.links');
  if(btn&&links){btn.addEventListener('click',function(){var o=links.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.textContent=o?'Close':'Menu'});}

  /* soft ring cursor (mouse only) */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches){
    var d=document.createElement('div'),r=document.createElement('div');d.className='c-dot';r.className='c-ring';
    document.body.append(d,r);document.documentElement.classList.add('has-cursor');
    var mx=-99,my=-99,rx=-99,ry=-99;
    addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;d.style.transform='translate('+mx+'px,'+my+'px)'});
    (function f(){rx+=(mx-rx)*.18;ry+=(my-ry)*.18;r.style.transform='translate('+rx+'px,'+ry+'px)';requestAnimationFrame(f)})();
    document.addEventListener('mouseover',function(e){document.documentElement.classList.toggle('c-hover',!!e.target.closest('a,button,.card'))});
  }

  /* experience spotlight */
  var tl=document.querySelector('.tl');
  if(tl && !matchMedia('(prefers-reduced-motion:reduce)').matches){
    tl.classList.add('spot');
    var jobs=[].slice.call(tl.querySelectorAll('.job'));
    function pick(){var mid=innerHeight*.45,best=null,bd=1e9;jobs.forEach(function(j){var b=j.getBoundingClientRect();var dd=Math.abs((b.top+b.bottom)/2-mid);if(dd<bd){bd=dd;best=j}});jobs.forEach(function(j){j.classList.toggle('on',j===best)})}
    addEventListener('scroll',pick,{passive:true});addEventListener('resize',pick);pick();
    jobs.forEach(function(j){j.addEventListener('mouseenter',function(){jobs.forEach(function(k){k.classList.toggle('on',k===j)})})});
  }
  /* notebook: types, pauses, erases, moves to the next story, forever */
  var nb=document.querySelector('.nb');
  if(nb){
    var pre=nb.querySelector('pre'), fname=nb.querySelector('.bar span');
    var P='>>> ';
    var S=[
      {f:'ai_wages.ipynb',l:[
        ['c',[['p',P],['','wages.plot(raw=True)']]],
        ['o',[['c','    everyone looks better off']]],
        ['c',[['p',P],['','wages.adjust_for('],['g','"inflation"'],['',')']]],
        ['o',[['c','    the real story: '],['g',"who's left behind"]]]]},
      {f:'food_banks.ipynb',l:[
        ['c',[['p',P],['','visits.compare('],['g','"pre-pandemic"'],['',', '],['g','"now"'],['',')']]],
        ['o',[['c','    growth: '],['g','4.4x']]],
        ['c',[['p',P],['','clients.where(household='],['g','"working"'],['',')']]],
        ['o',[['c','    share: '],['g','46%'],['c',' have a job']]]]},
      {f:'debt_decision.ipynb',l:[
        ['c',[['p',P],['','compare('],['g','"bank loan"'],['',', '],['g','"bond"'],['',')']]],
        ['o',[['c','    yearly payments: '],['g','$2.8M vs $738K']]],
        ['c',[['p',P],['','biggest_risk()']]],
        ['o',[['c','    '],['g','cash'],['c',', not profit']]]]}
    ];
    function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
    function full(line){return line[1].map(function(sg){return '<span class="'+sg[0]+'">'+esc(sg[1])+'</span>'}).join('')}
    var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var caret='<span class="caret"></span>';
    function render(rows){pre.innerHTML=rows.map(function(r){return '<span class="ln show">'+r+'</span>'}).join('')}
    if(reduce){render(S[0].l.map(full));}
    else{
      nb.classList.remove('typing');
      var k=0;
      function play(){
        var sc=S[k%S.length]; fname.textContent=sc.f; var rows=[]; var li=0;
        function nextLine(){
          if(li>=sc.l.length){rows.push('<span class="p">'+esc(P)+'</span>'+caret);render(rows);setTimeout(erase,2600);return;}
          var line=sc.l[li];
          if(line[0]==='o'){setTimeout(function(){rows.push(full(line));render(rows.concat(['<span class="p">'+esc(P)+'</span>'+caret]).slice(0,rows.length));li++;setTimeout(nextLine,500)},250);return;}
          var segs=line[1], si=0, ci=0, done='';
          (function step(){
            var sg=segs[si]; ci++;
            var cur=done+'<span class="'+sg[0]+'">'+esc(sg[1].slice(0,ci))+'</span>';
            render(rows.concat([cur+caret]));
            if(ci>=sg[1].length){done+='<span class="'+sg[0]+'">'+esc(sg[1])+'</span>';si++;ci=0;}
            if(si<segs.length){setTimeout(step,si===0&&segs[0][0]==='p'?18:30+Math.random()*45);}
            else{rows.push(done);li++;setTimeout(nextLine,320);}
          })();
        }
        function erase(){
          // delete text from the end, character by character
          var plain=sc.l.map(function(line){return line[1].map(function(x){return x[1]}).join('')});
          var total=plain.join('').length, n=total;
          (function back(){
            n=Math.max(0,n-3); var left=n, out=[];
            for(var i=0;i<plain.length&&left>0;i++){var take=Math.min(left,plain[i].length);out.push(esc(plain[i].slice(0,take)));left-=take;}
            if(out.length) out[out.length-1]+=caret; else out=[caret];
            render(out);
            if(n>0) setTimeout(back,14); else {k++;setTimeout(play,450);}
          })();
        }
        nextLine();
      }
      setTimeout(play,600);
    }
  }
  /* how-I-work band: words rise in one by one */
  var hq=document.querySelector('.how .q');
  if(hq){var words=hq.textContent.trim().split(/\s+/);hq.innerHTML=words.map(function(w,i){return '<span class="w" style="transition-delay:'+(0.35+i*0.045).toFixed(2)+'s">'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>'}).join(' ');}
  /* how-I-work band animates when it scrolls in */
  var how=document.querySelector('.how');
  if(how&&'IntersectionObserver' in window){var ho=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){how.classList.add('in');ho.disconnect()}})},{threshold:.25});ho.observe(how);}else if(how){how.classList.add('in')}
})();
