/* ==========================================================================
   Интерактивная логика сайта «История в лицах: Герои греко-персидских войн»
   ========================================================================== */

(function () {
  'use strict';

  const state = {
    heroId: 'leonidas',
    tacticalStep: 0,
    autoPlayTimer: null,
    arsenalTab: 'hoplite',
    timelineEventId: '480-thermopylae',
    quizIndex: 0,
    quizAnswers: [],
    quizFinished: false
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  function getHero() {
    return HEROES.find((h) => h.id === state.heroId) || HEROES[0];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- Переключатель героев ----------

  function renderHeroSwitcher() {
    const container = $('#heroSwitcher');
    container.innerHTML = HEROES.map((hero) => {
      const active = hero.id === state.heroId;
      return `
        <button
          type="button"
          class="hero-card-btn ${active ? 'is-active' : ''}"
          data-hero-id="${hero.id}"
          role="tab"
          aria-selected="${active}"
        >
          <div class="hero-card-thumb">
            <img src="${hero.image}" alt="${escapeHtml(hero.imageAlt)}" loading="eager">
          </div>
          <div class="hero-card-body">
            <span class="hero-card-role">${escapeHtml(hero.roleTag)}</span>
            <span class="hero-card-name">${escapeHtml(hero.name)}</span>
            <span class="hero-card-epithet">${escapeHtml(hero.epithet)}</span>
          </div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('.hero-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectHero(btn.dataset.heroId);
      });
    });

    const footerLinks = $('#footerHeroLinks');
    footerLinks.innerHTML = HEROES.map(
      (hero) => `
        <button type="button" class="footer-hero-link" data-hero-id="${hero.id}">
          ${escapeHtml(hero.shortName)}
        </button>
      `
    ).join('');

    footerLinks.querySelectorAll('.footer-hero-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectHero(btn.dataset.heroId);
        document.getElementById('story').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function selectHero(heroId, options = { updateHash: true }) {
    if (!HEROES.some((h) => h.id === heroId)) return;

    stopAutoPlay();

    state.heroId = heroId;
    const hero = getHero();

    state.tacticalStep = 0;
    state.timelineEventId = hero.timelineHighlight;
    state.quizIndex = 0;
    state.quizAnswers = [];
    state.quizFinished = false;

    if (options.updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#${heroId}`);
    }

    renderHeroSwitcher();
    renderDossier();
    renderTactics();
    renderTimeline();
    renderQuiz();
  }

  // ---------- Досье героя ----------

  function renderDossier() {
    const hero = getHero();

    const img = $('#heroImage');
    img.src = hero.image;
    img.alt = hero.imageAlt;

    $('#heroRoleBadge').textContent = hero.roleTag;
    $('#heroCaption').textContent = hero.imageCaption;
    $('#heroYears').textContent = hero.years;

    $('#heroPassport').innerHTML = `
      <div class="passport-row"><dt>Полис:</dt><dd>${escapeHtml(hero.polis)}</dd></div>
      <div class="passport-row"><dt>Событие:</dt><dd>${escapeHtml(hero.battle)}</dd></div>
      <div class="passport-row"><dt>Дата:</dt><dd>${escapeHtml(hero.battleDate)}</dd></div>
      <div class="passport-row"><dt>Противник:</dt><dd>${escapeHtml(hero.enemy)}</dd></div>
      <div class="passport-row"><dt>Силы сторон:</dt><dd>${escapeHtml(hero.forces)}</dd></div>
    `;

    $('#heroBattleDate').textContent = hero.battleDate;
    $('#heroPolisPill').textContent = `Полис: ${hero.polis}`;
    $('#heroName').textContent = hero.name;
    $('#heroEpithet').textContent = hero.epithet;
    $('#heroLead').textContent = hero.lead;

    const chaptersEl = $('#heroChapters');
    chaptersEl.innerHTML = hero.chapters
      .map(
        (ch) => `
          <div class="chapter-card">
            <span class="chapter-tag">${escapeHtml(ch.tag)}</span>
            <h3 class="chapter-title">${escapeHtml(ch.title)}</h3>
            <p class="chapter-text">${escapeHtml(ch.text)}</p>
          </div>
        `
      )
      .join('');

    $('#heroQuoteText').textContent = hero.quote.text;
    $('#heroQuoteGreek').textContent = hero.quote.greek;
    $('#heroQuoteTranslit').textContent = `— ${hero.quote.translit}`;
    $('#heroQuoteContext').textContent = hero.quote.context;

    $('#heroBonusTitle').textContent = hero.bonusFact.title;
    $('#heroBonusText').textContent = hero.bonusFact.text;

    const dossierContent = document.querySelector('.dossier-content');
    dossierContent.classList.remove('fade-swap');
    void dossierContent.offsetWidth;
    dossierContent.classList.add('fade-swap');
  }

  // ---------- Тактические SVG-схемы ----------

  function renderTactics() {
    const hero = getHero();
    const step = hero.tacticalSteps[state.tacticalStep] || hero.tacticalSteps[0];

    $('#tacticsTitle').textContent = `${hero.battle}: схема шаг за шагом`;

    const nav = $('#tacticsStepsNav');
    nav.innerHTML = hero.tacticalSteps
      .map(
        (item, idx) => `
          <button
            type="button"
            class="step-tab-btn ${idx === state.tacticalStep ? 'is-active' : ''}"
            data-step-index="${idx}"
            role="tab"
            aria-selected="${idx === state.tacticalStep}"
          >
            <span class="step-tab-num">${idx + 1}</span>
            <span class="step-tab-label">${escapeHtml(item.label)}</span>
          </button>
        `
      )
      .join('');

    nav.querySelectorAll('.step-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoPlay();
        state.tacticalStep = Number(btn.dataset.stepIndex);
        renderTactics();
      });
    });

    $('#tacticsStat').textContent = step.accentStat;
    $('#tacticsStepTitle').textContent = step.title;
    $('#tacticsStepDesc').textContent = step.description;

    const { svg, legend } = buildBattleSvg(hero.id, state.tacticalStep);
    $('#battleSvgContainer').innerHTML = svg;
    $('#tacticsLegend').innerHTML = legend
      .map(
        (item) => `
          <span class="legend-item">
            <span class="legend-swatch" style="background:${item.color}"></span>
            ${escapeHtml(item.label)}
          </span>
        `
      )
      .join('');
  }

  function buildBattleSvg(heroId, step) {
    if (heroId === 'leonidas') return buildThermopylaeSvg(step);
    if (heroId === 'miltiades') return buildMarathonSvg(step);
    if (heroId === 'themistocles') return buildSalamisSvg(step);
    return buildPheidippidesSvg(step);
  }

  function svgDefsCommon() {
    return `
      <defs>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#193a52"/>
          <stop offset="100%" stop-color="#0f2536"/>
        </linearGradient>
        <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3c372b"/>
          <stop offset="100%" stop-color="#27241c"/>
        </linearGradient>
        <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#524938"/>
          <stop offset="100%" stop-color="#332e24"/>
        </linearGradient>
        <marker id="arrowRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#d94f38"/>
        </marker>
        <marker id="arrowGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#e5b860"/>
        </marker>
        <marker id="arrowLight" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#dbe6f0"/>
        </marker>
      </defs>
    `;
  }

  function svgCompass(x, y) {
    return `
      <g transform="translate(${x}, ${y})" opacity="0.72">
        <circle cx="0" cy="0" r="18" fill="rgba(14,21,28,0.6)" stroke="#d7b26d" stroke-width="1"/>
        <path d="M0 -13 L3.5 -2 L0 -5 L-3.5 -2 Z" fill="#d7b26d"/>
        <path d="M0 13 L3.5 2 L0 5 L-3.5 2 Z" fill="#8c9baa"/>
        <text x="0" y="-22" text-anchor="middle" fill="#d7b26d" font-size="10" font-weight="700" font-family="Manrope, sans-serif">С</text>
      </g>
    `;
  }

  function buildThermopylaeSvg(step) {
    const svg = `
      <svg viewBox="0 0 720 420" role="img" aria-label="Схема Фермопильского сражения">
        ${svgDefsCommon()}
        <rect width="720" height="420" fill="url(#landGrad)"/>
        <path d="M465 0 C455 75, 430 140, 420 205 C415 255, 455 315, 495 420 L720 420 L720 0 Z" fill="url(#seaGrad)"/>
        <g stroke="#4b84a8" stroke-width="1.3" opacity="0.35" fill="none">
          <path d="M515 70 q14 -6 28 0 t28 0 t28 0"/>
          <path d="M485 155 q14 -6 28 0 t28 0 t28 0"/>
          <path d="M525 255 q14 -6 28 0 t28 0 t28 0"/>
          <path d="M555 345 q14 -6 28 0 t28 0 t28 0"/>
        </g>

        <path d="M0 0 L315 0 C325 70, 345 140, 355 205 C345 270, 305 345, 290 420 L0 420 Z" fill="url(#hillGrad)"/>
        <path d="M0 30 C120 45, 235 90, 265 185 C280 245, 240 330, 175 420 L0 420 Z" fill="#433b2d" opacity="0.75"/>
        <path d="M0 95 C95 110, 170 155, 190 220 C200 280, 145 340, 85 420 L0 420 Z" fill="#322c22" opacity="0.75"/>

        <text x="112" y="55" fill="#d9ccb4" font-size="14" font-weight="700" font-family="Manrope, sans-serif">Гора Каллидром</text>
        <text x="112" y="73" fill="#a89c86" font-size="11" font-family="Manrope, sans-serif">(крутые неприступные скалы)</text>
        <text x="585" y="120" text-anchor="middle" fill="#9bc7e3" font-size="15" font-weight="700" font-family="Manrope, sans-serif">Малийский залив</text>
        <text x="585" y="139" text-anchor="middle" fill="#6d9bb8" font-size="11" font-family="Manrope, sans-serif">(Эгейское море)</text>

        <rect x="352" y="196" width="72" height="8" rx="2" fill="#b8a88b" stroke="#221e17" stroke-width="1"/>
        <text x="388" y="188" text-anchor="middle" fill="#f3e9d4" font-size="11" font-weight="700" font-family="Manrope, sans-serif">Фермопильский проход</text>

        <g>
          <rect x="336" y="34" width="110" height="32" rx="6" fill="#d69c3a" stroke="#fff2cf" stroke-width="1.2"/>
          <text x="391" y="55" text-anchor="middle" fill="#1e170b" font-size="12" font-weight="800" font-family="Manrope, sans-serif">Армия Ксеркса</text>
          <rect x="346" y="74" width="90" height="24" rx="5" fill="#c0842b" opacity="0.9"/>
          <text x="391" y="90" text-anchor="middle" fill="#1e170b" font-size="10.5" font-weight="700" font-family="Manrope, sans-serif">«Бессмертные»</text>
        </g>

        ${
          step < 3
            ? `
          <g>
            <rect x="354" y="212" width="68" height="24" rx="5" fill="#c73f29" stroke="#ffded6" stroke-width="1.4"/>
            <text x="388" y="228" text-anchor="middle" fill="#fffaf5" font-size="11" font-weight="800" font-family="Manrope, sans-serif">Леонид I</text>
            <rect x="348" y="244" width="80" height="22" rx="5" fill="#9c3221" opacity="0.92"/>
            <text x="388" y="259" text-anchor="middle" fill="#fde9e4" font-size="10.5" font-weight="600" font-family="Manrope, sans-serif">Союзники (~7 000)</text>
          </g>
        `
            : `
          <g>
            <circle cx="388" cy="242" r="29" fill="rgba(199,63,41,0.28)" stroke="#ff8269" stroke-width="2" stroke-dasharray="5 3"/>
            <circle cx="388" cy="242" r="19" fill="#c73f29" stroke="#fff5ef" stroke-width="1.6"/>
            <text x="388" y="246" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="800" font-family="Manrope, sans-serif">300+</text>
            <line x1="418" y1="242" x2="446" y2="242" stroke="#ff8269" stroke-width="1.4" stroke-dasharray="3 3"/>
            <rect x="448" y="218" width="218" height="48" rx="8" fill="rgba(22,19,14,0.9)" stroke="#ff8269" stroke-width="1.1"/>
            <text x="557" y="238" text-anchor="middle" fill="#ffd9cf" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Последний рубеж</text>
            <text x="557" y="255" text-anchor="middle" fill="#d9ccb4" font-size="10" font-family="Manrope, sans-serif">Холм Колонос · спартанцы и феспийцы</text>
          </g>
        `
        }

        ${
          step === 1
            ? `
          <g>
            <path d="M372 104 L372 174" stroke="#e5b860" stroke-width="3.2" marker-end="url(#arrowGold)"/>
            <path d="M404 104 L404 174" stroke="#e5b860" stroke-width="3.2" marker-end="url(#arrowGold)"/>
            <path d="M362 192 Q350 176 364 162" fill="none" stroke="#ff7a61" stroke-width="2.2" stroke-dasharray="4 3"/>
            <path d="M414 192 Q426 176 412 162" fill="none" stroke="#ff7a61" stroke-width="2.2" stroke-dasharray="4 3"/>
            <rect x="462" y="182" width="212" height="52" rx="8" fill="rgba(20,30,40,0.88)" stroke="#d7b26d" stroke-width="1"/>
            <text x="568" y="203" text-anchor="middle" fill="#ffe7b8" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">2 дня атак отбиты</text>
            <text x="568" y="221" text-anchor="middle" fill="#c9d5e0" font-size="10.5" font-family="Manrope, sans-serif">Узкий строй сводит перевес к нулю</text>
          </g>
        `
            : ''
        }

        ${
          step >= 2
            ? `
          <g>
            <path d="M332 68 C255 95, 195 145, 200 225 C205 295, 265 340, 355 322" fill="none" stroke="#f0c15a" stroke-width="3.5" stroke-dasharray="9 6" marker-end="url(#arrowGold)"/>
            <rect x="38" y="218" width="150" height="48" rx="8" fill="rgba(22,19,14,0.88)" stroke="#f0c15a" stroke-width="1.2"/>
            <text x="113" y="238" text-anchor="middle" fill="#ffd982" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Тропа Анопея</text>
            <text x="113" y="254" text-anchor="middle" fill="#d9ccb4" font-size="10" font-family="Manrope, sans-serif">Предатель Эфиальт</text>
          </g>
        `
            : ''
        }

        ${
          step === 3
            ? `
          <g>
            <path d="M388 106 L388 205" stroke="#e5b860" stroke-width="3.2" marker-end="url(#arrowGold)"/>
            <path d="M366 320 L380 282" stroke="#e5b860" stroke-width="3.2" marker-end="url(#arrowGold)"/>
            <path d="M408 298 C425 342, 435 372, 452 400" fill="none" stroke="#dbe6f0" stroke-width="2.8" stroke-dasharray="6 4" marker-end="url(#arrowLight)"/>
            <rect x="466" y="346" width="218" height="44" rx="8" fill="rgba(20,30,40,0.9)" stroke="#9bc7e3" stroke-width="1"/>
            <text x="575" y="365" text-anchor="middle" fill="#e6f2fa" font-size="11" font-weight="700" font-family="Manrope, sans-serif">Отход союзников на юг</text>
            <text x="575" y="381" text-anchor="middle" fill="#a8c2d6" font-size="10" font-family="Manrope, sans-serif">Спасены для защиты Греции</text>
          </g>
        `
            : ''
        }

        ${svgCompass(674, 48)}
      </svg>
    `;

    return {
      svg,
      legend: [
        { color: '#c73f29', label: 'Спартанцы и союзники' },
        { color: '#d69c3a', label: 'Войско Ксеркса' },
        { color: '#f0c15a', label: 'Обходная тропа Анопея' }
      ]
    };
  }

  function buildMarathonSvg(step) {
    const svg = `
      <svg viewBox="0 0 720 420" role="img" aria-label="Схема Марафонской битвы">
        ${svgDefsCommon()}
        <rect width="720" height="420" fill="url(#landGrad)"/>
        <path d="M0 0 L135 0 C115 95, 110 215, 140 420 L0 420 Z" fill="url(#hillGrad)"/>
        <path d="M555 0 C535 120, 535 280, 575 420 L720 420 L720 0 Z" fill="url(#seaGrad)"/>

        <text x="64" y="42" text-anchor="middle" fill="#d9ccb4" font-size="13" font-weight="700" font-family="Manrope, sans-serif">Холмы</text>
        <text x="64" y="58" text-anchor="middle" fill="#a89c86" font-size="10.5" font-family="Manrope, sans-serif">лагерь греков</text>
        <text x="340" y="34" text-anchor="middle" fill="#dfd3bc" font-size="14" font-weight="700" font-family="Manrope, sans-serif">Марафонская равнина</text>
        <text x="642" y="46" text-anchor="middle" fill="#9bc7e3" font-size="13" font-weight="700" font-family="Manrope, sans-serif">Бухта Марафона</text>

        <g fill="#8c6230" stroke="#e5b860" stroke-width="1.2">
          <path d="M585 110 Q608 100 632 110 L624 120 L593 120 Z"/>
          <path d="M578 168 Q601 158 625 168 L617 178 L586 178 Z"/>
          <path d="M578 228 Q601 218 625 228 L617 238 L586 238 Z"/>
          <path d="M588 288 Q611 278 635 288 L627 298 L596 298 Z"/>
        </g>
        <text x="615" y="324" text-anchor="middle" fill="#9bc7e3" font-size="10.5" font-family="Manrope, sans-serif">Флот Дария I</text>

        ${
          step < 3
            ? `
          <g>
            <rect x="${step === 2 ? 360 : 415}" y="102" width="54" height="58" rx="5" fill="#c98f32" opacity="${step === 2 ? '0.45' : '0.95'}" stroke="#ffe6b0" stroke-width="1"/>
            <rect x="${step === 2 ? 335 : 415}" y="168" width="58" height="84" rx="5" fill="#dfa43b" stroke="#fff3d1" stroke-width="1.4"/>
            <rect x="${step === 2 ? 360 : 415}" y="260" width="54" height="58" rx="5" fill="#c98f32" opacity="${step === 2 ? '0.45' : '0.95'}" stroke="#ffe6b0" stroke-width="1"/>
            <text x="${step === 2 ? 364 : 444}" y="206" text-anchor="middle" fill="#1e1508" font-size="11.5" font-weight="800" font-family="Manrope, sans-serif">Персы</text>
            <text x="${step === 2 ? 364 : 444}" y="222" text-anchor="middle" fill="#3a280d" font-size="9.5" font-weight="700" font-family="Manrope, sans-serif">(~25 тыс.)</text>
          </g>
        `
            : `
          <g>
            <path d="M395 145 L555 122" stroke="#e5b860" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#arrowGold)"/>
            <path d="M395 210 L552 210" stroke="#e5b860" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#arrowGold)"/>
            <path d="M395 275 L558 292" stroke="#e5b860" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#arrowGold)"/>
            <rect x="385" y="178" width="136" height="44" rx="8" fill="rgba(22,19,14,0.88)" stroke="#e5b860" stroke-width="1"/>
            <text x="453" y="198" text-anchor="middle" fill="#ffe19e" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Бегство к судам</text>
            <text x="453" y="213" text-anchor="middle" fill="#d4c7af" font-size="10" font-family="Manrope, sans-serif">7 кораблей захвачено</text>
          </g>
        `
        }

        ${
          step === 0
            ? `
          <g>
            <rect x="172" y="96" width="46" height="62" rx="5" fill="#c73f29" stroke="#ffded6" stroke-width="1.4"/>
            <text x="195" y="131" text-anchor="middle" fill="#fff" font-size="10" font-weight="800" font-family="Manrope, sans-serif">Фланг</text>
            <rect x="200" y="168" width="18" height="84" rx="4" fill="#a83623" stroke="#ffded6" stroke-width="1.2"/>
            <rect x="172" y="262" width="46" height="62" rx="5" fill="#c73f29" stroke="#ffded6" stroke-width="1.4"/>
            <text x="195" y="297" text-anchor="middle" fill="#fff" font-size="10" font-weight="800" font-family="Manrope, sans-serif">Фланг</text>
            <text x="150" y="214" text-anchor="end" fill="#ffd9cf" font-size="11" font-weight="700" font-family="Manrope, sans-serif">Тонкий центр</text>
          </g>
        `
            : ''
        }

        ${
          step === 1
            ? `
          <g>
            <rect x="255" y="98" width="46" height="60" rx="5" fill="#c73f29" stroke="#ffded6" stroke-width="1.4"/>
            <rect x="283" y="168" width="18" height="84" rx="4" fill="#a83623" stroke="#ffded6" stroke-width="1.2"/>
            <rect x="255" y="262" width="46" height="60" rx="5" fill="#c73f29" stroke="#ffded6" stroke-width="1.4"/>
            <path d="M188 128 L244 128" stroke="#d94f38" stroke-width="3.2" marker-end="url(#arrowRed)"/>
            <path d="M210 210 L272 210" stroke="#d94f38" stroke-width="3.2" marker-end="url(#arrowRed)"/>
            <path d="M188 292 L244 292" stroke="#d94f38" stroke-width="3.2" marker-end="url(#arrowRed)"/>
            <path d="M412 135 Q358 102 315 135" fill="none" stroke="#f0c15a" stroke-width="1.6" stroke-dasharray="4 4"/>
            <path d="M412 285 Q358 252 315 285" fill="none" stroke="#f0c15a" stroke-width="1.6" stroke-dasharray="4 4"/>
            <rect x="224" y="346" width="236" height="42" rx="8" fill="rgba(22,19,14,0.88)" stroke="#d94f38" stroke-width="1"/>
            <text x="342" y="365" text-anchor="middle" fill="#ffd9cf" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Атака гоплитов бегом!</text>
            <text x="342" y="380" text-anchor="middle" fill="#c9c0b1" font-size="10" font-family="Manrope, sans-serif">Быстрый выход из-под обстрела лучников</text>
          </g>
        `
            : ''
        }

        ${
          step === 2
            ? `
          <g>
            <rect x="292" y="170" width="18" height="80" rx="4" fill="#a83623" stroke="#ffded6" stroke-width="1.2"/>
            <path d="M270 112 C345 86, 430 115, 412 178" fill="none" stroke="#d94f38" stroke-width="4.2" marker-end="url(#arrowRed)"/>
            <path d="M270 308 C345 334, 430 305, 412 242" fill="none" stroke="#d94f38" stroke-width="4.2" marker-end="url(#arrowRed)"/>
            <rect x="220" y="348" width="262" height="42" rx="8" fill="rgba(22,19,14,0.9)" stroke="#d94f38" stroke-width="1.2"/>
            <text x="351" y="367" text-anchor="middle" fill="#ffd9cf" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Двойной охват «клещами»</text>
            <text x="351" y="382" text-anchor="middle" fill="#d4c7af" font-size="10" font-family="Manrope, sans-serif">Сильные фланги замыкают кольцо вокруг персов</text>
          </g>
        `
            : ''
        }

        ${
          step === 3
            ? `
          <g>
            <rect x="280" y="176" width="54" height="68" rx="6" fill="#c73f29" stroke="#ffded6" stroke-width="1.4"/>
            <text x="307" y="214" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-family="Manrope, sans-serif">Победа</text>
            <path d="M275 236 C210 285, 130 325, 44 358" fill="none" stroke="#ff7a61" stroke-width="3.6" stroke-dasharray="8 5" marker-end="url(#arrowRed)"/>
            <rect x="26" y="366" width="256" height="36" rx="8" fill="rgba(22,19,14,0.9)" stroke="#ff7a61" stroke-width="1.1"/>
            <text x="154" y="389" text-anchor="middle" fill="#ffd9cf" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">← Срочный марш 42 км на защиту Афин</text>
          </g>
        `
            : ''
        }

        ${svgCompass(674, 376)}
      </svg>
    `;

    return {
      svg,
      legend: [
        { color: '#c73f29', label: 'Фаланга Мильтиада (Афины и Платеи)' },
        { color: '#dfa43b', label: 'Армия и флот Дария I' }
      ]
    };
  }

  function buildSalamisSvg(step) {
    const svg = `
      <svg viewBox="0 0 720 420" role="img" aria-label="Схема Саламинского сражения">
        ${svgDefsCommon()}
        <rect width="720" height="420" fill="url(#seaGrad)"/>
        <g stroke="#4a82a6" stroke-width="1.2" opacity="0.28" fill="none">
          <path d="M240 165 q12 -5 24 0 t24 0"/>
          <path d="M405 245 q12 -5 24 0 t24 0"/>
          <path d="M495 330 q12 -5 24 0 t24 0"/>
        </g>

        <path d="M210 0 L720 0 L720 205 C645 190, 560 165, 490 120 C425 78, 330 78, 255 95 C235 60, 222 30, 210 0 Z" fill="url(#hillGrad)"/>
        <text x="540" y="42" text-anchor="middle" fill="#dfd3bc" font-size="14" font-weight="700" font-family="Manrope, sans-serif">Побережье Аттики</text>

        <g transform="translate(505, 86)">
          <circle cx="0" cy="0" r="10" fill="#e5b860" stroke="#fff6db" stroke-width="1.5"/>
          <text x="0" y="4" text-anchor="middle" fill="#1e1508" font-size="11" font-weight="800">★</text>
          <text x="16" y="4" fill="#ffe29c" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Трон Ксеркса</text>
        </g>

        <path d="M0 95 C75 110, 145 130, 195 155 C235 175, 290 198, 285 245 C275 290, 200 325, 165 420 L0 420 Z" fill="url(#landGrad)" stroke="#5b5240" stroke-width="1.5"/>
        <text x="118" y="258" text-anchor="middle" fill="#dfd3bc" font-size="15" font-weight="700" font-family="Manrope, sans-serif">Остров Саламин</text>
        <text x="118" y="276" text-anchor="middle" fill="#a89c86" font-size="10.5" font-family="Manrope, sans-serif">(укрытие эллинов)</text>

        <ellipse cx="445" cy="318" rx="34" ry="15" fill="#463f31" stroke="#6c624e" stroke-width="1"/>
        <text x="445" y="348" text-anchor="middle" fill="#9bc7e3" font-size="10.5" font-family="Manrope, sans-serif">о. Пситталея</text>

        <text x="410" y="162" text-anchor="middle" fill="#9bc7e3" font-size="12" font-weight="700" font-family="Manrope, sans-serif">Узкий Саламинский пролив</text>

        ${
          step <= 1
            ? `
          <g fill="#d94f38" stroke="#ffe1d9" stroke-width="1.2">
            <polygon points="240,145 268,153 240,161"/>
            <polygon points="262,170 290,178 262,186"/>
            <polygon points="295,198 323,206 295,214"/>
            <polygon points="300,232 328,240 300,248"/>
          </g>
          <text x="275" y="268" text-anchor="middle" fill="#ffd9cf" font-size="11" font-weight="700" font-family="Manrope, sans-serif">Греческие триеры</text>
        `
            : `
          <g fill="#d94f38" stroke="#ffe1d9" stroke-width="1.3">
            <polygon points="315,152 349,162 315,172"/>
            <polygon points="342,184 376,194 342,204"/>
            <polygon points="335,220 369,230 335,240"/>
            <polygon points="308,252 342,262 308,272"/>
          </g>
          <path d="M262 155 L306 160" stroke="#ff7a61" stroke-width="2.6" marker-end="url(#arrowRed)"/>
          <path d="M292 195 L332 195" stroke="#ff7a61" stroke-width="2.6" marker-end="url(#arrowRed)"/>
          <path d="M286 238 L325 234" stroke="#ff7a61" stroke-width="2.6" marker-end="url(#arrowRed)"/>
        `
        }

        ${
          step === 0
            ? `
          <g>
            <path d="M272 146 C340 116, 420 98, 488 90" fill="none" stroke="#dbe6f0" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arrowLight)"/>
            <rect x="208" y="356" width="248" height="44" rx="8" fill="rgba(16,25,35,0.92)" stroke="#dbe6f0" stroke-width="1"/>
            <text x="332" y="375" text-anchor="middle" fill="#f2f7fc" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Тайное письмо раба Сикинна</text>
            <text x="332" y="391" text-anchor="middle" fill="#a8c2d6" font-size="10" font-family="Manrope, sans-serif">Ложная весть о «паническом бегстве» греков</text>
          </g>
          <g fill="#dfa43b" stroke="#fff3d1" stroke-width="1.1">
            <rect x="545" y="230" width="38" height="14" rx="5"/>
            <rect x="595" y="248" width="38" height="14" rx="5"/>
            <rect x="555" y="272" width="38" height="14" rx="5"/>
            <rect x="605" y="286" width="38" height="14" rx="5"/>
          </g>
        `
            : ''
        }

        ${
          step === 1
            ? `
          <g fill="#dfa43b" stroke="#fff3d1" stroke-width="1.1">
            <rect x="408" y="160" width="40" height="14" rx="5" transform="rotate(-14 428 167)"/>
            <rect x="456" y="176" width="40" height="14" rx="5" transform="rotate(-14 476 183)"/>
            <rect x="415" y="196" width="40" height="14" rx="5" transform="rotate(-8 435 203)"/>
            <rect x="466" y="214" width="40" height="14" rx="5" transform="rotate(-8 486 221)"/>
            <rect x="424" y="238" width="40" height="14" rx="5"/>
            <rect x="478" y="252" width="40" height="14" rx="5"/>
          </g>
          <path d="M595 275 C555 255, 530 232, 512 222" fill="none" stroke="#e5b860" stroke-width="3.2" marker-end="url(#arrowGold)"/>
          <path d="M565 215 C535 198, 515 188, 502 184" fill="none" stroke="#e5b860" stroke-width="3.2" marker-end="url(#arrowGold)"/>
        `
            : ''
        }

        ${
          step === 2
            ? `
          <g fill="#dfa43b" stroke="#fff3d1" stroke-width="1.1">
            <rect x="392" y="158" width="40" height="14" rx="5" transform="rotate(24 412 165)"/>
            <rect x="435" y="172" width="40" height="14" rx="5" transform="rotate(-30 455 179)"/>
            <rect x="405" y="202" width="40" height="14" rx="5" transform="rotate(-18 425 209)"/>
            <rect x="452" y="216" width="40" height="14" rx="5" transform="rotate(35 472 223)"/>
            <rect x="414" y="242" width="40" height="14" rx="5" transform="rotate(15 434 249)"/>
          </g>
          <g stroke="#ffeb99" stroke-width="2">
            <circle cx="388" cy="166" r="6" fill="#ff7a61"/>
            <circle cx="400" cy="204" r="6" fill="#ff7a61"/>
            <circle cx="395" cy="236" r="6" fill="#ff7a61"/>
          </g>
        `
            : ''
        }

        ${
          step === 3
            ? `
          <g fill="#c98f32" opacity="0.72" stroke="#ffe19e" stroke-width="1">
            <rect x="485" y="220" width="38" height="13" rx="5" transform="rotate(22 504 226)"/>
            <rect x="545" y="252" width="38" height="13" rx="5" transform="rotate(28 564 258)"/>
            <rect x="515" y="285" width="38" height="13" rx="5" transform="rotate(14 534 291)"/>
          </g>
          <path d="M430 198 L560 245" stroke="#e5b860" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#arrowGold)"/>
          <path d="M415 240 L542 295" stroke="#e5b860" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#arrowGold)"/>
          <rect x="445" y="362" width="246" height="38" rx="8" fill="rgba(16,25,35,0.92)" stroke="#e5b860" stroke-width="1.2"/>
          <text x="568" y="386" text-anchor="middle" fill="#ffe29c" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">Персы потеряли господство на море</text>
        `
            : ''
        }

        ${svgCompass(48, 48)}
      </svg>
    `;

    return {
      svg,
      legend: [
        { color: '#d94f38', label: 'Греческие триеры Фемистокла' },
        { color: '#dfa43b', label: 'Флот персидского царя Ксеркса' }
      ]
    };
  }

  function buildPheidippidesSvg(step) {
    const svg = `
      <svg viewBox="0 0 720 420" role="img" aria-label="Карта маршрутов скорохода Фидиппида">
        ${svgDefsCommon()}
        <rect width="720" height="420" fill="url(#seaGrad)"/>

        <path d="M0 0 L470 0 C510 50, 560 95, 588 155 C555 182, 510 218, 468 232 C440 205, 398 188, 355 188 C365 235, 390 292, 355 348 C312 392, 240 405, 165 390 C110 365, 68 310, 40 235 L0 210 Z" fill="url(#landGrad)" stroke="#625742" stroke-width="1.6"/>
        <g fill="none" stroke="#6f634c" stroke-width="1.6" opacity="0.65">
          <path d="M180 250 L200 225 L220 250"/>
          <path d="M235 280 L255 255 L275 280"/>
          <path d="M285 210 L305 185 L325 210"/>
          <path d="M445 125 L462 105 L479 125"/>
        </g>

        <text x="615" y="285" text-anchor="middle" fill="#8cbcd9" font-size="13.5" font-weight="700" font-family="Manrope, sans-serif">Эгейское море</text>
        <text x="155" y="340" text-anchor="middle" fill="#a89c86" font-size="11.5" font-family="Manrope, sans-serif">Пелопоннес</text>

        <path
          d="M465 178 C395 152, 342 158, 305 198 C265 240, 232 288, 222 330"
          fill="none"
          stroke="#e5b860"
          stroke-width="${step <= 1 ? '4' : '2.2'}"
          stroke-dasharray="9 6"
          opacity="${step <= 1 ? '1' : '0.45'}"
          marker-end="url(#arrowGold)"
        />
        ${
          step === 0
            ? `
          <rect x="196" y="114" width="186" height="44" rx="8" fill="rgba(22,19,14,0.9)" stroke="#e5b860" stroke-width="1.2"/>
          <text x="289" y="133" text-anchor="middle" fill="#ffe29c" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">~240 км за 2 дня</text>
          <text x="289" y="149" text-anchor="middle" fill="#d4c7af" font-size="10" font-family="Manrope, sans-serif">Забег за помощью (по Геродоту)</text>
        `
            : ''
        }

        ${
          step === 1
            ? `
          <path d="M236 332 C285 288, 358 228, 452 186" fill="none" stroke="#dbe6f0" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#arrowLight)"/>
          <rect x="34" y="280" width="166" height="52" rx="8" fill="rgba(18,27,36,0.92)" stroke="#dbe6f0" stroke-width="1"/>
          <text x="117" y="301" text-anchor="middle" fill="#f2f7fc" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif">☾ Ожидание полнолуния</text>
          <text x="117" y="319" text-anchor="middle" fill="#a8c2d6" font-size="10" font-family="Manrope, sans-serif">Спартанцы выйдут позже</text>
        `
            : ''
        }

        ${
          step >= 2
            ? `
          <circle cx="536" cy="118" r="24" fill="rgba(217,79,56,0.24)" stroke="#ff7a61" stroke-width="2" stroke-dasharray="5 3"/>
        `
            : ''
        }

        ${
          step === 3
            ? `
          <path d="M528 124 C508 142, 492 158, 476 172" fill="none" stroke="#ff6347" stroke-width="4.8" marker-end="url(#arrowRed)"/>
          <rect x="442" y="218" width="248" height="54" rx="10" fill="rgba(22,19,14,0.92)" stroke="#ff7a61" stroke-width="1.3"/>
          <text x="566" y="240" text-anchor="middle" fill="#ffd9cf" font-size="12" font-weight="800" font-family="Manrope, sans-serif">42 км: Марафон → Афины</text>
          <text x="566" y="259" text-anchor="middle" fill="#f5e6cf" font-size="11" font-style="italic" font-family="Cormorant Garamond, serif">«Радуйтесь, афиняне, мы победили!»</text>
        `
            : ''
        }

        <g transform="translate(220, 342)">
          <circle cx="0" cy="0" r="9" fill="#e5b860" stroke="#fff6db" stroke-width="2"/>
          <text x="15" y="5" fill="#fff3d1" font-size="13" font-weight="800" font-family="Manrope, sans-serif">Спарта</text>
        </g>

        <g transform="translate(468, 178)">
          <circle cx="0" cy="0" r="10" fill="#c73f29" stroke="#ffece8" stroke-width="2.2"/>
          <text x="-14" y="24" text-anchor="middle" fill="#fffaf5" font-size="13.5" font-weight="800" font-family="Manrope, sans-serif">Афины</text>
        </g>

        <g transform="translate(536, 118)">
          <circle cx="0" cy="0" r="9" fill="#d94f38" stroke="#ffece8" stroke-width="2"/>
          <text x="14" y="4" fill="#ffd9cf" font-size="13" font-weight="800" font-family="Manrope, sans-serif">Марафон</text>
        </g>

        ${svgCompass(670, 52)}
      </svg>
    `;

    return {
      svg,
      legend: [
        { color: '#e5b860', label: 'Забег Афины — Спарта (~240 км)' },
        { color: '#ff6347', label: 'Легендарный путь Марафон — Афины (42 км)' }
      ]
    };
  }

  function startAutoPlay() {
    stopAutoPlay();
    const btn = $('#autoPlayBtn');
    btn.textContent = '⏸ Пауза';
    state.autoPlayTimer = setInterval(() => {
      const hero = getHero();
      state.tacticalStep = (state.tacticalStep + 1) % hero.tacticalSteps.length;
      renderTactics();
    }, 3400);
  }

  function stopAutoPlay() {
    if (state.autoPlayTimer) {
      clearInterval(state.autoPlayTimer);
      state.autoPlayTimer = null;
    }
    const btn = $('#autoPlayBtn');
    if (btn) btn.textContent = '▶ Автопоказ';
  }

  // ---------- Военное искусство Эллады и Персии ----------

  function renderArsenal() {
    const panel = $('#arsenalPanel');
    const tab = state.arsenalTab;

    $$('.arsenal-tab').forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (tab === 'comparison') {
      const data = WARFARE_DATA.comparison;
      panel.innerHTML = `
        <div class="arsenal-intro">
          <h3>${escapeHtml(data.title)}</h3>
          <p>${escapeHtml(data.lead)}</p>
        </div>
        <div class="comparison-table-wrap">
          <table class="comparison-table">
            <thead>
              <tr>
                <th>Критерий</th>
                <th class="col-greece">Греческие полисы</th>
                <th class="col-persia">Персидская держава</th>
              </tr>
            </thead>
            <tbody>
              ${data.rows
                .map(
                  (row) => `
                    <tr>
                      <td class="comparison-aspect">${escapeHtml(row.aspect)}</td>
                      <td>${escapeHtml(row.greece)}</td>
                      <td>${escapeHtml(row.persia)}</td>
                    </tr>
                  `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      const data = WARFARE_DATA[tab];
      panel.innerHTML = `
        <div class="arsenal-intro">
          <h3>${escapeHtml(data.title)}</h3>
          <p>${escapeHtml(data.lead)}</p>
        </div>
        <div class="arsenal-cards">
          ${data.items
            .map(
              (item) => `
                <article class="arsenal-item-card">
                  <div class="arsenal-item-top">
                    <span class="arsenal-item-code">${escapeHtml(item.code)}</span>
                    <span class="arsenal-item-stat">${escapeHtml(item.stat)}</span>
                  </div>
                  <h4>${escapeHtml(item.name)}</h4>
                  <p>${escapeHtml(item.desc)}</p>
                </article>
              `
            )
            .join('')}
        </div>
      `;
    }
  }

  function renderGlossary() {
    const grid = $('#glossaryGrid');
    grid.innerHTML = WARFARE_DATA.glossary
      .map(
        (entry) => `
          <div class="glossary-card">
            <h4 class="glossary-term">${escapeHtml(entry.term)}</h4>
            <p class="glossary-def">${escapeHtml(entry.def)}</p>
          </div>
        `
      )
      .join('');
  }

  // ---------- Лента времени ----------

  function renderTimeline() {
    const hero = getHero();
    const track = $('#timelineTrack');

    track.innerHTML = TIMELINE_EVENTS.map((ev) => {
      const isHeroEvent = ev.id === hero.timelineHighlight;
      const isSelected = ev.id === state.timelineEventId;
      return `
        <button
          type="button"
          class="timeline-node ${isHeroEvent ? 'is-hero-event' : ''} ${isSelected ? 'is-selected' : ''}"
          data-event-id="${ev.id}"
          role="tab"
          aria-selected="${isSelected}"
        >
          ${isHeroEvent ? `<span class="timeline-hero-tag">${escapeHtml(hero.shortName)}</span>` : ''}
          <span class="timeline-year">${escapeHtml(ev.shortYear)}</span>
          <span class="timeline-title">${escapeHtml(ev.title)}</span>
        </button>
      `;
    }).join('');

    track.querySelectorAll('.timeline-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.timelineEventId = btn.dataset.eventId;
        renderTimeline();
      });
    });

    const activeEvent = TIMELINE_EVENTS.find((e) => e.id === state.timelineEventId) || TIMELINE_EVENTS[0];
    const linkedHero = activeEvent.heroId ? HEROES.find((h) => h.id === activeEvent.heroId) : null;

    const detail = $('#timelineDetail');
    detail.innerHTML = `
      <div class="timeline-detail-text">
        <div class="timeline-detail-meta">${escapeHtml(activeEvent.year)} · ${escapeHtml(activeEvent.location)}</div>
        <h3>${escapeHtml(activeEvent.title)}</h3>
        <p>${escapeHtml(activeEvent.summary)}</p>
      </div>
      ${
        linkedHero && linkedHero.id !== state.heroId
          ? `<button type="button" class="btn btn-secondary btn-sm" id="timelineJumpHeroBtn">Открыть досье: ${escapeHtml(linkedHero.shortName)} →</button>`
          : ''
      }
    `;

    const jumpBtn = $('#timelineJumpHeroBtn');
    if (jumpBtn && linkedHero) {
      jumpBtn.addEventListener('click', () => {
        selectHero(linkedHero.id);
        document.getElementById('story').scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  // ---------- Викторина ----------

  function renderQuiz() {
    const hero = getHero();
    $('#quizHeading').textContent = `Викторина: ${hero.name}`;

    const dots = $('#quizDots');
    dots.innerHTML = hero.quiz
      .map((_, idx) => {
        const ans = state.quizAnswers[idx];
        let cls = '';
        if (ans !== undefined) {
          cls = ans === hero.quiz[idx].correctIndex ? 'is-correct' : 'is-wrong';
        } else if (!state.quizFinished && idx === state.quizIndex) {
          cls = 'is-current';
        }
        return `<span class="quiz-dot ${cls}">${idx + 1}</span>`;
      })
      .join('');

    const body = $('#quizBody');

    if (state.quizFinished) {
      const correctCount = hero.quiz.reduce(
        (acc, q, idx) => acc + (state.quizAnswers[idx] === q.correctIndex ? 1 : 0),
        0
      );
      let rank = 'Новобранец Эллады';
      let note = 'Загляните в досье героя и схему сражения — и попробуйте пройти викторину ещё раз!';
      if (correctCount === hero.quiz.length) {
        rank = 'Стратег Эллады · 5 из 5';
        note = 'Безупречное знание истории греко-персидских войн! Попробуйте проверить себя и по другим героям.';
      } else if (correctCount >= 4) {
        rank = 'Командир фаланги';
        note = 'Отличный результат! Вы уверенно ориентируетесь в событиях и фактах эпохи.';
      } else if (correctCount >= 3) {
        rank = 'Смелый гоплит';
        note = 'Хороший результат! Ещё немного внимания к деталям — и вы станете настоящим знатоком античности.';
      }

      body.innerHTML = `
        <div class="quiz-result">
          <span class="quiz-rank-badge">${rank}</span>
          <h3 class="quiz-score">Верных ответов: ${correctCount} из ${hero.quiz.length}</h3>
          <p>${note}</p>
          <button type="button" class="btn btn-primary" id="quizRestartBtn">Пройти викторину заново</button>
        </div>
      `;

      $('#quizRestartBtn').addEventListener('click', () => {
        state.quizIndex = 0;
        state.quizAnswers = [];
        state.quizFinished = false;
        renderQuiz();
      });
      return;
    }

    const q = hero.quiz[state.quizIndex];
    const selected = state.quizAnswers[state.quizIndex];
    const answered = selected !== undefined;

    body.innerHTML = `
      <h3 class="quiz-question">${state.quizIndex + 1}. ${escapeHtml(q.question)}</h3>
      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => {
            let cls = '';
            if (answered) {
              if (idx === q.correctIndex) cls = 'is-correct';
              else if (idx === selected) cls = 'is-wrong';
            }
            return `
              <button
                type="button"
                class="quiz-option ${cls}"
                data-opt-idx="${idx}"
                ${answered ? 'disabled' : ''}
              >${escapeHtml(opt)}</button>
            `;
          })
          .join('')}
      </div>
      ${
        answered
          ? `
        <div class="quiz-feedback">
          <strong>${selected === q.correctIndex ? 'Верно!' : 'Не совсем так.'}</strong>
          ${escapeHtml(q.explanation)}
        </div>
        <div class="quiz-footer-row">
          <button type="button" class="btn btn-primary" id="quizNextBtn">
            ${state.quizIndex + 1 < hero.quiz.length ? 'Следующий вопрос →' : 'Посмотреть результат'}
          </button>
        </div>
      `
          : ''
      }
    `;

    if (!answered) {
      body.querySelectorAll('.quiz-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.quizAnswers[state.quizIndex] = Number(btn.dataset.optIdx);
          renderQuiz();
        });
      });
    } else {
      $('#quizNextBtn').addEventListener('click', () => {
        if (state.quizIndex + 1 < hero.quiz.length) {
          state.quizIndex += 1;
        } else {
          state.quizFinished = true;
        }
        renderQuiz();
      });
    }
  }

  // ---------- Привязка событий и старт ----------

  function bindGlobalControls() {
    $('#prevStepBtn').addEventListener('click', () => {
      stopAutoPlay();
      const total = getHero().tacticalSteps.length;
      state.tacticalStep = (state.tacticalStep - 1 + total) % total;
      renderTactics();
    });

    $('#nextStepBtn').addEventListener('click', () => {
      stopAutoPlay();
      const total = getHero().tacticalSteps.length;
      state.tacticalStep = (state.tacticalStep + 1) % total;
      renderTactics();
    });

    $('#autoPlayBtn').addEventListener('click', () => {
      if (state.autoPlayTimer) {
        stopAutoPlay();
      } else {
        startAutoPlay();
      }
    });

    $$('.arsenal-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        state.arsenalTab = tabBtn.dataset.tab;
        renderArsenal();
      });
    });
  }

  function init() {
    bindGlobalControls();
    renderArsenal();
    renderGlossary();

    const initialHash = window.location.hash.replace('#', '');
    const initialHero = HEROES.some((h) => h.id === initialHash) ? initialHash : HEROES[0].id;
    selectHero(initialHero, { updateHash: false });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
