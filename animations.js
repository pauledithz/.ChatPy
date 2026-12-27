/* ============================================================================
   Animations de la page d'accueil.
   ----------------------------------------------------------------------------
   Principe directeur : rien dans le HTML n'est masqué au départ. C'est ce
   script qui pose la classe .reveal (opacité 0) juste avant d'observer
   l'élément. Si le JavaScript ne s'exécute pas — erreur, navigateur ancien,
   page ouverte hors serveur — la page reste entièrement lisible au lieu de
   rester blanche, ce qui est le défaut classique des animations au scroll.

   Deux réglages coupent tout : prefers-reduced-motion du système, et le choix
   « animations réduites » de /compte. Les deux sont consultés ici *et* dans le
   CSS : le script n'ajoute pas les classes de révélation quand le mouvement
   est réduit, ce qui évite de masquer le contenu avant de l'afficher.
   ========================================================================== */

(function () {
  'use strict';

  function mouvementReduit() {
    if (window.ChatPyPrefs && window.ChatPyPrefs.lire().animations === 'reduites') return true;
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  var reduit = mouvementReduit();
  var supporteObserver = 'IntersectionObserver' in window;

  // ── 1. Révélation au défilement ───────────────────────────────────────────
  // Chaque groupe décrit un conteneur et les éléments à révéler dedans, en
  // cascade. Le décalage est calculé par conteneur : sur la page il y a deux
  // sections .features, et leurs cartes ne doivent pas hériter d'un rang
  // continu de la première à la dernière (la dernière carte attendrait une
  // demi-seconde de trop).
  var GROUPES = [
    { conteneur: '.stats', cibles: '.stat', pas: 0.09 },
    { conteneur: '.fonctionnement', cibles: '.fonctionnement-entete > *, .flux-etape, .flux-liaison, .fonctionnement-lien', pas: 0.08 },
    { conteneur: '.features', cibles: '.section-label, .section-title', pas: 0.08 },
    { conteneur: '.features', cibles: '.feat-card', pas: 0.07 },
    { conteneur: '.cta-section', cibles: 'h2, p, .btn-primary', pas: 0.09 }
  ];

  var observateur = null;
  if (supporteObserver) {
    observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (!entree.isIntersecting) return;
        entree.target.classList.add('vu');
        // Une fois révélé, un élément n'a plus rien à dire : on arrête de
        // l'observer plutôt que de repayer le coût à chaque défilement.
        observateur.unobserve(entree.target);
      });
    }, {
      threshold: 0.15,
      // Déclenche un peu avant que l'élément touche le bas de l'écran, pour que
      // l'animation soit déjà finie quand le regard arrive dessus.
      rootMargin: '0px 0px -60px 0px'
    });
  }

  function preparerRevelations() {
    if (reduit || !observateur) return;
    GROUPES.forEach(function (groupe) {
      document.querySelectorAll(groupe.conteneur).forEach(function (conteneur) {
        var cibles = conteneur.querySelectorAll(groupe.cibles);
        cibles.forEach(function (cible, rang) {
          cible.classList.add('reveal');
          cible.style.setProperty('--reveal-delai', (rang * groupe.pas).toFixed(2) + 's');
          observateur.observe(cible);
        });
      });
    });
  }

  // ── 2. Halo qui suit le curseur sur les cartes ────────────────────────────
  // Écouteur unique par grille plutôt qu'un par carte : le survol d'une grille
  // de huit cartes ne doit pas coûter huit abonnements.

  function suivreCurseur() {
    document.querySelectorAll('.features-grid').forEach(function (grille) {
      grille.addEventListener('pointermove', function (event) {
        var carte = event.target.closest('.feat-card');
        if (!carte) return;
        var boite = carte.getBoundingClientRect();
        carte.style.setProperty('--souris-x', ((event.clientX - boite.left) / boite.width * 100).toFixed(1) + '%');
        carte.style.setProperty('--souris-y', ((event.clientY - boite.top) / boite.height * 100).toFixed(1) + '%');
      });
    });
  }

  // ── 3. Barre de navigation qui se resserre ────────────────────────────────

  function navAuDefilement() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var enAttente = false;

    function evaluer() {
      enAttente = false;
      nav.classList.toggle('nav--compacte', window.scrollY > 40);
    }

    window.addEventListener('scroll', function () {
      // Le scroll se déclenche bien plus souvent que l'écran ne se rafraîchit :
      // on ne calcule qu'une fois par image.
      if (enAttente) return;
      enAttente = true;
      requestAnimationFrame(evaluer);
    }, { passive: true });

    evaluer();
  }

  // Menu plein écran : clavier, Escape et fermeture après navigation sont
  // traités ici pour que le décor animé reste un vrai menu accessible.
  function menuNavigation() {
    var nav = document.querySelector('.nav');
    var bouton = document.getElementById('navMenuToggle');
    var liens = document.getElementById('navLinks');
    var libelle = document.getElementById('navMenuLabel');
    if (!nav || !bouton || !liens || !libelle) return;

    function texte(cle) {
      return window.ChatPyI18n ? window.ChatPyI18n.t(cle) : (cle === 'nav.menu_fermer' ? 'Fermer' : 'Menu');
    }
    function fermer(rendreFocus) {
      nav.classList.remove('nav-menu-ouvert');
      bouton.setAttribute('aria-expanded', 'false');
      bouton.setAttribute('aria-label', texte('nav.menu_ouvrir'));
      libelle.textContent = texte('nav.menu');
      document.body.classList.remove('navigation-verrouillee');
      if (rendreFocus) bouton.focus();
    }
    function basculer() {
      var ouvert = !nav.classList.contains('nav-menu-ouvert');
      nav.classList.toggle('nav-menu-ouvert', ouvert);
      bouton.setAttribute('aria-expanded', String(ouvert));
      bouton.setAttribute('aria-label', texte(ouvert ? 'nav.menu_fermer' : 'nav.menu_ouvrir'));
      libelle.textContent = texte(ouvert ? 'nav.menu_fermer' : 'nav.menu');
      document.body.classList.toggle('navigation-verrouillee', ouvert);
      if (ouvert) liens.querySelector('a')?.focus();
    }

    nav.classList.add('menu-initialise');
    bouton.addEventListener('click', basculer);
    liens.addEventListener('click', function (event) {
      if (event.target === liens) fermer(false);
      if (event.target.closest('a')) fermer(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('nav-menu-ouvert')) fermer(true);
      if (event.key === 'Tab' && nav.classList.contains('nav-menu-ouvert')) {
        var ancres = liens.querySelectorAll('a');
        if (event.shiftKey && document.activeElement === ancres[0]) {
          event.preventDefault();
          ancres[ancres.length - 1].focus();
        } else if (!event.shiftKey && document.activeElement === bouton) {
          event.preventDefault();
          ancres[0].focus();
        }
      }
    });
    document.addEventListener('chatpy:langue', function () {
      var ouvert = nav.classList.contains('nav-menu-ouvert');
      bouton.setAttribute('aria-label', texte(ouvert ? 'nav.menu_fermer' : 'nav.menu_ouvrir'));
      libelle.textContent = texte(ouvert ? 'nav.menu_fermer' : 'nav.menu');
    });
  }

  // L'entrée en cascade du hero est volontairement absente d'ici : elle est
  // écrite en CSS (.hero > *), parce que ce script tourne au DOMContentLoaded,
  // soit potentiellement après la première peinture — le hero clignoterait.

  // ── Mise en route ─────────────────────────────────────────────────────────

  function demarrer() {
    preparerRevelations();
    suivreCurseur();
    navAuDefilement();
    menuNavigation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})();
