(function(){
  var galleries=document.querySelectorAll('.screens');
  if(!galleries.length)return;

  var dialog,img,countEl,closeBtn,prevBtn,nextBtn,lockY=0;
  var items=[],index=0,opener=null,startX=0,startY=0;

  function labelsFrom(gallery){
    return {
      close:gallery.getAttribute('data-close')||'Close',
      prev:gallery.getAttribute('data-prev')||'Previous',
      next:gallery.getAttribute('data-next')||'Next',
      label:gallery.getAttribute('data-label')||'Screenshots'
    };
  }

  function ensureDialog(gallery){
    var L=labelsFrom(gallery);
    if(!dialog){
      dialog=document.createElement('dialog');
      dialog.className='screens-dialog';
      img=document.createElement('img');
      img.width=540;
      img.height=960;
      img.alt='';
      countEl=document.createElement('p');
      countEl.className='screens-dialog-count';
      closeBtn=document.createElement('button');
      closeBtn.type='button';
      closeBtn.className='screens-dialog-close';
      closeBtn.innerHTML='&times;';
      prevBtn=document.createElement('button');
      prevBtn.type='button';
      prevBtn.className='screens-dialog-prev';
      prevBtn.innerHTML='&#8249;';
      nextBtn=document.createElement('button');
      nextBtn.type='button';
      nextBtn.className='screens-dialog-next';
      nextBtn.innerHTML='&#8250;';
      dialog.appendChild(closeBtn);
      dialog.appendChild(prevBtn);
      dialog.appendChild(img);
      dialog.appendChild(countEl);
      dialog.appendChild(nextBtn);
      document.body.appendChild(dialog);

      closeBtn.addEventListener('click',function(){dialog.close();});
      prevBtn.addEventListener('click',function(){go(-1);});
      nextBtn.addEventListener('click',function(){go(1);});
      dialog.addEventListener('click',function(e){
        if(e.target===dialog)dialog.close();
      });
      dialog.addEventListener('close',function(){
        document.body.classList.remove('screens-lock');
        document.body.style.top='';
        window.scrollTo(0,lockY);
        if(opener&&typeof opener.focus==='function')opener.focus();
        opener=null;
      });
      dialog.addEventListener('keydown',function(e){
        if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}
        else if(e.key==='ArrowRight'){e.preventDefault();go(1);}
      });
      dialog.addEventListener('touchstart',function(e){
        if(!e.changedTouches.length)return;
        startX=e.changedTouches[0].clientX;
        startY=e.changedTouches[0].clientY;
      },{passive:true});
      dialog.addEventListener('touchend',function(e){
        if(!e.changedTouches.length)return;
        var dx=e.changedTouches[0].clientX-startX;
        var dy=e.changedTouches[0].clientY-startY;
        if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy))return;
        go(dx<0?1:-1);
      },{passive:true});
    }
    dialog.setAttribute('aria-label',L.label);
    closeBtn.setAttribute('aria-label',L.close);
    prevBtn.setAttribute('aria-label',L.prev);
    nextBtn.setAttribute('aria-label',L.next);
  }

  function show(i){
    if(!items.length)return;
    index=(i+items.length)%items.length;
    var item=items[index];
    img.src=item.href;
    img.alt=item.alt||'';
    countEl.textContent=(index+1)+' / '+items.length;
    [1,-1].forEach(function(d){
      var n=items[(index+d+items.length)%items.length];
      if(n&&!n.pre){n.pre=new Image();n.pre.src=n.href;}
    });
  }

  function go(step){show(index+step);}

  function openAt(gallery,i,from){
    items=[].map.call(gallery.querySelectorAll('a'),function(a){
      var pic=a.querySelector('img');
      return {href:a.getAttribute('href'),alt:pic?pic.getAttribute('alt')||'':''};
    });
    if(!items.length)return;
    ensureDialog(gallery);
    opener=from||null;
    show(i);
    lockY=window.scrollY||window.pageYOffset||0;
    document.body.style.top=(-lockY)+'px';
    document.body.classList.add('screens-lock');
    if(typeof dialog.showModal==='function')dialog.showModal();
    else dialog.setAttribute('open','');
    closeBtn.focus();
  }

  galleries.forEach(function(gallery){
    var links=gallery.querySelectorAll('a');
    links.forEach(function(a,i){
      a.addEventListener('click',function(e){
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
        if(typeof HTMLDialogElement==='undefined')return;
        e.preventDefault();
        openAt(gallery,i,a);
      });
    });
  });
})();
