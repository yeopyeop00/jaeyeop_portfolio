/* ==========================================================================
   student-portfolio / script.js
   PLAN.md 9.4 기준 모듈
   1) 모바일 메뉴  2) 스크롤 스파이  3) 섹션 등장  4) 프로젝트 모달
   5) 이메일 복사  6) 맨 위로  7) 헤더 상태  8) 푸터 연도
   외부 라이브러리 없음 / JS가 없어도 모든 콘텐츠는 읽을 수 있다.
   ========================================================================== */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var nav = document.getElementById('site-nav');
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('.site-nav__link')) : [];
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var backToTop = document.querySelector('.back-to-top');
  var toast = document.getElementById('toast');
  var modal = document.getElementById('project-modal');
  var modalClose = modal ? modal.querySelector('.modal__close') : null;
  var yearEl = document.getElementById('year');
  var toastTimer = null;
  var lastFocused = null;

  /* 1. 모바일 메뉴 -------------------------------------------------------- */
  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', '메뉴 닫기');
    document.body.classList.add('is-locked');
  }

  function closeNav() {
    if (!nav || !navToggle) return;
    var wasOpen = nav.classList.contains('is-open');
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '메뉴 열기');
    if (wasOpen) document.body.classList.remove('is-locked');
  }

  function initMobileNav() {
    if (!nav || !navToggle) return;

    navToggle.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) {
        closeNav();
      } else {
        openNav();
      }
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) closeNav();
    });
  }

  /* 2. 스크롤 스파이 ------------------------------------------------------ */
  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function initScrollSpy() {
    if (!('IntersectionObserver' in window) || !sections.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* 3. 섹션 등장 애니메이션 ------------------------------------------------ */
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var observer = new IntersectionObserver(function (entries, self) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        self.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

    sections.forEach(function (section) {
      if (section.id === 'home') return;
      section.classList.add('reveal');
      observer.observe(section);
    });
  }

  /* 4. 프로젝트 상세 모달 -------------------------------------------------- */
  function openModal(trigger) {
    if (!modal) return;

    ['title', 'meta', 'problem', 'role', 'solution', 'result'].forEach(function (key) {
      var target = modal.querySelector('[data-modal="' + key + '"]');
      if (target) target.textContent = trigger.getAttribute('data-' + key) || '';
    });

    /* 값이 없는 항목은 숨기고, 상세 내용이 하나도 없으면 안내 문구를 보여 준다 */
    var hasDetail = false;

    ['problem', 'role', 'solution', 'result'].forEach(function (key) {
      var field = modal.querySelector('[data-modal="' + key + '"]');
      if (!field) return;

      var filled = field.textContent.trim() !== '';
      var row = field.closest ? field.closest('.modal__row') : null;
      if (row) row.hidden = !filled;
      if (filled) hasDetail = true;
    });

    var metaField = modal.querySelector('[data-modal="meta"]');
    if (metaField) metaField.hidden = metaField.textContent.trim() === '';

    var emptyNote = modal.querySelector('[data-modal="empty"]');
    if (emptyNote) emptyNote.hidden = hasDetail;

    var tagsBox = modal.querySelector('[data-modal="tags"]');
    var tags = (trigger.getAttribute('data-tags') || '').split(',');

    if (tagsBox) {
      tagsBox.textContent = '';
      tags.forEach(function (tag) {
        var label = tag.trim();
        if (!label) return;
        var chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = label;
        tagsBox.appendChild(chip);
      });

      tagsBox.hidden = tagsBox.children.length === 0;
    }

    lastFocused = trigger;
    document.body.classList.add('is-locked');

    if (typeof modal.showModal === 'function') {
      try {
        modal.showModal();
      } catch (error) {
        modal.setAttribute('open', '');
      }
    } else {
      modal.setAttribute('open', '');
    }

    if (typeof modal.scrollTo === 'function') modal.scrollTo(0, 0);
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal || !modal.hasAttribute('open')) return;

    if (typeof modal.close === 'function') {
      modal.close();
    } else {
      modal.removeAttribute('open');
    }

    document.body.classList.remove('is-locked');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    lastFocused = null;
  }

  function initModal() {
    if (!modal) return;

    if (modalClose) modalClose.addEventListener('click', closeModal);

    /* 배경(백드롭) 클릭 시 닫기 */
    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeModal();
    });

    /* ESC 등으로 닫힐 때 상태 정리 */
    modal.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
    });

    modal.addEventListener('cancel', function () {
      document.body.classList.remove('is-locked');
    });
  }

  /* 5. 이메일 복사 -------------------------------------------------------- */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');

    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3000);
  }

  function copyEmail(button) {
    var email = button.getAttribute('data-email') || '';
    if (!email) return;

    function onSuccess() {
      showToast('이메일 주소를 복사했습니다.');
    }

    function legacyCopy() {
      var field = document.createElement('textarea');
      field.value = email;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '-1000px';
      document.body.appendChild(field);
      field.select();

      var copied = false;

      try {
        copied = document.execCommand('copy');
      } catch (error) {
        copied = false;
      }

      if (copied) {
        onSuccess();
      } else {
        showToast('복사에 실패했습니다. 주소를 직접 선택해 주세요.');
      }

      document.body.removeChild(field);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(onSuccess, legacyCopy);
    } else {
      legacyCopy();
    }
  }

  function initClickActions() {
    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== 'function') return;

      var copyButton = target.closest('.js-copy-email');
      if (copyButton) {
        copyEmail(copyButton);
        return;
      }

      var projectButton = target.closest('.js-project-open');
      if (projectButton) openModal(projectButton);
    });
  }

  /* 6. 맨 위로 / 7. 헤더 상태 --------------------------------------------- */
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;

    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 600);
  }

  function initScrollEffects() {
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        onScroll();
        ticking = false;
      });
    }, { passive: true });

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        var reduceMotion = window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (typeof window.scrollTo === 'function') {
          window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        } else {
          window.scrollTo(0, 0);
        }
      });
    }

    onScroll();
  }

  /* 8. 푸터 연도 ---------------------------------------------------------- */
  function initFooterYear() {
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* 초기화 ---------------------------------------------------------------- */
  initMobileNav();
  initScrollSpy();
  initReveal();
  initModal();
  initClickActions();
  initScrollEffects();
  initFooterYear();

  /* 새로고침 후 해시로 들어온 경우 현재 메뉴 표시 */
  if (window.location.hash) {
    setActiveLink(window.location.hash.replace('#', ''));
  }
})();


