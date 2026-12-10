/* DRP BuildLab — AI chat assistant (talks to /api/chat)
 *
 * - Says it is an AI assistant (header), as visitors are entitled to know.
 * - Keeps the conversation for the visit in sessionStorage, so it carries
 *   over from page to page. No cookies, no lasting ID; closing the tab ends it.
 * - Sends the page the visitor is on, so answers and links fit that page and
 *   that market's language.
 * - When the visitor wants a quote, a demo or a call, the assistant shows a
 *   short contact form in the chat. The visitor fills it in and sends it; it
 *   goes the same way as every form on the site (Netlify Forms + /api/form,
 *   which emails it and hands it to the client zone), as an offerte-aanvraag.
 * - Analytics (dataLayer, governed by Consent Mode like the rest of the
 *   site): that the chat was opened, how many questions, that the form was
 *   shown and sent. Never what anyone typed.
 */
(function () {
  'use strict';

  /* ── Strings ──
     greeting, chips, input, err: as reviewed with the client. sub, demo,
     teaser, reset, incl: added with the assistant (Dec 2026). */
  var T = {
    nl: {
      greeting: 'Hallo! Ik ben de assistent van DRP BuildLab. Stel gerust een vraag over onze diensten, prijzen of aanpak.',
      chips:    ['Wat kost een website?', 'Wat zit er in het basispakket?', 'Hoe werkt jullie proces?'],
      demo:     'Gratis demowebsite aanvragen',
      sub:      'AI-assistent · antwoordt meteen',
      input:    'Stel een vraag…',
      err:      'Er ging iets mis. Probeer opnieuw of mail naar info@drpbuildlab.com.',
      teaser:   'Vragen over uw website? Ik help u graag meteen.',
      reset:    'Nieuw gesprek',
      incl:     'Dit gesprek wordt met uw aanvraag meegestuurd.',
    },
    en: {
      greeting: 'Hello! I am the assistant of DRP BuildLab. Feel free to ask about our services, pricing or approach.',
      chips:    ['How much does a website cost?', 'What is in the starter package?', 'How does your process work?'],
      demo:     'Request a free demo website',
      sub:      'AI assistant · replies instantly',
      input:    'Ask a question…',
      err:      'Something went wrong. Please try again or email info@drpbuildlab.com.',
      teaser:   'Questions about your website? I can help right away.',
      reset:    'New conversation',
      incl:     'This chat is sent along with your request.',
    },
    fr: {
      greeting: 'Bonjour ! Je suis l\'assistant de DRP BuildLab. N\'hésitez pas à poser des questions sur nos services, tarifs ou approche.',
      chips:    ['Combien coûte un site web ?', 'Que comprend le forfait de base ?', 'Comment fonctionne votre processus ?'],
      demo:     'Demander un site de démonstration gratuit',
      sub:      'Assistant IA · répond instantanément',
      input:    'Posez une question…',
      err:      'Quelque chose s\'est mal passé. Réessayez ou écrivez à info@drpbuildlab.com.',
      teaser:   'Des questions sur votre site web ? Je vous aide tout de suite.',
      reset:    'Nouvelle conversation',
      incl:     'Cette conversation est jointe à votre demande.',
    },
    es: {
      greeting: '¡Hola! Soy el asistente de DRP BuildLab. No dudes en preguntar sobre nuestros servicios, precios o enfoque.',
      chips:    ['¿Cuánto cuesta un sitio web?', '¿Qué incluye el paquete básico?', '¿Cómo funciona vuestro proceso?'],
      demo:     'Pedir una web de demostración gratis',
      sub:      'Asistente de IA · responde al instante',
      input:    'Haz una pregunta…',
      err:      'Algo salió mal. Inténtalo de nuevo o escribe a info@drpbuildlab.com.',
      teaser:   '¿Preguntas sobre tu sitio web? Te ayudo enseguida.',
      reset:    'Nueva conversación',
      incl:     'Esta conversación se envía junto con tu solicitud.',
    },
    de: {
      greeting: 'Hallo! Ich bin der Assistent von DRP BuildLab. Stellen Sie gerne Fragen zu unseren Leistungen, Preisen oder unserem Ansatz.',
      chips:    ['Was kostet eine Website?', 'Was ist im Basispaket enthalten?', 'Wie läuft Ihr Prozess ab?'],
      demo:     'Kostenlose Demo-Website anfragen',
      sub:      'KI-Assistent · antwortet sofort',
      input:    'Eine Frage stellen…',
      err:      'Etwas ist schiefgelaufen. Bitte erneut versuchen oder schreiben Sie an info@drpbuildlab.com.',
      teaser:   'Fragen zu Ihrer Website? Ich helfe Ihnen sofort.',
      reset:    'Neues Gespräch',
      incl:     'Dieser Chat wird mit Ihrer Anfrage mitgesendet.',
    },
    id: {
      greeting: 'Halo! Saya asisten DRP BuildLab. Silakan bertanya tentang layanan, harga, atau pendekatan kami.',
      chips:    ['Berapa biaya website?', 'Apa yang termasuk paket dasar?', 'Bagaimana proses Anda?'],
      demo:     'Minta website demo gratis',
      sub:      'Asisten AI · langsung menjawab',
      input:    'Ajukan pertanyaan…',
      err:      'Terjadi kesalahan. Coba lagi atau email info@drpbuildlab.com.',
      teaser:   'Ada pertanyaan tentang website Anda? Saya bantu sekarang juga.',
      reset:    'Percakapan baru',
      incl:     'Percakapan ini dikirim bersama permintaan Anda.',
    },
    ja: {
      greeting: 'こんにちは！DRP BuildLabのアシスタントです。サービス、料金、アプローチについてお気軽にお問いください。',
      chips:    ['ウェブサイトの料金は？', 'スターターパッケージの内容は？', 'プロセスは？'],
      demo:     '無料デモサイトを依頼する',
      sub:      'AIアシスタント · すぐに回答します',
      input:    '質問を入力…',
      err:      'エラーが発生しました。再度お試しいただくか、info@drpbuildlab.comまでお問い合わせください。',
      teaser:   'ウェブサイトについてご質問はありますか？すぐにお答えします。',
      reset:    '新しい会話',
      incl:     'このチャットの内容はリクエストと一緒に送信されます。',
    },
    ar: {
      greeting: 'مرحباً! أنا مساعد DRP BuildLab. لا تتردد في السؤال عن خدماتنا أو أسعارنا!',
      chips:    ['كم تكلفة إنشاء موقع؟', 'ماذا يتضمن الباقة الأساسية؟', 'كيف يعمل نظامكم؟'],
      demo:     'اطلب موقعاً تجريبياً مجانياً',
      sub:      'مساعد ذكاء اصطناعي · يرد فوراً',
      input:    'اطرح سؤالاً…',
      err:      'حدث خطأ! حاول مرة أخرى أو راسلنا عبر info@drpbuildlab.com',
      teaser:   'هل لديك أسئلة حول موقعك الإلكتروني؟ يسعدني مساعدتك فوراً.',
      reset:    'محادثة جديدة',
      incl:     'تُرسل هذه المحادثة مع طلبك.',
      rtl:      true,
    },
    it: {
      greeting: 'Ciao! Sono l\'assistente di DRP BuildLab. Sentiti libero di chiedere dei nostri servizi, prezzi o approccio.',
      chips:    ['Quanto costa un sito web?', 'Cosa include il pacchetto base?', 'Come funziona il vostro processo?'],
      demo:     'Richiedi un sito demo gratuito',
      sub:      'Assistente IA · risponde subito',
      input:    'Fai una domanda…',
      err:      'Qualcosa è andato storto. Riprova o scrivi a info@drpbuildlab.com.',
      teaser:   'Domande sul tuo sito web? Ti aiuto subito.',
      reset:    'Nuova conversazione',
      incl:     'Questa chat viene inviata insieme alla tua richiesta.',
    },
    pt: {
      greeting: 'Olá! Sou o assistente da DRP BuildLab. Fique à vontade para perguntar sobre os nossos serviços, preços ou abordagem.',
      chips:    ['Quanto custa um website?', 'O que inclui o pacote básico?', 'Como funciona o vosso processo?'],
      demo:     'Pedir um website de demonstração grátis',
      sub:      'Assistente de IA · responde na hora',
      input:    'Faça uma pergunta…',
      err:      'Algo correu mal. Tente novamente ou escreva para info@drpbuildlab.com.',
      teaser:   'Dúvidas sobre o seu website? Posso ajudar já.',
      reset:    'Nova conversa',
      incl:     'Esta conversa é enviada junto com o seu pedido.',
    },
    pl: {
      greeting: 'Cześć! Jestem asystentem DRP BuildLab. Śmiało pytaj o nasze usługi, ceny lub podejście do pracy.',
      chips:    ['Ile kosztuje strona internetowa?', 'Co zawiera pakiet podstawowy?', 'Jak wygląda wasz proces?'],
      demo:     'Poproś o darmową stronę demo',
      sub:      'Asystent AI · odpowiada od razu',
      input:    'Zadaj pytanie…',
      err:      'Coś poszło nie tak. Spróbuj ponownie lub napisz na info@drpbuildlab.com.',
      teaser:   'Pytania o Twoją stronę? Chętnie od razu pomogę.',
      reset:    'Nowa rozmowa',
      incl:     'Ta rozmowa zostanie wysłana razem z Twoim zapytaniem.',
    },
    af: {
      greeting: 'Hallo! Ek is die assistent van DRP BuildLab. Vra gerus oor ons dienste, pryse of benadering.',
      chips:    ['Hoeveel kos \'n webwerf?', 'Wat is in die basispakket?', 'Hoe werk julle proses?'],
      demo:     'Vra \'n gratis demowebwerf aan',
      sub:      'KI-assistent · antwoord dadelik',
      input:    'Stel \'n vraag…',
      err:      'Iets het fout gegaan. Probeer weer of e-pos info@drpbuildlab.com.',
      teaser:   'Vrae oor jou webwerf? Ek help dadelik.',
      reset:    'Nuwe gesprek',
      incl:     'Hierdie gesprek word saam met jou versoek gestuur.',
    },
  };

  /* Form labels: the approved labels of the quote form on /contact/ in each
     language (first name, email, phone, company, message, consent, privacy,
     "(optional)", submit). Sent/failed/validation messages come from the
     page's own #ui strings, which site.js uses for every form. */
  var L = {
    nl: ['Voornaam', 'E-mail', 'Telefoon', 'Bedrijfsnaam', 'Nog iets wat we moeten weten? (optioneel)', 'Ik ga ermee akkoord dat DRP BuildLab de gegevens in dit formulier gebruikt om contact met mij op te nemen over dit verzoek.', 'Privacybeleid', '(optioneel)', 'Offerteaanvraag versturen'],
    en: ['First name', 'Email', 'Phone', 'Company name', 'Anything else we should know? (optional)', 'I agree that DRP BuildLab uses the details in this form to contact me about this request.', 'Privacy policy', '(optional)', 'Send my quote request'],
    fr: ['Prénom', 'E-mail', 'Téléphone', 'Nom de l\'entreprise', 'Autre chose à nous signaler ? (facultatif)', 'J\'accepte que DRP BuildLab utilise les informations fournies dans ce formulaire pour me contacter au sujet de cette demande.', 'Politique de confidentialité', '(facultatif)', 'Envoyer ma demande de devis'],
    es: ['Nombre', 'Correo electrónico', 'Teléfono', 'Nombre de la empresa', '¿Algo más que debamos saber? (opcional)', 'Acepto que DRP BuildLab utilice los datos de este formulario para ponerse en contacto conmigo en relación con esta solicitud.', 'Política de privacidad', '(opcional)', 'Enviar mi solicitud de presupuesto'],
    de: ['Vorname', 'E-Mail', 'Telefon', 'Firmenname', 'Gibt es noch etwas, das wir wissen sollten? (optional)', 'Ich stimme zu, dass DRP BuildLab die Angaben in diesem Formular verwendet, um mich bezüglich dieser Anfrage zu kontaktieren.', 'Datenschutzerklärung', '(optional)', 'Angebotsanfrage senden'],
    id: ['Nama depan', 'Email', 'Telepon', 'Nama perusahaan', 'Ada hal lain yang perlu kami ketahui? (opsional)', 'Saya setuju bahwa DRP BuildLab menggunakan informasi yang tercantum dalam formulir ini untuk menghubungi saya terkait permintaan ini.', 'Kebijakan privasi', '(opsional)', 'Kirim permintaan penawaran harga'],
    ja: ['名前', 'Eメール', '電話番号', '会社名', 'その他、お伝えいただきたいことはありますか？ (任意)', 'DRP BuildLabが、このリクエストに関して私に連絡を取るために、このフォームに記載された情報を使用することに同意いたします。', 'プライバシーポリシー', '(任意)', 'お見積もりを依頼する'],
    ar: ['الاسم الأول', 'البريد الإلكتروني', 'الهاتف', 'اسم الشركة', 'هل هناك أي شيء آخر ينبغي أن نعرفه؟ (اختياري)', 'أوافق على أن تستخدم DRP BuildLab البيانات الواردة في هذا النموذج للاتصال بي بخصوص هذا الطلب.', 'سياسة الخصوصية', '(اختياري)', 'أرسل طلب عرض السعر'],
    it: ['Nome', 'E-mail', 'Telefono', 'Nome dell\'azienda', 'C’è altro che dovremmo sapere? (facoltativo)', 'Acconsento a che DRP BuildLab utilizzi i dati contenuti nel presente modulo per contattarmi in merito alla presente richiesta.', 'Informativa sulla privacy', '(facoltativo)', 'Invia la mia richiesta di preventivo'],
    pt: ['Nome', 'E-mail', 'Telefone', 'Nome da empresa', 'Algo mais que devemos saber? (opcional)', 'Concordo que a DRP BuildLab utilize os dados contidos neste formulário para entrar em contato comigo a respeito desta solicitação.', 'Política de privacidade', '(opcional)', 'Enviar meu pedido de orçamento'],
    af: ['Voorname', 'E-pos', 'Foon', 'Maatskappynaam', 'Enigiets anders wat ons moet weet? (opsioneel)', 'Ek stem saam dat DRP BuildLab die besonderhede in hierdie vorm gebruik om my oor hierdie versoek te kontak.', 'Privaatheidsbeleid', '(opsioneel)', 'Stuur my kwotasieversoek'],
    pl: ['Imię', 'E-mail', 'Telefon', 'Nazwa firmy', 'Coś jeszcze, o czym powinniśmy wiedzieć? (opcjonalnie)', 'Zgadzam się, aby firma DRP BuildLab wykorzystywała dane podane w niniejszym formularzu w celu skontaktowania się ze mną w sprawie niniejszego wniosku.', 'Polityka prywatności', '(opcjonalnie)', 'Wyślij zapytanie o wycenę'],
  };

  /* The quote form's dienst values (Dutch, as the client zone and the email
     expect them), by the slug the assistant passes. */
  var DIENST = {
    starter:   'Startpakket (website van één pagina)',
    custom:    'Website met meerdere pagina’s',
    webshop:   'Webshop',
    update:    'Een bestaande website bijwerken',
    extras:    'Alleen extra diensten (logo, SEO, …)',
    undecided: 'Dat weet ik nog niet',
  };

  var lang   = (document.documentElement.lang || 'nl').slice(0, 2).toLowerCase();
  var s      = T[lang] || T.en;
  var lab    = L[lang] || L.en;
  var rtl    = !!s.rtl;
  var market = (location.pathname.match(/^\/([a-z]{2})(?:\/|$)/) || [, ''])[1];
  var base   = market ? '/' + market : '';

  /* ── State, kept for the visit ── */
  var KEY = 'drp-chat-v2';
  var state = load();
  var busy = false;
  var opened = false;

  function load() {
    try {
      var v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (v && Array.isArray(v.msgs)) return v;
    } catch (e) { /* private mode or junk */ }
    return { msgs: [], open: false, teased: false };
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* full or private */ }
  }
  function leadState() {
    var shown = false;
    for (var i = 0; i < state.msgs.length; i++) {
      var f = state.msgs[i].form;
      if (f && f.sent) return 'sent';
      if (f) shown = true;
    }
    return shown ? 'shown' : 'none';
  }

  function push(ev) {
    ev.demo_market = window.__DRP_MARKET__ || market;
    ev.demo_language = document.documentElement.lang || '';
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(ev);
  }
  function ui(k) {
    var el = document.querySelector('#ui [data-k="' + k + '"]');
    return el ? el.textContent : '';
  }

  /* ── Elements ── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var toggle = el('button', 'chat-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Chat');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML =
    '<svg class="chat-ico-chat" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    '<svg class="chat-ico-close" aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var badgeEl = el('span', 'chat-badge');
  toggle.appendChild(badgeEl);

  var resetBtn = el('button', 'chat-hd-btn chat-hd-reset');
  resetBtn.type = 'button';
  resetBtn.setAttribute('aria-label', s.reset);
  resetBtn.title = s.reset;
  resetBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7"/><polyline points="3 3 3 9 9 9"/></svg>';

  var closeBtn = el('button', 'chat-hd-btn chat-hd-close');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  var hdAvatar = el('div', 'chat-hd-avatar');
  hdAvatar.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a4 4 0 0 1 4 4v1h1a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3h1V6a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2zm-3 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>';
  var hdInfo = el('div', 'chat-hd-info');
  hdInfo.appendChild(el('div', 'chat-hd-name', 'DRP BuildLab'));
  hdInfo.appendChild(el('div', 'chat-hd-sub', s.sub));

  var hd = el('div', 'chat-hd');
  hd.appendChild(hdAvatar);
  hd.appendChild(hdInfo);
  hd.appendChild(resetBtn);
  hd.appendChild(closeBtn);

  var msgsEl = el('div', 'chat-msgs');
  msgsEl.setAttribute('role', 'log');
  msgsEl.setAttribute('aria-live', 'polite');

  var chipsEl = el('div', 'chat-chips');

  var input = el('textarea', 'chat-input');
  input.placeholder = s.input;
  input.rows = 1;
  input.maxLength = 2000;
  input.setAttribute('aria-label', s.input);

  var sendBtn = el('button', 'chat-send');
  sendBtn.type = 'button';
  sendBtn.setAttribute('aria-label', 'Send');
  sendBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';

  var inputRow = el('div', 'chat-input-row');
  inputRow.appendChild(input);
  inputRow.appendChild(sendBtn);

  var panel = el('div', 'chat-panel');
  panel.id = 'drp-chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'DRP BuildLab chat');
  if (rtl) panel.setAttribute('dir', 'rtl');
  panel.appendChild(hd);
  panel.appendChild(msgsEl);
  panel.appendChild(chipsEl);
  panel.appendChild(inputRow);
  toggle.setAttribute('aria-controls', panel.id);

  var teaser = el('div', 'chat-teaser');
  teaser.hidden = true;
  if (rtl) teaser.setAttribute('dir', 'rtl');
  var teaserBtn = el('button', 'chat-teaser-text', s.teaser);
  teaserBtn.type = 'button';
  var teaserX = el('button', 'chat-teaser-x', '×');
  teaserX.type = 'button';
  teaserX.setAttribute('aria-label', 'Close');
  teaser.appendChild(teaserBtn);
  teaser.appendChild(teaserX);

  document.body.appendChild(panel);
  document.body.appendChild(teaser);
  document.body.appendChild(toggle);

  /* ── Render ── */
  function renderAll() {
    msgsEl.innerHTML = '';
    addBubble('bot', s.greeting);
    for (var i = 0; i < state.msgs.length; i++) {
      var m = state.msgs[i];
      if (m.content) addBubble(m.role === 'assistant' ? 'bot' : 'user', m.content);
      if (m.form) addForm(m);
    }
    renderChips();
  }

  function renderChips() {
    chipsEl.innerHTML = '';
    if (state.msgs.length) return;
    s.chips.concat([s.demo]).forEach(function (q, i, all) {
      var chip = el('button', 'chat-chip' + (i === all.length - 1 ? ' chat-chip-cta' : ''), q);
      chip.type = 'button';
      chip.addEventListener('click', function (e) {
        e.stopPropagation();
        chipsEl.innerHTML = '';
        send(q);
      });
      chipsEl.appendChild(chip);
    });
  }

  function addBubble(type, text) {
    var div = el('div', 'chat-msg ' + type);
    if (type === 'bot') div.innerHTML = renderMd(text);
    else div.textContent = text;
    msgsEl.appendChild(div);
    scrollBottom();
    return div;
  }

  function addTyping() {
    var div = el('div', 'chat-typing');
    div.innerHTML = '<span></span><span></span><span></span>';
    msgsEl.appendChild(div);
    scrollBottom();
    return div;
  }

  /* ── The contact form in the chat ── */
  var formSeq = 0;

  function field(form, name, label, type, value, required, auto) {
    var id = 'chatf' + formSeq + '-' + name;
    var wrap = el('div', 'chat-f');
    var l = el('label', null, label);
    l.htmlFor = id;
    var inp = type === 'textarea' ? el('textarea') : el('input');
    if (type !== 'textarea') inp.type = type;
    else inp.rows = 2;
    inp.id = id;
    inp.name = name;
    if (value) inp.value = value;
    if (required) inp.required = true;
    if (auto) inp.setAttribute('autocomplete', auto);
    wrap.appendChild(l);
    wrap.appendChild(inp);
    form.appendChild(wrap);
    return inp;
  }

  function addForm(m) {
    formSeq++;
    var spec = m.form;
    if (spec.sent) {
      msgsEl.appendChild(el('div', 'chat-msg bot chat-sent', ui('sent') || '✓'));
      scrollBottom();
      return;
    }
    var f = spec.fields || {};
    var form = el('form', 'chat-form');
    form.noValidate = true;
    if (rtl) form.setAttribute('dir', 'rtl');

    var first = field(form, 'voornaam', lab[0], 'text', f.first_name, true, 'given-name');
    var email = field(form, 'email', lab[1], 'email', f.email, true, 'email');
    var phone = field(form, 'telefoon', lab[2] + ' ' + lab[7], 'tel', f.phone, false, 'tel');
    var company = field(form, 'bedrijf', lab[3] + ' ' + lab[7], 'text', f.company, false, 'organization');
    var msg = field(form, 'extra', lab[4], 'textarea', '', false);

    var consentId = 'chatf' + formSeq + '-ok';
    var consent = el('div', 'chat-f chat-f-check');
    var box = el('input');
    box.type = 'checkbox';
    box.id = consentId;
    box.required = true;
    var cl = el('label', null, lab[5] + ' ');
    cl.htmlFor = consentId;
    var a = el('a', null, lab[6]);
    a.href = base + '/privacy/';
    a.target = '_blank';
    a.rel = 'noopener';
    cl.appendChild(a);
    consent.appendChild(box);
    consent.appendChild(cl);
    form.appendChild(consent);

    form.appendChild(el('p', 'chat-f-note', s.incl));
    var note = el('p', 'chat-f-err');
    note.setAttribute('role', 'alert');
    note.hidden = true;
    form.appendChild(note);
    var btn = el('button', 'chat-f-send', lab[8]);
    btn.type = 'submit';
    form.appendChild(btn);

    form.addEventListener('click', function (e) { e.stopPropagation(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = !first.value.trim() ? first : (!email.value.trim() || !email.checkValidity()) ? email : !box.checked ? box : null;
      if (bad) {
        note.textContent = bad === email ? ui('email') : bad === box ? ui('tick') : (ui('fill') + ' ' + lab[0]);
        note.hidden = false;
        bad.focus();
        return;
      }
      note.hidden = true;
      btn.disabled = true;
      spec.sid = spec.sid || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
      save();

      var body = new URLSearchParams();
      body.set('form-name', 'offerte-aanvraag');
      body.set('bot-field', '');
      body.set('subject', 'Nieuwe offerteaanvraag via de chat — DRP BuildLab');
      body.set('submission-id', spec.sid);
      body.set('bron', 'chat'); // /api/form also hands chat leads to the n8n lead pipeline
      body.set('voornaam', first.value.trim());
      body.set('email', email.value.trim());
      if (phone.value.trim()) body.set('telefoon', phone.value.trim());
      if (company.value.trim()) body.set('bedrijf', company.value.trim());
      if (f.last_name) body.set('achternaam', f.last_name);
      if (f.website) body.set('website', f.website);
      body.set('dienst', DIENST[spec.service] || DIENST.undecided);
      var ref = partnerCode();
      if (ref) body.set('ref', ref);
      body.set('bericht', bericht(spec, msg.value.trim()));
      body.set('toestemming', 'ja');

      var post = function (url) {
        return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
          .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); });
      };
      anyOf([post(location.pathname), post('/api/form')])
        .then(function () {
          spec.sent = true;
          save();
          push({ event: 'chat_lead' });
          push({ event: 'demo_request', demo_service: spec.service, demo_form: 'chat' });
          var done = el('div', 'chat-msg bot chat-sent', ui('sent') || '✓');
          done.setAttribute('role', 'status');
          form.parentNode.replaceChild(done, form);
          scrollBottom();
        })
        .catch(function () {
          btn.disabled = false;
          note.textContent = ui('failed') || s.err;
          note.hidden = false;
        });
    });

    msgsEl.appendChild(form);
    scrollBottom();
    return form;
  }

  /* Promise.any, for browsers that lack it. */
  function anyOf(ps) {
    return new Promise(function (resolve, reject) {
      var left = ps.length;
      ps.forEach(function (p) { p.then(resolve, function () { if (--left === 0) reject(new Error('all failed')); }); });
    });
  }

  function partnerCode() {
    try {
      var v = JSON.parse(localStorage.getItem('drp_ref') || 'null');
      return v && v.code && /^[A-Za-z0-9][A-Za-z0-9_-]{1,31}$/.test(v.code) ? v.code : '';
    } catch (e) { return ''; }
  }

  /* What the team reads: where it came from, the assistant's summary, the
     visitor's own note and the conversation itself (the form says so). */
  function bericht(spec, extra) {
    var lines = ['Via de chatassistent, op ' + location.pathname + ' (taal: ' + lang + ').'];
    if (spec.summary) lines.push('Samenvatting van de assistent:\n' + spec.summary);
    if (extra) lines.push('Bericht van de bezoeker:\n' + extra);
    var convo = state.msgs
      .filter(function (m) { return m.content; })
      .slice(-16)
      .map(function (m) { return (m.role === 'user' ? 'Bezoeker: ' : 'Assistent: ') + m.content.slice(0, 600); })
      .join('\n');
    if (convo) lines.push('Gesprek:\n' + convo);
    return lines.join('\n\n').slice(0, 4800);
  }

  /* ── Open / close ── */
  function open(restored) {
    opened = true;
    state.open = true;
    save();
    hideTeaser();
    document.body.classList.add('chat-panel-open');
    toggle.setAttribute('aria-expanded', 'true');
    badge(false);
    if (restored !== true) push({ event: 'chat_open' });
    else return scrollBottom(); // carried over from the last page: no focus grab
    setTimeout(function () { input.focus(); }, 50);
    scrollBottom();
  }
  function close() {
    opened = false;
    state.open = false;
    save();
    document.body.classList.remove('chat-panel-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  /* ── Send ── */
  function submit() {
    var text = input.value.trim();
    if (!text || busy) return;
    input.value = '';
    autoResize();
    chipsEl.innerHTML = '';
    send(text);
  }

  function send(text) {
    addBubble('user', text);
    state.msgs.push({ role: 'user', content: text });
    save();
    push({ event: 'chat_message', chat_turn: state.msgs.filter(function (m) { return m.role === 'user'; }).length });
    setBusy(true);

    var typing = addTyping();
    var botEl = null;
    var botTxt = '';
    var formSpec = null;
    var failed = false;

    var payload = {
      messages: state.msgs.map(function (m) { return { role: m.role, content: m.content }; }),
      page: { path: location.pathname, title: document.title, lang: document.documentElement.lang || lang },
      lead: leadState(),
    };

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        if (!res.ok || !res.body) throw new Error('status ' + res.status);
        var reader = res.body.getReader();
        var dec = new TextDecoder();
        var buf = '';
        function pump() {
          return reader.read().then(function (chunk) {
            if (chunk.done) return;
            buf += dec.decode(chunk.value, { stream: true });
            var lines = buf.split('\n');
            buf = lines.pop();
            lines.forEach(function (line) {
              if (line.indexOf('data: ') !== 0) return;
              var evt;
              try { evt = JSON.parse(line.slice(6)); } catch (e) { return; }
              if (evt.type === 'delta' && evt.text) {
                if (!botEl) { typing.remove(); botEl = addBubble('bot', ''); }
                botTxt += evt.text;
                botEl.innerHTML = renderMd(botTxt);
                scrollBottom();
              } else if (evt.type === 'form') {
                formSpec = { service: evt.service, summary: evt.summary, fields: evt.fields || {} };
              } else if (evt.type === 'error') {
                failed = true;
              }
            });
            return pump();
          });
        }
        return pump();
      })
      .catch(function () { failed = true; })
      .then(function () {
        if (typing.parentNode) typing.remove();
        if (botTxt || formSpec) {
          var m = { role: 'assistant', content: botTxt };
          if (formSpec) m.form = formSpec;
          state.msgs.push(m);
          save();
          if (formSpec) { addForm(m); push({ event: 'chat_form_shown', demo_service: formSpec.service }); }
        }
        if (failed) {
          addBubble('error', s.err);
          /* A question with no answer is taken back out, so the next one
             does not arrive as two questions in a row. */
          if (!botTxt && !formSpec) { state.msgs.pop(); save(); }
        }
        setBusy(false);
        scrollBottom();
      });
  }

  /* ── Teaser: one gentle nudge per visit ──
     After 25 seconds on a page, if the chat was never opened this visit, the
     cookie banner is not up and the visitor is not on the contact page
     (which has its own form). Gone after 12 seconds, or at a tap. */
  function showTeaser() {
    if (state.teased || state.msgs.length || opened) return;
    if (/\/contact\/?$/.test(location.pathname)) return;
    var banner = document.querySelector('.ccb');
    if (banner && banner.offsetParent !== null) { setTimeout(showTeaser, 8000); return; }
    if (document.body.classList.contains('menu-open')) return;
    state.teased = true;
    save();
    teaser.hidden = false;
    badge(true);
    setTimeout(hideTeaser, 12000);
  }
  function hideTeaser() { teaser.hidden = true; }

  /* ── Events ── */
  toggle.addEventListener('click', function (e) { e.stopPropagation(); if (opened) close(); else open(); });
  closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); toggle.focus(); });
  resetBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (busy) return;
    state.msgs = [];
    save();
    renderAll();
    input.focus();
  });
  teaserBtn.addEventListener('click', function (e) { e.stopPropagation(); open(); });
  teaserX.addEventListener('click', function (e) { e.stopPropagation(); hideTeaser(); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
  });
  input.addEventListener('input', autoResize);
  sendBtn.addEventListener('click', function (e) { e.stopPropagation(); submit(); });

  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!opened) return;
    if (panel.contains(e.target) || toggle.contains(e.target) || teaser.contains(e.target)) return;
    if (!document.body.contains(e.target)) return; // a form card that was just replaced
    close();
  });

  /* ── Helpers ── */
  function setBusy(on) {
    busy = on;
    input.disabled = on;
    sendBtn.disabled = on;
    resetBtn.disabled = on;
    if (!on && opened) input.focus();
  }

  /* Markdown subset to safe HTML (bot messages only): paragraphs, "- "
     lists, **bold** and [links](url). Links go to this site, https, mailto:
     or tel: only; outside links open in a new tab. */
  function renderMd(raw) {
    var html = [];
    var inUl = false;
    raw.split('\n').forEach(function (line) {
      var li = line.match(/^\s*[-*•]\s+(.+)/);
      if (li) {
        if (!inUl) { html.push('<ul>'); inUl = true; }
        html.push('<li>' + inline(li[1]) + '</li>');
      } else {
        if (inUl) { html.push('</ul>'); inUl = false; }
        if (line.trim()) html.push('<p>' + inline(line.trim()) + '</p>');
      }
    });
    if (inUl) html.push('</ul>');
    return html.join('');
  }

  function esc(t) {
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function inline(t) {
    var out = '';
    var re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    var last = 0;
    var m;
    while ((m = re.exec(t))) {
      out += bold(esc(t.slice(last, m.index)));
      var href = safeHref(m[2]);
      if (href) {
        var ext = /^https?:/i.test(href) && href.indexOf(location.origin) !== 0;
        out += '<a href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + bold(esc(m[1])) + '</a>';
      } else {
        out += bold(esc(m[1]));
      }
      last = re.lastIndex;
    }
    return out + bold(esc(t.slice(last)));
  }

  function bold(t) { return t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }

  function safeHref(h) {
    if (/^\/(?!\/)/.test(h)) return h;
    if (/^(mailto:|tel:)/i.test(h)) return h;
    if (/^https:\/\//i.test(h)) return h;
    return '';
  }

  function scrollBottom() { msgsEl.scrollTop = msgsEl.scrollHeight; }
  function badge(on) { badgeEl.classList.toggle('on', on); }
  function autoResize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 90) + 'px'; }

  /* ── Start ── */
  renderAll();
  if (state.open && window.matchMedia('(min-width: 481px)').matches) open(true);
  else setTimeout(showTeaser, 25000);
}());
