/* Urbn Jungle Fitness concept: payment + thank-you pages.
   Demo only. Card fields are formatted on screen but never read, stored or sent.
   Contact details move between pages in sessionStorage (this tab only), never in the URL. */
(function(){
  "use strict";
  var KEY = 'uj-lead';

  function load(){ try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch(e){ return {}; } }
  function save(d){ try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch(e){} }

  /* ---- mobile sticky bar shows once the order form is off screen ---- */
  var sticky = document.getElementById('stickybar');
  var order = document.getElementById('order');
  if (sticky && order) {
    var tick = false;
    var onScroll = function(){
      var r = order.getBoundingClientRect();
      sticky.classList.toggle('is-up', r.bottom < 0 || r.top > window.innerHeight);
      tick = false;
    };
    window.addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive:true});
    onScroll();
  }

  /* ---- payment page ---- */
  var form = document.getElementById('orderForm');
  if (form) {
    var lead = load();
    var name = document.getElementById('o-name');
    var email = document.getElementById('o-email');
    var phone = document.getElementById('o-phone');
    if (lead.name) name.value = lead.name;
    if (lead.email) email.value = lead.email;
    if (lead.phone) phone.value = lead.phone;

    /* payment tabs */
    var pay = document.getElementById('pay');
    pay.querySelectorAll('.tab').forEach(function(t){
      t.addEventListener('click', function(){
        pay.querySelectorAll('.tab').forEach(function(o){ o.setAttribute('aria-selected', o === t ? 'true' : 'false'); });
        pay.classList.toggle('is-gpay', t.dataset.tab === 'gpay');
      });
    });

    /* on-screen formatting only */
    var num = document.getElementById('c-num');
    var exp = document.getElementById('c-exp');
    var cvc = document.getElementById('c-cvc');
    num.addEventListener('input', function(){
      num.value = num.value.replace(/\D/g,'').slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 ');
    });
    exp.addEventListener('input', function(){
      var d = exp.value.replace(/\D/g,'').slice(0,4);
      exp.value = d.length > 2 ? d.slice(0,2) + ' / ' + d.slice(2) : d;
    });
    cvc.addEventListener('input', function(){ cvc.value = cvc.value.replace(/\D/g,'').slice(0,4); });

    document.getElementById('testCard').addEventListener('click', function(){
      num.value = '4242 4242 4242 4242';
      exp.value = '12 / 34';
      cvc.value = '123';
    });

    form.querySelectorAll('input').forEach(function(el){
      el.addEventListener('input', function(){ (el.closest('.phone') || el).classList.remove('err'); });
    });

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var bad = null;
      [name, email].forEach(function(el){
        var ok = el.value.trim() !== '';
        if (el === email && ok) ok = /\S+@\S+\.\S+/.test(el.value);
        el.classList.toggle('err', !ok);
        if (!ok && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }

      save({ name: name.value.trim(), email: email.value.trim(), phone: phone.value.trim() });
      num.value = ''; exp.value = ''; cvc.value = '';

      var btn = form.querySelector('.place');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Processing...';
      setTimeout(function(){ window.location.href = '../thank-you/'; }, 900);
    });
  }

  /* ---- thank-you page ---- */
  var hi = document.getElementById('tyHi');
  if (hi) {
    var d = load();
    if (d.name) {
      hi.textContent = 'Hi ' + d.name.split(/\s+/)[0] + ', you\'re all set.';
      hi.hidden = false;
    }
    if (d.email) {
      document.getElementById('tyEmail').textContent = d.email;
      document.getElementById('tyEmailRow').hidden = false;
    }
  }
})();
