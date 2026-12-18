/* Premier accueil du chat : questions facultatives et réglages initiaux. */
(function () {
  'use strict';
  var modal = document.getElementById('onboarding');
  if (!modal || !window.ChatPyMoi || !window.ChatPyPrefs) return;
  var contenu = document.getElementById('onboardingContenu');
  var etapeEl = document.getElementById('onboardingEtape');
  var progression = document.getElementById('onboardingProgression');
  var suivant = document.getElementById('onboardingSuivant');
  var etape = 0;
  var prefs = window.ChatPyPrefs;
  var moi = null;
  var cleCompte = function () { return 'chatpy.accueil.v1.' + encodeURIComponent(moi.id || moi.email || moi.nom || 'compte'); };
  var reponses = {};
  var textes = {
    titre: ['Bienvenue sur ChatPy', 'Welcome to ChatPy', 'Te damos la bienvenida a ChatPy', 'Willkommen bei ChatPy', 'Benvenuto su ChatPy', 'Boas-vindas ao ChatPy'],
    intro: ['Quelques choix rapides pour adapter votre espace.', 'A few quick choices to tailor your space.', 'Unas opciones rápidas para adaptar tu espacio.', 'Ein paar schnelle Einstellungen für Ihren Bereich.', 'Poche scelte rapide per adattare il tuo spazio.', 'Algumas escolhas rápidas para adaptar seu espaço.'],
    raison: ['Qu’aimeriez-vous faire avec ChatPy ?', 'What would you like to do with ChatPy?', '¿Qué te gustaría hacer con ChatPy?', 'Was möchten Sie mit ChatPy machen?', 'Cosa vorresti fare con ChatPy?', 'O que você gostaria de fazer com o ChatPy?'],
    raison1: ['Apprendre Python', 'Learn Python', 'Aprender Python', 'Python lernen', 'Imparare Python', 'Aprender Python'], raison2: ['Réviser avec des quiz', 'Practice with quizzes', 'Repasar con cuestionarios', 'Mit Quizfragen üben', 'Ripassare con i quiz', 'Revisar com questionários'], raison3: ['Trouver une réponse rapide', 'Get a quick answer', 'Encontrar una respuesta rápida', 'Schnell eine Antwort finden', 'Trovare una risposta rapida', 'Encontrar uma resposta rápida'], raison4: ['Explorer ChatPy', 'Explore ChatPy', 'Explorar ChatPy', 'ChatPy entdecken', 'Esplorare ChatPy', 'Explorar o ChatPy'],
    origine: ['Comment avez-vous connu ChatPy ?', 'How did you hear about ChatPy?', '¿Cómo conociste ChatPy?', 'Wie haben Sie von ChatPy erfahren?', 'Come hai conosciuto ChatPy?', 'Como conheceu o ChatPy?'],
    origine1: ['Recherche web', 'Web search', 'Búsqueda web', 'Websuche', 'Ricerca web', 'Pesquisa na web'], origine2: ['Réseaux sociaux', 'Social media', 'Redes sociales', 'Soziale Medien', 'Social media', 'Redes sociais'], origine3: ['Un proche / un cours', 'Someone / a class', 'Alguien / una clase', 'Bekannte / ein Kurs', 'Una persona / un corso', 'Alguém / uma aula'], origine4: ['Autre', 'Other', 'Otro', 'Andere', 'Altro', 'Outro'],
    apparence: ['Choisissez votre ambiance', 'Choose your look', 'Elige tu estilo', 'Wählen Sie Ihr Design', 'Scegli il tuo stile', 'Escolha seu visual'],
    theme: ['Thème', 'Theme', 'Tema', 'Design', 'Tema', 'Tema'],
    sombre: ['Sombre', 'Dark', 'Oscuro', 'Dunkel', 'Scuro', 'Escuro'], clair: ['Clair', 'Light', 'Claro', 'Hell', 'Chiaro', 'Claro'],
    couleur: ['Couleur d’accent', 'Accent color', 'Color de acento', 'Akzentfarbe', 'Colore accento', 'Cor de destaque'],
    neutre: ['Neutre', 'Neutral', 'Neutro', 'Neutral', 'Neutro', 'Neutro'], ocean: ['Océan', 'Ocean', 'Océano', 'Ozean', 'Oceano', 'Oceano'], foret: ['Forêt', 'Forest', 'Bosque', 'Wald', 'Foresta', 'Floresta'], violet: ['Violet', 'Purple', 'Violeta', 'Violett', 'Viola', 'Violeta'],
    preview: ['Aperçu de votre chat', 'Your chat preview', 'Vista previa del chat', 'Chat-Vorschau', 'Anteprima chat', 'Prévia do chat'],
    details: ['Derniers réglages', 'Final settings', 'Últimos ajustes', 'Letzte Einstellungen', 'Ultime impostazioni', 'Ajustes finais'],
    taille: ['Taille du texte', 'Text size', 'Tamaño del texto', 'Textgröße', 'Dimensione testo', 'Tamanho do texto'], petite: ['Petite', 'Small', 'Pequeña', 'Klein', 'Piccola', 'Pequena'], normale: ['Normale', 'Normal', 'Normal', 'Normal', 'Normale', 'Normal'], grande: ['Grande', 'Large', 'Grande', 'Groß', 'Grande', 'Grande'],
    langue: ['Langue de l’interface', 'Interface language', 'Idioma de la interfaz', 'Sprache der Oberfläche', 'Lingua dell’interfaccia', 'Idioma da interface'],
    finir: ['Entrer dans le chat', 'Enter the chat', 'Entrar al chat', 'Zum Chat', 'Entra nella chat', 'Entrar no chat'], continuer: ['Continuer', 'Continue', 'Continuar', 'Weiter', 'Continua', 'Continuar'], passer: ['Passer', 'Skip', 'Omitir', 'Überspringen', 'Salta', 'Pular'],
    auto: ['Automatique', 'Automatic', 'Automático', 'Automatisch', 'Automatico', 'Automático'],
    origineTitre: ['Faisons connaissance', 'Let’s get to know each other', 'Conozcámonos', 'Lernen wir uns kennen', 'Conosciamoci', 'Vamos nos conhecer'],
    finTitre: ['C’est parti !', 'You’re all set!', '¡Ya está todo listo!', 'Alles bereit!', 'È tutto pronto!', 'Tudo pronto!'],
    finTexte: ['Votre espace est prêt. Vous allez pouvoir commencer à discuter et à apprendre avec ChatPy.', 'Your space is ready. You can start chatting and learning with ChatPy.', 'Tu espacio está listo. Ya puedes empezar a conversar y aprender con ChatPy.', 'Ihr Bereich ist bereit. Sie können jetzt mit ChatPy chatten und lernen.', 'Il tuo spazio è pronto. Puoi iniziare a chattare e imparare con ChatPy.', 'Seu espaço está pronto. Você já pode conversar e aprender com o ChatPy.'],
    message: ['Bonjour ! Prêt à apprendre Python ?', 'Hello! Ready to learn Python?', '¡Hola! ¿Listo para aprender Python?', 'Hallo! Bereit, Python zu lernen?', 'Ciao! Pronto a imparare Python?', 'Olá! Pronto para aprender Python?']
  };
  function t(cle) { var i = window.ChatPyI18n ? window.ChatPyI18n.langues().indexOf(window.ChatPyI18n.langue()) : 0; var ligne = textes[cle] || [cle]; return ligne[i < 0 ? 0 : i] || ligne[0]; }
  function htmlEchappe(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function choix(cle, options, courant, reponse) {
    return '<div class="onboarding-choix" data-groupe="' + cle + '" role="group">' + options.map(function (o) {
      var selected = courant === o.valeur;
      return '<button type="button" class="onboarding-option' + (selected ? ' selected' : '') + '" data-' + (reponse ? 'reponse' : 'reglage') + '="' + cle + '" data-value="' + o.valeur + '" aria-pressed="' + selected + '">' + (o.icone ? '<span class="onboarding-option-icone" data-option-val="' + o.valeur + '" aria-hidden="true">' + o.icone + '</span>' : '') + '<span>' + o.label + '</span>' + (selected ? '<span class="onboarding-check" aria-hidden="true">✓</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function apercu() {
    return '<div class="onboarding-apercu"><div class="onboarding-apercu-titre">' + t('preview') + '</div><div class="onboarding-mini-chat"><div class="onboarding-bot">' + htmlEchappe(t('message')) + '</div><div class="onboarding-user">C’est parti !</div></div><div class="onboarding-mini-input">Écrivez votre message… <b>↑</b></div></div>';
  }
  function rendre() {
    var lang = window.ChatPyI18n ? window.ChatPyI18n.langues() : ['fr','en','es','de','it','pt'];
    etapeEl.textContent = etape === 4 ? '✓' : '0' + (etape + 1) + ' / 04';
    var passer = document.getElementById('onboardingPasser'); passer.textContent = t('passer'); passer.setAttribute('aria-label', t('passer'));
    progression.querySelectorAll('i').forEach(function (b, i) { b.classList.toggle('actif', i === etape); b.classList.toggle('fait', i < etape); });
    suivant.innerHTML = etape === 4 ? t('finir') + ' <span aria-hidden="true">↗</span>' : t('continuer') + ' <span aria-hidden="true">→</span>';
    if (etape === 0) {
      contenu.innerHTML = '<div class="onboarding-kicker">CHATPY · 01</div><h1 id="onboardingTitre">' + t('titre') + ', ' + htmlEchappe((moi.nom || '').split(' ')[0]) + ' 👋</h1><p class="onboarding-intro">' + t('intro') + '</p><div class="onboarding-question"><h2>' + t('raison') + '</h2>' + choix('raison',[1,2,3,4].map(function (n) { return {valeur:String(n),label:t('raison' + n),icone:['⌘','✦','↗','☼'][n-1]}; }),reponses.raison,true) + '</div>';
    } else if (etape === 1) {
      contenu.innerHTML = '<div class="onboarding-kicker">CHATPY · 02</div><h1 id="onboardingTitre">' + t('origineTitre') + '</h1><p class="onboarding-intro">' + t('intro') + '</p><div class="onboarding-question"><h2>' + t('origine') + '</h2>' + choix('origine',[1,2,3,4].map(function (n) { return {valeur:String(n),label:t('origine' + n),icone:['⌕','◎','♡','···'][n-1]}; }),reponses.origine,true) + '</div>';
    } else if (etape === 2) {
      contenu.innerHTML = '<div class="onboarding-kicker">CHATPY · 03</div><h1 id="onboardingTitre">' + t('apparence') + '</h1><div class="onboarding-question"><h2>' + t('theme') + '</h2>' + choix('theme',[{valeur:'auto',label:t('auto'),icone:'◐'},{valeur:'sombre',label:t('sombre'),icone:'☾'},{valeur:'clair',label:t('clair'),icone:'☼'}],prefs.lire().theme,false) + '</div><div class="onboarding-question"><h2>' + t('couleur') + '</h2>' + choix('couleur',[{valeur:'neutre',label:t('neutre'),icone:'●'},{valeur:'ocean',label:t('ocean'),icone:'●'},{valeur:'foret',label:t('foret'),icone:'●'},{valeur:'violet',label:t('violet'),icone:'●'}],prefs.lire().couleur,false) + '</div>' + apercu();
    } else if (etape === 3) {
      var langueActuelle = prefs.lire().langue === 'auto' ? window.ChatPyI18n.langue() : prefs.lire().langue;
      contenu.innerHTML = '<div class="onboarding-kicker">CHATPY · 04</div><h1 id="onboardingTitre">' + t('details') + '</h1><div class="onboarding-question"><h2>' + t('taille') + '</h2>' + choix('taille',[{valeur:'petite',label:t('petite'),icone:'A'},{valeur:'normale',label:t('normale'),icone:'A'},{valeur:'grande',label:t('grande'),icone:'A'}],prefs.lire().taille,false) + '</div><div class="onboarding-question"><h2>' + t('langue') + '</h2>' + choix('langue',lang.map(function (code) { return {valeur:code,label:window.ChatPyI18n.nom(code),icone:code.toUpperCase()}; }),langueActuelle,false) + '</div>' + apercu();
    } else {
      contenu.innerHTML = '<div class="onboarding-fini"><div class="onboarding-fini-icone">✓</div><div class="onboarding-kicker">CHATPY · PRÊT</div><h1 id="onboardingTitre">' + t('finTitre') + '</h1><p>' + t('finTexte') + '</p></div>';
    }
    contenu.querySelectorAll('[data-reglage]').forEach(function (b) { b.addEventListener('click', function () { prefs.definir(b.dataset.reglage, b.dataset.value); contenu.querySelectorAll('[data-reglage="' + b.dataset.reglage + '"]').forEach(function (autre) { var actif = autre === b; autre.classList.toggle('selected', actif); autre.setAttribute('aria-pressed', String(actif)); }); }); });
    contenu.querySelectorAll('[data-reponse]').forEach(function (b) { b.addEventListener('click', function () { reponses[b.dataset.reponse] = b.dataset.value; contenu.querySelectorAll('[data-reponse="' + b.dataset.reponse + '"]').forEach(function (autre) { var actif = autre === b; autre.classList.toggle('selected', actif); autre.setAttribute('aria-pressed', String(actif)); var check = autre.querySelector('.onboarding-check'); if (actif && !check) autre.insertAdjacentHTML('beforeend','<span class="onboarding-check" aria-hidden="true">✓</span>'); else if (!actif && check) check.remove(); }); }); });
  }
  function fermer() {
    try { localStorage.setItem(cleCompte(), JSON.stringify({termine:true, reponses:reponses})); } catch (e) { /* préférences déjà appliquées */ }
    modal.classList.add('sortie'); window.setTimeout(function () { modal.hidden = true; modal.classList.remove('sortie'); document.getElementById('chatInput').focus(); }, 420);
  }
  suivant.addEventListener('click', function () { if (etape < 4) { etape++; rendre(); } else fermer(); });
  document.getElementById('onboardingPasser').addEventListener('click', fermer);
  window.ChatPyMoi.then(function (info) {
    if (!info || !info.connecte) return;
    moi = info;
    try { var deja = JSON.parse(localStorage.getItem(cleCompte()) || 'null'); if (deja && deja.termine) { reponses = deja.reponses || {}; return; } reponses = deja && deja.reponses || {}; } catch (e) { /* démarre sans données sauvegardées */ }
    rendre(); modal.hidden = false; window.requestAnimationFrame(function () { modal.classList.add('visible'); });
  });
  document.addEventListener('chatpy:langue', function () { if (!modal.hidden) rendre(); });
})();
