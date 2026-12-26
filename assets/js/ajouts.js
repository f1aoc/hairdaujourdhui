// Version de test : demande a Google de ne pas l'afficher.
// Sans effet sur coiffure-hairdaujourdhui.fr, rien a retirer le jour J.
if (/(^|\.)vorelik\.com$/.test(location.hostname)) {
  const m = document.createElement('meta');
  m.name = 'robots';
  m.content = 'noindex';
  document.head.appendChild(m);
}

// Recalcule les animations quand une question s'ouvre ou se ferme.
document.querySelectorAll('.faq details').forEach((d) => d.addEventListener('toggle', () => {
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}));
