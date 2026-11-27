// Thème DaisyUI (nord / business) – initialisation immédiate + synchronisation <meta name="color-scheme">
(function () {
  var theme = 'nord';
  try {
    var saved = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = (saved === 'business' || saved === 'nord')
      ? saved
      : (prefersDark ? 'business' : 'nord');
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = (theme === 'business') ? 'dark' : 'light';
  }
})();

// Le contenu et les liens restent accessibles sans JavaScript.
document.documentElement.classList.add('js');

const button = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');

if (button && nav) {
  button.hidden = false;
  nav.dataset.open = 'false';

  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    nav.dataset.open = String(open);
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      button.setAttribute('aria-expanded', 'false');
      nav.dataset.open = 'false';
    });
  });
}

// Apparition progressive au défilement
const revealItems = document.querySelectorAll('.reveal');
if (revealItems.length > 0 && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Suivi de navigation : scroll-target-group / :target-current natif + fallback IntersectionObserver
const navLinks = Array.from(document.querySelectorAll('#navigation a[href^="#"]'));
if (navLinks.length > 0) {
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('scroll-target-group: auto')) {
    const syncAriaCurrent = () => {
      const currentLink = document.querySelector('#navigation a:target-current');
      navLinks.forEach(link => {
        link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
      });
    };
    syncAriaCurrent();
    document.addEventListener('scrollend', syncAriaCurrent);
  } else if ('IntersectionObserver' in window) {
    const targets = navLinks
      .map(link => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const navObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach(link => {
              link.setAttribute('aria-current', link.getAttribute('href') === id ? 'true' : 'false');
            });
          }
        });
      },
      { threshold: 0.3 }
    );
    targets.forEach(target => navObserver.observe(target));
  }
}

// Synchronisation de la case DaisyUI (.theme-controller) avec data-theme, <meta name="color-scheme"> et localStorage
const themeController = document.querySelector('.theme-controller');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (colorSchemeMeta) {
    colorSchemeMeta.content = theme === 'business' ? 'dark' : 'light';
  }
  if (themeController) {
    themeController.checked = theme === 'business';
  }
}

if (themeController) {
  themeController.checked = document.documentElement.getAttribute('data-theme') === 'business';

  themeController.addEventListener('change', () => {
    const next = themeController.checked ? 'business' : 'nord';
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch (e) {}
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'theme' && (event.newValue === 'business' || event.newValue === 'nord')) {
      applyTheme(event.newValue);
    }
  });
}

// Bouton « Copier l'e-mail » avec confirmation visuelle et annonce aria-live
const copyStatus = document.getElementById('copy-status');
document.querySelectorAll('.copy-email-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const email = btn.dataset.email || 'assie.lucas06@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      const original = btn.textContent;
      btn.textContent = 'Copié ✓';
      btn.classList.add('is-copied');
      if (copyStatus) {
        copyStatus.textContent = 'Adresse courriel copiée dans le presse-papiers.';
      }
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
        if (copyStatus) copyStatus.textContent = '';
      }, 2200);
    } catch {
      window.location.href = 'mailto:' + email;
    }
  });
});