document.addEventListener('DOMContentLoaded', function () {

  /* ============================================
     Header: shadow on scroll
     ============================================ */
  var header = document.getElementById('header');
  var backToTop = document.getElementById('backToTop');

  function onScroll() {
    var scrolled = window.scrollY > 12;
    header.classList.toggle('is-scrolled', scrolled);
    backToTop.classList.toggle('is-visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================
     Mobile hamburger menu
     ============================================ */
  var hamburger = document.getElementById('hamburger');
  var mobileNav = document.getElementById('mobileNav');

  function closeMobileNav() {
    hamburger.classList.remove('is-open');
    mobileNav.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleMobileNav() {
    var isOpen = mobileNav.classList.toggle('is-open');
    hamburger.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', toggleMobileNav);

  document.querySelectorAll('.mobile-nav__link, .mobile-nav__cta').forEach(function (link) {
    link.addEventListener('click', closeMobileNav);
  });

  /* ============================================
     Smooth scroll for in-page anchors
     ============================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId.length > 1) {
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          var offset = 74;
          var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ============================================
     Scroll reveal animations
     ============================================ */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ============================================
     Hero mission checklist animation
     ============================================ */
  var missionItems = document.querySelectorAll('#missionList .mission-item');
  var missionProgress = document.getElementById('missionProgress');
  var missionHero = document.querySelector('.hero__visual');
  var missionStarted = false;

  function runMissionAnimation() {
    if (missionStarted) return;
    missionStarted = true;
    missionItems.forEach(function (item, index) {
      setTimeout(function () {
        item.classList.add('is-done');
        missionProgress.textContent = (index + 1) + '/' + missionItems.length;
      }, 500 + index * 650);
    });
  }

  if ('IntersectionObserver' in window && missionHero) {
    var missionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runMissionAnimation();
          missionObserver.disconnect();
        }
      });
    }, { threshold: 0.4 });
    missionObserver.observe(missionHero);
  } else {
    runMissionAnimation();
  }

  /* ============================================
     Application form validation
     ============================================ */
  var form = document.getElementById('applyForm');
  var confirmation = document.getElementById('formConfirmation');
  var submitButton = form ? form.querySelector('button[type="submit"]') : null;
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var serviceId = 'service_wwum99j';
  var templateId = 'template_7givp5k';
  var publicKey = 'YzA31P6jiGVXuzjjP';
  var recipientEmail = 'info@netpro-pulizie.it';

  function setFieldError(field, hasError) {
    field.classList.toggle('has-error', hasError);
  }

  function validateField(input) {
    var field = input.closest('.form__field');
    if (!field) return true;

    var value = input.value.trim();
    var valid = true;

    if (input.hasAttribute('required') && value === '') {
      valid = false;
    } else if (input.type === 'email' && value !== '' && !emailPattern.test(value)) {
      valid = false;
    }

    setFieldError(field, !valid);
    return valid;
  }

  if (form) {
    var requiredFields = form.querySelectorAll('input[required], select[required]');

    requiredFields.forEach(function (input) {
      input.addEventListener('blur', function () { validateField(input); });
      input.addEventListener('input', function () {
        if (input.closest('.form__field').classList.contains('has-error')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      confirmation.classList.remove('is-visible');

      var isFormValid = true;
      requiredFields.forEach(function (input) {
        if (!validateField(input)) {
          isFormValid = false;
        }
      });

      if (!isFormValid) {
        var firstError = form.querySelector('.has-error input, .has-error select');
        if (firstError) firstError.focus();
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Invio in corso...';
      }

      confirmation.textContent = 'Invio in corso...';
      confirmation.classList.add('is-visible');

      var templateParams = Object.fromEntries(new FormData(form).entries());
      templateParams.from_name = templateParams.nome + ' ' + templateParams.cognome;
      templateParams.reply_to = templateParams.email;
      templateParams.to_email = recipientEmail;

      if (window.emailjs) {
        emailjs.init(publicKey);
        emailjs.send(serviceId, templateId, templateParams)
          .then(function () {
            confirmation.textContent = 'Candidatura inviata con successo! Ti ricontatteremo al più presto.';
            form.reset();
          })
          .catch(function (error) {
            console.error('EmailJS error:', error);
            confirmation.textContent = 'Si è verificato un errore durante l’invio. Contattaci direttamente via email.';
          })
          .finally(function () {
            if (submitButton) {
              submitButton.disabled = false;
              submitButton.textContent = 'Invia candidatura';
            }
            setTimeout(function () {
              confirmation.classList.remove('is-visible');
            }, 6000);
          });
      } else {
        confirmation.textContent = 'Impossibile inviare il modulo in questo momento. Verifica la configurazione EmailJS.';
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = 'Invia candidatura';
        }
        setTimeout(function () {
          confirmation.classList.remove('is-visible');
        }, 6000);
      }
    });
  }

});
