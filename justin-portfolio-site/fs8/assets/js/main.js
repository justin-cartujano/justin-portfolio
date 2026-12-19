/* FS8 Fort Lauderdale concept: shared page behaviour.
   The opt-in form never sends anything: details move to the payment page in sessionStorage (this tab only), never in the URL. */
(function(){
  "use strict";
  var KEY = 'fs8-lead';
  window.FS8 = {
    load: function(){ try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch(e){ return {}; } },
    save: function(d){ try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch(e){} }
  };

  /* reveal on scroll */
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, {rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  /* mobile sticky bar: shows after the hero, hides while the target form is on screen */
  var sticky = document.getElementById('stickybar');
  if (sticky) {
    var hero = document.querySelector('.hero, .co-top');
    var target = document.getElementById(sticky.dataset.hide || 'claim');
    var tick = false;
    var onScroll = function(){
      var past = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 400;
      var t = target ? target.getBoundingClientRect() : null;
      var seeing = t ? (t.top < window.innerHeight && t.bottom > 0) : false;
      sticky.classList.toggle('is-up', past && !seeing);
      tick = false;
    };
    window.addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive:true});
    onScroll();
  }

  /* opt-in form */
  var form = document.getElementById('leadForm');
  if (form) {
    var lead = FS8.load();
    ['name','email','phone'].forEach(function(k){ if (lead[k]) form.elements[k].value = lead[k]; });
    form.querySelectorAll('input').forEach(function(el){ el.addEventListener('input', function(){ el.classList.remove('err'); }); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var bad = null;
      ['name','email','phone'].forEach(function(k){
        var el = form.elements[k], v = el.value.trim(), ok = v !== '';
        if (k === 'email' && ok) ok = /\S+@\S+\.\S+/.test(v);
        if (k === 'phone' && ok) ok = v.replace(/\D/g,'').length >= 7;
        el.classList.toggle('err', !ok);
        if (!ok && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }
      FS8.save({ name: form.elements['name'].value.trim(), email: form.elements['email'].value.trim(), phone: form.elements['phone'].value.trim() });
      window.location.href = 'payment/';
    });
  }
})();
