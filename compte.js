/* ============================================================================
   Page /compte — profil de connexion et réglages d'affichage.
   ----------------------------------------------------------------------------
   La page est servie à tout le monde, connecté ou non : les réglages
   d'affichage n'ont rien à voir avec un compte, et exiger une connexion pour
   agrandir le texte serait absurde. Seule la carte « Identité » change.
   ========================================================================== */

(function () {
  'use strict';

  function T(cle, params) {
    return window.ChatPyI18n ? window.ChatPyI18n.t(cle, params) : cle;
  }

  // ── Carte « Identité » ────────────────────────────────────────────────────

  // Des noms propres : ils ne se traduisent dans aucune langue.
  var FOURNISSEURS = {
    google: 'Google',
    github: 'GitHub'
  };

  function el(balise, classe, texte) {
    var noeud = document.createElement(balise);
    if (classe) noeud.className = classe;
    if (texte != null) noeud.textContent = texte;
    return noeud;
  }

  function badgeFournisseur(fournisseur) {
    var badge = el('span', 'profil-fournisseur');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.innerHTML = '<path d="M12 2.5 4 6v6c0 4.6 3.4 8.4 8 9.5 4.6-1.1 8-4.9 8-9.5V6z"/><path d="m9 12 2 2 4-4"/>';
    badge.appendChild(svg);
    // Un compte local n'est « via » personne : il a été créé ici même. Un
    // fournisseur inconnu (ajout futur, session d'une ancienne version) retombe
    // sur son code brut plutôt que d'afficher une chaîne vide.
    badge.appendChild(document.createTextNode(
      fournisseur === 'local'
        ? T('compte.local')
        : T('compte.via', {
            fournisseur: FOURNISSEURS[fournisseur] || fournisseur || T('compte.fournisseur_inconnu')
          })
    ));
    return badge;
  }

  function rendreProfil(carte, moi) {
    var profil = el('div', 'profil');

    // ChatPyAvatar vient de nav-compte.js : même repli sur l'initiale que dans
    // la barre de navigation, à une autre taille.
    var zonePhoto = el('div', 'profil-photo-zone');
    zonePhoto.appendChild(window.ChatPyAvatar
      ? window.ChatPyAvatar(moi, 'profil-photo', 'profil-initiale', 72)
      : el('span', 'profil-photo profil-initiale', (moi.nom || '?').charAt(0).toUpperCase()));

    var selectionPhoto = el('input', 'profil-photo-input');
    selectionPhoto.type = 'file';
    selectionPhoto.accept = 'image/jpeg,image/png,image/webp';
    selectionPhoto.setAttribute('aria-label', T('compte.photo_choisir'));
    selectionPhoto.tabIndex = -1;

    var boutonPhoto = el('button', 'profil-photo-action');
    boutonPhoto.type = 'button';
    boutonPhoto.title = T('compte.photo_choisir');
    boutonPhoto.setAttribute('aria-label', T('compte.photo_choisir'));
    boutonPhoto.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="3.5"/><path d="M18 10h.01"/></svg>';
    boutonPhoto.addEventListener('click', function () { selectionPhoto.click(); });

    var messagePhoto = el('span', 'profil-photo-message');
    messagePhoto.setAttribute('role', 'status');
    messagePhoto.setAttribute('aria-live', 'polite');
    zonePhoto.appendChild(boutonPhoto);
    zonePhoto.appendChild(selectionPhoto);
    profil.appendChild(zonePhoto);

    selectionPhoto.addEventListener('change', function () {
      var fichier = selectionPhoto.files && selectionPhoto.files[0];
      if (!fichier) return;
      if (['image/jpeg', 'image/png', 'image/webp'].indexOf(fichier.type) === -1) {
        messagePhoto.textContent = T('compte.photo_format');
        selectionPhoto.value = '';
        return;
      }
      if (fichier.size > 8 * 1024 * 1024) {
        messagePhoto.textContent = T('compte.photo_trop_lourde');
        selectionPhoto.value = '';
        return;
      }

      var lecteur = new FileReader();
      lecteur.onerror = function () { messagePhoto.textContent = T('compte.photo_erreur'); };
      lecteur.onload = function () {
        var image = new Image();
        image.onerror = function () { messagePhoto.textContent = T('compte.photo_erreur'); };
        image.onload = function () {
          var facteur = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * facteur));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * facteur));
          var contexte = canvas.getContext('2d');
          if (!contexte) { messagePhoto.textContent = T('compte.photo_erreur'); return; }
          contexte.drawImage(image, 0, 0, canvas.width, canvas.height);
          var photo = canvas.toDataURL('image/webp', 0.84);
          if (photo.indexOf('data:image/webp;') !== 0) photo = canvas.toDataURL('image/jpeg', 0.86);
          try {
            var cle = window.ChatPyClePhotoLocale
              ? window.ChatPyClePhotoLocale(moi)
              : 'chatpy.avatar.v1.' + encodeURIComponent((moi.fournisseur || 'compte') + ':' + (moi.id || moi.email || moi.nom || 'compte'));
            window.localStorage.setItem(cle, photo);
            moi.photo = photo;
            var nouvellePhoto = window.ChatPyAvatar
              ? window.ChatPyAvatar(moi, 'profil-photo', 'profil-initiale', 72)
              : el('img', 'profil-photo');
            if (!window.ChatPyAvatar) nouvellePhoto.src = photo;
            zonePhoto.querySelector('.profil-photo, .profil-initiale').replaceWith(nouvellePhoto);
            document.dispatchEvent(new CustomEvent('chatpy:avatar', { detail: { photo: photo } }));
            messagePhoto.textContent = T('compte.photo_modifiee');
          } catch (e) {
            messagePhoto.textContent = T('compte.photo_erreur');
          }
        };
        image.src = lecteur.result;
      };
      lecteur.readAsDataURL(fichier);
      selectionPhoto.value = '';
    });
    var infos = el('div', 'profil-infos');
    infos.appendChild(el('div', 'profil-nom', moi.nom || T('commun.compte_chatpy')));
    if (moi.email) infos.appendChild(el('div', 'profil-email', moi.email));
    infos.appendChild(badgeFournisseur(moi.fournisseur));
    infos.appendChild(messagePhoto);
    profil.appendChild(infos);

    carte.appendChild(profil);
  }

  function rendreInvitation(carte, moi) {
    var vide = el('div', 'compte-vide');
    vide.appendChild(el('div', 'compte-vide-icone', '👤'));

    // La connexion par email et mot de passe ne dépend d'aucune configuration :
    // elle est toujours proposée, contrairement à Google et GitHub.
    vide.appendChild(el('p', null, moi.oauth_disponible
      ? T('compte.invitation_oauth')
      : T('compte.invitation_simple')));

    var liens = el('div', 'compte-liens');
    var connexion = el('a', 'btn', T('nav.connexion'));
    connexion.href = '/?inscription=1';
    liens.appendChild(connexion);
    var chat = el('a', 'btn', T('nav.ouvrir_chat'));
    chat.href = '/chat';
    liens.appendChild(chat);
    vide.appendChild(liens);

    carte.appendChild(vide);
  }

  var carteIdentite = document.getElementById('carteIdentite');
  var chargement = document.getElementById('identiteChargement');

  /* Cette carte est bâtie en JavaScript à partir de /api/moi, et son texte
     dépend de données (le nom, le fournisseur) autant que du catalogue : plutôt
     que de semer des data-i18n qu'il faudrait ensuite recoller aux bonnes
     valeurs, on la redessine entièrement quand la langue change. Elle tient en
     quelques nœuds, et c'est le seul endroit de la page dans ce cas. */
  function rendreIdentite(moi) {
    if (!carteIdentite) return;
    // Tout sauf le titre de la carte, qui porte son propre data-i18n.
    var titre = carteIdentite.querySelector('.carte-titre');
    carteIdentite.replaceChildren();
    if (titre) carteIdentite.appendChild(titre);
    if (moi.connecte) rendreProfil(carteIdentite, moi);
    else rendreInvitation(carteIdentite, moi);
  }

  if (carteIdentite && window.ChatPyMoi) {
    window.ChatPyMoi.then(function (moi) {
      if (chargement) chargement.remove();
      rendreIdentite(moi);
      var carteSecurite = document.getElementById('carteSecurite');
      var carteDonnees = document.getElementById('carteDonnees');
      if (carteSecurite) carteSecurite.hidden = !moi.connecte;
      if (carteDonnees) carteDonnees.hidden = !moi.connecte;
      var formulaireMdp = document.getElementById('formMotDePasse');
      var securiteExterne = document.getElementById('securiteExterne');
      if (moi.connecte && moi.fournisseur !== 'local') {
        if (formulaireMdp) formulaireMdp.hidden = true;
        var confirmationMdpSuppression = document.getElementById('confirmationMdpSuppression');
        if (confirmationMdpSuppression) confirmationMdpSuppression.hidden = true;
        if (securiteExterne) {
          securiteExterne.hidden = false;
          securiteExterne.textContent = T('compte.mdp_externe', {
            fournisseur: FOURNISSEURS[moi.fournisseur] || moi.fournisseur
          });
        }
      }
      document.addEventListener('chatpy:langue', function () {
        rendreIdentite(moi);
        if (securiteExterne && moi.connecte && moi.fournisseur !== 'local') {
          securiteExterne.textContent = T('compte.mdp_externe', {
            fournisseur: FOURNISSEURS[moi.fournisseur] || moi.fournisseur
          });
        }
      });
    });
  } else if (chargement) {
    // Sans serveur (page ouverte directement), l'identité est indisponible ;
    // les réglages, eux, restent utilisables.
    chargement.setAttribute('data-i18n', 'compte.identite_indisponible');
    chargement.textContent = T('compte.identite_indisponible');
  }

  // ── Sécurité et données du compte ────────────────────────────────────────
  function langueCourante() {
    return window.ChatPyI18n ? window.ChatPyI18n.langue() : 'fr';
  }

  function lireJson(reponse) {
    return reponse.json().catch(function () { return {}; });
  }

  var formulaireMdp = document.getElementById('formMotDePasse');
  if (formulaireMdp) {
    formulaireMdp.addEventListener('submit', async function (event) {
      event.preventDefault();
      var message = document.getElementById('messageMotDePasse');
      var bouton = formulaireMdp.querySelector('button[type="submit"]');
      var valeurs = new FormData(formulaireMdp);
      bouton.disabled = true;
      message.textContent = '';
      try {
        var reponse = await fetch('/api/compte/mot-de-passe', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actuel: valeurs.get('actuel'), nouveau: valeurs.get('nouveau'),
            confirmation: valeurs.get('confirmation'), langue: langueCourante() })
        });
        var donnees = await lireJson(reponse);
        if (!reponse.ok) throw new Error(donnees.error || T('compte.action_erreur'));
        formulaireMdp.reset();
        message.textContent = T('compte.mdp_succes');
      } catch (erreur) {
        message.textContent = erreur.message || T('compte.action_erreur');
      } finally { bouton.disabled = false; }
    });
  }

  var boutonExporter = document.getElementById('boutonExporter');
  if (boutonExporter) boutonExporter.addEventListener('click', async function () {
    boutonExporter.disabled = true;
    try {
      var reponse = await fetch('/api/compte/export', { cache: 'no-store' });
      var donnees = await lireJson(reponse);
      if (!reponse.ok) throw new Error(donnees.error || T('compte.action_erreur'));
      var fichier = new Blob([JSON.stringify(donnees, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(fichier);
      var lien = document.createElement('a');
      lien.href = url;
      lien.download = 'chatpy-conversations.json';
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (erreur) { window.alert(erreur.message || T('compte.action_erreur')); }
    finally { boutonExporter.disabled = false; }
  });

  var boutonSupprimer = document.getElementById('boutonSupprimer');
  if (boutonSupprimer) boutonSupprimer.addEventListener('click', async function () {
    var saisie = document.getElementById('confirmationSuppression');
    var message = document.getElementById('messageSuppression');
    if (saisie.value.trim() !== 'SUPPRIMER') {
      message.textContent = T('compte.supprimer_mot_incorrect');
      saisie.focus();
      return;
    }
    if (!window.confirm(T('compte.supprimer_dialogue'))) return;
    boutonSupprimer.disabled = true;
    try {
      var reponse = await fetch('/api/compte', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: 'SUPPRIMER',
          mot_de_passe: document.getElementById('motDePasseSuppression').value })
      });
      var donnees = await lireJson(reponse);
      if (!reponse.ok) throw new Error(donnees.error || T('compte.action_erreur'));
      try {
        var identite = window.ChatPyMoi ? await window.ChatPyMoi : null;
        if (identite && window.ChatPyClePhotoLocale) {
          window.localStorage.removeItem(window.ChatPyClePhotoLocale(identite));
        }
      } catch (e) { /* La suppression du compte reste terminée si le stockage local est bloqué. */ }
      window.location.assign(donnees.redirection || '/');
    } catch (erreur) {
      message.textContent = erreur.message || T('compte.action_erreur');
      boutonSupprimer.disabled = false;
    }
  });

  // ── Sélecteurs segmentés ──────────────────────────────────────────────────

  var groupes = Array.prototype.slice.call(document.querySelectorAll('.segments[data-pref]'));

  function segmentActif(groupe) {
    return groupe.querySelector('.segment[aria-checked="true"]');
  }

  function placerCurseur(groupe) {
    var curseur = groupe.querySelector('.segments-curseur');
    var actif = segmentActif(groupe);
    if (!curseur || !actif) return;
    curseur.style.width = actif.offsetWidth + 'px';
    // Le groupe est positionné et porte 3px de rembourrage : offsetLeft les
    // inclut, et le curseur part déjà de left:3px.
    curseur.style.transform = 'translateX(' + (actif.offsetLeft - 3) + 'px)';
  }

  function synchroniser(groupe) {
    if (!window.ChatPyPrefs) return;
    var valeurCourante = window.ChatPyPrefs.lire()[groupe.dataset.pref];
    groupe.querySelectorAll('.segment').forEach(function (segment) {
      var choisi = segment.dataset.valeur === valeurCourante;
      segment.setAttribute('aria-checked', choisi ? 'true' : 'false');
      // Un seul arrêt de tabulation par groupe, comme l'attend un radiogroup :
      // on entre dedans au Tab, on circule aux flèches.
      segment.tabIndex = choisi ? 0 : -1;
    });
    placerCurseur(groupe);
  }

  groupes.forEach(function (groupe) {
    groupe.addEventListener('click', function (event) {
      var segment = event.target.closest('.segment');
      if (!segment || !window.ChatPyPrefs) return;
      window.ChatPyPrefs.definir(groupe.dataset.pref, segment.dataset.valeur);
    });

    // Flèches gauche/droite : navigation attendue dans un groupe de boutons
    // radio, et sans elle le groupe est inutilisable au clavier.
    groupe.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      var segments = Array.prototype.slice.call(groupe.querySelectorAll('.segment'));
      var index = segments.indexOf(segmentActif(groupe));
      if (index === -1) return;
      event.preventDefault();
      var suivant = (index + (event.key === 'ArrowRight' ? 1 : -1) + segments.length) % segments.length;
      if (window.ChatPyPrefs) {
        window.ChatPyPrefs.definir(groupe.dataset.pref, segments[suivant].dataset.valeur);
      }
      segments[suivant].focus();
    });

    synchroniser(groupe);
  });

  // ── Listes déroulantes ────────────────────────────────────────────────────
  // Même contrat que les segments (data-pref + ChatPyPrefs.definir), pour les
  // réglages à trop de valeurs pour tenir en boutons côte à côte : la langue.

  var listes = Array.prototype.slice.call(document.querySelectorAll('select[data-pref]'));

  listes.forEach(function (liste) {
    liste.addEventListener('change', function () {
      if (window.ChatPyPrefs) window.ChatPyPrefs.definir(liste.dataset.pref, liste.value);
    });
    if (window.ChatPyPrefs) liste.value = window.ChatPyPrefs.lire()[liste.dataset.pref];
  });

  function synchroniserListes() {
    if (!window.ChatPyPrefs) return;
    var prefs = window.ChatPyPrefs.lire();
    listes.forEach(function (liste) { liste.value = prefs[liste.dataset.pref]; });
  }

  // Une préférence peut aussi changer ailleurs : la bascule de thème de la
  // barre de navigation agit sur le même réglage que le premier groupe.
  document.addEventListener('chatpy:prefs', function () {
    groupes.forEach(synchroniser);
    synchroniserListes();
  });

  // Le curseur est posé une première fois sans transition, puis on la rétablit
  // pour les clics suivants. Les largeurs dépendent de la police : tant qu'elle
  // n'est pas chargée, la mesure est fausse, d'où le second placement.
  function fixerCurseurs() {
    groupes.forEach(placerCurseur);
  }

  requestAnimationFrame(function () {
    fixerCurseurs();
    requestAnimationFrame(function () {
      groupes.forEach(function (groupe) {
        var curseur = groupe.querySelector('.segments-curseur');
        if (curseur) curseur.classList.remove('sans-transition');
      });
    });
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fixerCurseurs);
  }
  window.addEventListener('resize', fixerCurseurs);

  // « Complètes » ne fait pas la même largeur que « Vollständig » : le curseur
  // se replace après la traduction, sinon il resterait aux mesures d'avant et
  // déborderait du segment actif. Reporté d'une frame, le temps que la nouvelle
  // mise en page soit calculée.
  document.addEventListener('chatpy:langue', function () {
    requestAnimationFrame(fixerCurseurs);
  });
})();
