/**
 * ============================================================================
 * LQ BRANDING - CORE JAVASCRIPT CONTROLLER
 * Vanilla ES6+ • Zero Dependencies • Optimized for Mobile & Core Web Vitals
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const WHATSAPP_PHONE = '5491144941997';
  const THEME_STORAGE_KEY = 'lq-theme';
  const THEME_COLORS = {
    light: '#FFFFFF',
    dark: '#0B1120'
  };

  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeToggleLabel = document.getElementById('theme-toggle-label');
  const metaThemeColor = document.getElementById('meta-theme-color');
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navOverlay = document.getElementById('nav-overlay');
  const navLinks = document.querySelectorAll('.nav-link');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const currentYearSpan = document.getElementById('current-year');

  /* 0. Controlador de Tema (Modo Claro / Modo Oscuro Persistente) */
  let themeTransitionTimer = null;

  const getSavedTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch (e) {
      return null;
    }
  };

  const saveTheme = (theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      // Ignorar si el navegador restringe localStorage
    }
  };

  const applyTheme = (theme, { animate = false } = {}) => {
    const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
    const isDark = resolvedTheme === 'dark';

    if (animate) {
      root.classList.add('theme-transitioning');
      if (themeTransitionTimer) {
        window.clearTimeout(themeTransitionTimer);
      }
      themeTransitionTimer = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
        themeTransitionTimer = null;
      }, 260);
    }

    root.setAttribute('data-theme', resolvedTheme);

    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', THEME_COLORS[resolvedTheme]);
    }

    if (themeToggle) {
      const actionLabel = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', actionLabel);
      themeToggle.setAttribute('title', actionLabel);
    }

    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? 'Claro' : 'Oscuro';
    }
  };

  const initialTheme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      saveTheme(nextTheme);
      applyTheme(nextTheme, { animate: true });
    });
  }

  if (window.matchMedia) {
    const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e) => {
      if (getSavedTheme() === null) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    };
    if (colorSchemeMedia.addEventListener) {
      colorSchemeMedia.addEventListener('change', handleSystemThemeChange);
    }
  }

  /* 1. Año dinámico en Footer */
  if (currentYearSpan) {
    currentYearSpan.textContent = String(new Date().getFullYear());
  }

  /* 2. Header Scroll Effect con requestAnimationFrame (0 Jank en Móvil) */
  if (header) {
    let isTicking = false;
    const updateHeader = () => {
      header.classList.toggle('scrolled', window.scrollY > 16);
      isTicking = false;
    };

    window.addEventListener('scroll', () => {
      if (!isTicking) {
        window.requestAnimationFrame(updateHeader);
        isTicking = true;
      }
    }, { passive: true });

    updateHeader();
  }

  /* 3. Menú Móvil Accesible (Overlay, Teclado Escape y Rotación de Pantalla) */
  const setMobileMenuState = (open) => {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    menuToggle.classList.toggle('active', open);
    navMenu.classList.toggle('active', open);
    if (navOverlay) {
      navOverlay.classList.toggle('active', open);
    }
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuState(!isOpen);
    });

    if (navOverlay) {
      navOverlay.addEventListener('click', () => setMobileMenuState(false));
    }

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) {
          setMobileMenuState(false);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        setMobileMenuState(false);
        menuToggle.focus();
      }
    });

    // Liberar scroll del body si el usuario gira el dispositivo a vista desktop
    const desktopMedia = window.matchMedia('(min-width: 992px)');
    const handleViewportChange = (e) => {
      if (e.matches && navMenu.classList.contains('active')) {
        setMobileMenuState(false);
      }
    };
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* 4. Enlace Activo en Navegación según Sección Visible */
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${currentId}`);
          });
        }
      });
    }, {
      rootMargin: '-28% 0px -58% 0px'
    });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* 5. Animaciones de Aparición al Hacer Scroll */
  const revealElements = document.querySelectorAll('.reveal:not(.hero .reveal)');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -30px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* 6. Validación de Formulario y Redirección Confiable a WhatsApp */
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
  const validatePhone = (phone) => phone.replace(/\D/g, '').length >= 8;

  const setFieldError = (fieldId, message) => {
    const field = document.getElementById(fieldId);
    const errorSpan = document.getElementById(`error-${fieldId}`);
    if (!field || !errorSpan) return;

    const parent = field.closest('.form-group');
    if (parent) {
      parent.classList.toggle('has-error', Boolean(message));
    }
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    errorSpan.textContent = message || '';
  };

  ['fullName', 'email', 'phone', 'message'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => setFieldError(id, ''));
    }
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (formStatus) {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }

      const fullName = document.getElementById('fullName').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const message = document.getElementById('message').value.trim();

      let firstInvalidId = null;

      if (fullName.length < 3) {
        setFieldError('fullName', 'Por favor ingresa tu nombre completo (mínimo 3 letras).');
        firstInvalidId = firstInvalidId || 'fullName';
      } else {
        setFieldError('fullName', '');
      }

      if (!validateEmail(email)) {
        setFieldError('email', 'Por favor ingresa un correo electrónico válido.');
        firstInvalidId = firstInvalidId || 'email';
      } else {
        setFieldError('email', '');
      }

      if (!validatePhone(phone)) {
        setFieldError('phone', 'Por favor ingresa un teléfono o WhatsApp válido (mínimo 8 dígitos).');
        firstInvalidId = firstInvalidId || 'phone';
      } else {
        setFieldError('phone', '');
      }

      if (message.length < 5) {
        setFieldError('message', 'Por favor cuéntanos brevemente sobre tu proyecto.');
        firstInvalidId = firstInvalidId || 'message';
      } else {
        setFieldError('message', '');
      }

      if (firstInvalidId) {
        const firstField = document.getElementById(firstInvalidId);
        if (firstField) firstField.focus();
        return;
      }

      const whatsappText = [
        '*Solicitud de Cotización - LQ Branding*',
        '',
        `*Nombre:* ${fullName}`,
        `*Email:* ${email}`,
        `*Teléfono:* ${phone}`,
        '',
        '*Mensaje:*',
        message
      ].join('\n');

      const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(whatsappText)}`;

      if (formStatus) {
        formStatus.className = 'form-status success';
        formStatus.innerHTML = '<strong>¡Consulta lista!</strong> Abriendo WhatsApp para enviar tu mensaje directamente...';
      }

      const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!popup) {
        window.location.href = whatsappUrl;
      }

      contactForm.reset();
    });
  }
});
