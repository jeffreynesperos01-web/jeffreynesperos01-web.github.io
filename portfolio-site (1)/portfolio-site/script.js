document.addEventListener('DOMContentLoaded', function(){

  /* ---------- theme toggle (dark mode) ---------- */
  (function(){
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch(e){}
    if(stored === 'dark') document.documentElement.setAttribute('data-theme','dark');

    var navRight = document.querySelector('.navwrap');
    if(navRight){
      var btn = document.createElement('button');
      btn.className = 'theme-toggle';
      var initialDark = document.documentElement.getAttribute('data-theme') === 'dark';
      btn.setAttribute('aria-label','Toggle dark mode');
      btn.setAttribute('aria-pressed', initialDark ? 'true' : 'false');
      btn.innerHTML =
        '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>' +
        '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>';
      var hamburger = navRight.querySelector('.hamburger');
      if(hamburger) navRight.insertBefore(btn, hamburger);
      else navRight.appendChild(btn);

      btn.addEventListener('click', function(){
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if(isDark){
          document.documentElement.removeAttribute('data-theme');
          btn.setAttribute('aria-pressed','false');
          try { localStorage.setItem('theme','light'); } catch(e){}
        } else {
          document.documentElement.setAttribute('data-theme','dark');
          btn.setAttribute('aria-pressed','true');
          try { localStorage.setItem('theme','dark'); } catch(e){}
        }
      });
    }
  })();

  /* ---------- kinetic hero headline (word-by-word reveal) ---------- */
  var heroTitle = document.querySelector('h1.hero-title');
  if(heroTitle && !heroTitle.querySelector('.kw')){
    var words = heroTitle.textContent.trim().split(/\s+/);
    var accentFromIndex = Math.max(0, words.length - 3); // highlight the value-prop tail
    heroTitle.innerHTML = words.map(function(w, i){
      var cls = i >= accentFromIndex ? 'kw accent-word' : 'kw';
      return '<span class="' + cls + '" style="animation-delay:' + (i * 55) + 'ms">' + w + '&nbsp;</span>';
    }).join('');
  }

  /* ---------- mobile menu ---------- */
  var hb = document.querySelector('.hamburger');
  var mm = document.querySelector('.mobile-menu');
  if(hb && mm){
    hb.setAttribute('aria-expanded','false');
    hb.addEventListener('click', function(){
      var isOpen = mm.classList.toggle('open');
      hb.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ---------- scroll progress bar ---------- */
  var progress = document.createElement('div');
  progress.id = 'scrollProgress';
  document.body.appendChild(progress);
  function updateProgress(){
    var h = document.documentElement;
    var scrolled = h.scrollTop;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (scrolled / max) * 100 : 0;
    progress.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- nav shadow on scroll ---------- */
  var nav = document.querySelector('nav.site-nav');
  function updateNavShadow(){
    if(!nav) return;
    if(window.scrollY > 8) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', updateNavShadow, { passive: true });
  updateNavShadow();

  /* ---------- auto scroll-reveal ---------- */
  var revealSelectors = [
    '.section-head', '.svc-card', '.cs-card', '.reason', '.layer-row',
    '.proc-step', '.tool-group', '.svc-detail', '.faq-item', '.form-box',
    '.contact-alt-item', '.cs-section', '.snap-cell', '.problem-item',
    '.about-photo', '.proof-box', '.cta-box', '.arch-layer', '.flow-step'
  ];
  var revealEls = document.querySelectorAll(revealSelectors.join(','));
  revealEls.forEach(function(el, i){
    el.classList.add('reveal');
    el.style.transitionDelay = Math.min((i % 8) * 60, 420) + 'ms';
  });

  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('revealed'); });
  }

  /* Safety net: guarantee every reveal element becomes visible within
     a bounded time no matter what. Protects against full-page screenshot
     tools that resize the viewport instantly without firing real scroll
     events, slow devices, or any other edge case where the observer
     might not catch an element in time. Content should never be able
     to stay permanently blank on a real business site. */
  setTimeout(function(){
    revealEls.forEach(function(el){ el.classList.add('revealed'); });
  }, 2500);

  /* ---------- FAQ accordion (smooth height) ---------- */
  document.querySelectorAll('.faq-q').forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = btn.closest('.faq-item');
      var answer = item.querySelector('.faq-a');
      var wasOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach(function(i){
        i.classList.remove('open');
        var a = i.querySelector('.faq-a');
        if(a) a.style.maxHeight = '0px';
      });

      if(!wasOpen){
        item.classList.add('open');
        if(answer) answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ---------- contact form validation ---------- */
  var form = document.getElementById('contact-form');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var valid = true;
      form.querySelectorAll('[required]').forEach(function(field){
        var isCheckbox = field.type === 'checkbox';
        var container = isCheckbox ? field.closest('.checkbox-row') : field.closest('.form-row');
        var err = isCheckbox
          ? (container && container.parentElement ? container.parentElement.querySelector('.checkbox-error') : null)
          : (container ? container.querySelector('.form-error') : null);

        var fieldValid = isCheckbox ? field.checked : field.checkValidity();

        if(!fieldValid){
          valid = false;
          if(err) err.style.display = 'block';
          if(isCheckbox){
            if(container) container.classList.add('invalid');
          } else {
            field.style.borderColor = 'var(--error)';
          }
        } else {
          if(err) err.style.display = 'none';
          if(isCheckbox){
            if(container) container.classList.remove('invalid');
          } else {
            field.style.borderColor = '';
          }
        }
      });
      if(valid){
        form.style.display = 'none';
        var success = document.getElementById('form-success');
        if(success) success.style.display = 'block';
      } else {
        var firstInvalid = form.querySelector('.form-error[style*="block"]');
        if(firstInvalid && typeof firstInvalid.scrollIntoView === 'function'){
          firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('.js-year').forEach(function(el){
    el.textContent = new Date().getFullYear();
  });

  /* ---------- special effects (desktop, motion-safe only) ---------- */
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if(hasFinePointer && !reducedMotion){
    /* cursor-following spotlight on cards */
    var spotlightEls = document.querySelectorAll('.svc-card,.cs-card,.tool-group,.svc-detail,.contact-alt-item');
    spotlightEls.forEach(function(card){
      card.addEventListener('mousemove', function(e){
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });

    /* magnetic pull on primary CTAs only, the site's single most
       important action gets the single most tactile response */
    var magneticEls = document.querySelectorAll('.btn-primary,.btn-light');
    magneticEls.forEach(function(btn){
      btn.addEventListener('mousemove', function(e){
        var rect = btn.getBoundingClientRect();
        var relX = e.clientX - rect.left - rect.width / 2;
        var relY = e.clientY - rect.top - rect.height / 2;
        var maxPull = 7;
        var px = Math.max(-maxPull, Math.min(maxPull, relX * 0.22));
        var py = Math.max(-maxPull, Math.min(maxPull, relY * 0.32));
        btn.style.transform = 'translate(' + px + 'px,' + py + 'px)';
      });
      btn.addEventListener('mouseleave', function(){
        btn.style.transform = '';
      });
    });
  }

  /* ambient circuit texture: tied specifically to the technical
     sections (system layers + tools), not applied decoratively */
  document.querySelectorAll('.layers, .tool-groups').forEach(function(el){
    var sec = el.closest('section');
    if(sec) sec.classList.add('section-circuit-bg');
  });

  /* ---------- floating reading guide (case study pages only) ---------- */
  var csSections = document.querySelectorAll('.cs-section');
  if(csSections.length > 0 && document.querySelector('.cs-snapshot')){
    var guide = document.createElement('div');
    guide.className = 'reading-guide';
    var dots = [];

    csSections.forEach(function(sec, i){
      var heading = sec.querySelector('h2');
      if(!heading) return;
      if(!sec.id) sec.id = 'cs-sec-' + i;

      var dot = document.createElement('button');
      dot.className = 'rg-dot';
      dot.setAttribute('aria-label', 'Jump to: ' + heading.textContent);
      dot.innerHTML = '<span class="rg-label">' + heading.textContent + '</span>';
      dot.addEventListener('click', function(){
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      guide.appendChild(dot);
      dots.push({ el: dot, section: sec });
    });

    document.body.appendChild(guide);

    if('IntersectionObserver' in window){
      var spyIO = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          var match = dots.find(function(d){ return d.section === entry.target; });
          if(match && entry.isIntersecting){
            dots.forEach(function(d){ d.el.classList.remove('active'); });
            match.el.classList.add('active');
          }
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      csSections.forEach(function(sec){ spyIO.observe(sec); });
    }
  }

});
