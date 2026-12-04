/* ============================================================
   zia.js — Ask Zia (landing + conversation)
   Reference: https://datafabric.onslate.in/#/zia
   sample testing
   ============================================================ */

import { icon } from '../js/icons.js';

const HERO_ICON = 'images/zia/ask-zia-color.svg';

const SKILLS = [
  {
    id: 'viz',
    title: 'Create Visualisation',
    iconId: 'ZA-insights',
    prompts: [
      'What is the average Ad Spend by Campaign Name',
      'How do Conversions vary by User Device',
    ],
  },
  {
    id: 'actions',
    title: 'Actions',
    iconId: 'ZA-actions',
    prompts: [
      'Open the ROI Summary report',
      'Export the roi by campaign chart',
    ],
  },
  {
    id: 'slideshow',
    title: 'Slideshow',
    iconId: 'ZIA-slideshow',
    prompts: [
      'Create a presentation on campaign performance metrics',
      'Generate a slideshow highlighting ad spend and conversion trends',
    ],
  },
  {
    id: 'help',
    title: 'Help',
    iconId: 'ZIA-help',
    prompts: [
      'How do I create a dashboard ?',
      'How do I import data ?',
    ],
  },
];

const RECENTS = [
  "What's the average Profit % by Item Type in Image Sales Items?",
  'What might be driving November 2025 to have low total sales?',
  'Include Won Amount in the view',
  'What is my abandoned checkout rate over time?',
  'Show total Abandoned Checkout Amount by Created Date',
  'Plot the trend line for Sales CAD by Month and Year',
  'Average Sales cycle for Communcation',
  'List all reports',
  'show me the month and year wise sales',
  "What's the average transaction amount by card category?",
];

const MOCK_ANSWER = {
  lead: "Here's a summary based on your connected data:",
  items: [
    'I scanned the relevant assets in your catalog and warehouse.',
    'The metrics look within expected ranges for this period.',
    'Ask a follow-up to drill into any specific dataset.',
  ],
};

function skillCol({ id, title, iconId, prompts }) {
  return `
    <div class="zia-skill-col">
      <div class="zia-skill-head">
        <span class="zia-skill-icon zia-skill-icon--${id}">
          ${icon(iconId, { size: 16, cls: 'za-icon--multicolor' })}
        </span>
        <span class="zia-skill-title">${title}</span>
      </div>
      <div class="zia-skill-cards">
        ${prompts.map((prompt) => `
          <button type="button" class="zia-skill-card" data-zia-prompt="${escapeAttr(prompt)}">
            ${escapeHtml(prompt)}
          </button>
        `).join('')}
      </div>
    </div>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, '&quot;');
}

function promptBox() {
  return `
    <div class="zia-prompt">
      <div class="zia-prompt-gradient" aria-hidden="true">
        <span class="zia-prompt-gradient-bar"></span>
        ${icon('ZIA-red-border-gradient', { width: 17, height: 64, cls: 'zia-prompt-gradient-cap zia-prompt-gradient-cap--left za-icon--multicolor' })}
        ${icon('ZIA-blue-border-gradient', { width: 17, height: 64, cls: 'zia-prompt-gradient-cap zia-prompt-gradient-cap--right za-icon--multicolor' })}
      </div>
      <span class="zia-prompt-wand" aria-hidden="true">
        ${icon('ZA-wand', { width: 15, height: 16, cls: 'za-icon--multicolor' })}
      </span>
      <textarea id="ziaPromptInput" class="zia-prompt-input" rows="3"
                placeholder="Ask questions on your data and get analytical answers"></textarea>
      <div class="zia-prompt-actions">
        <button type="button" class="zia-prompt-mic" title="Voice input" aria-label="Voice input">
          ${icon('ZA-speak', { size: 16 })}
        </button>
        <span class="zia-prompt-divider" aria-hidden="true"></span>
        <button type="button" class="zia-prompt-send" id="ziaSendBtn" title="Send" aria-label="Send">
          ${icon('ZA-send', { width: 17, height: 16, cls: 'za-icon--multicolor' })}
        </button>
      </div>
    </div>`;
}

function userTurn(text) {
  return `
    <div class="zia-turn zia-turn--user">
      <div class="zia-bubble zia-bubble--user">${escapeHtml(text)}</div>
    </div>`;
}

function thinkingTurn() {
  return `
    <div class="zia-turn zia-turn--zia" data-zia-thinking>
      <img class="zia-turn-avatar" src="${HERO_ICON}" alt="" width="28" height="28" draggable="false" />
      <div class="zia-bubble zia-bubble--zia">
        <span class="zia-thinking">
          <span class="zia-thinking-text">Thinking</span>
          <span class="zia-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        </span>
      </div>
    </div>`;
}

function ziaTurn(answer = MOCK_ANSWER) {
  return `
    <div class="zia-turn zia-turn--zia">
      <img class="zia-turn-avatar" src="${HERO_ICON}" alt="" width="28" height="28" draggable="false" />
      <div class="zia-bubble zia-bubble--zia">
        <p class="zia-ans-lead">${escapeHtml(answer.lead)}</p>
        <ul class="zia-ans-list">
          ${answer.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>
    </div>`;
}

export function render() {
  return `
    <section class="zia-page">
      <div class="zia-topbar">
        <h1 class="zia-page-title">Ask Zia</h1>
        <div class="zia-topbar-right">
          <button type="button" class="zia-icon-btn" id="ziaNewChat" title="New conversation"
                  aria-label="New conversation" hidden>
            ${icon('ZA-newConversation', { size: 18 })}
          </button>
          <label class="za-toggle">
            <input type="checkbox" class="za-toggle__input" id="ziaConvoMode" checked />
            <span class="za-toggle__track"><span class="za-toggle__thumb"></span></span>
            <span class="za-toggle__label">Conversation Mode</span>
          </label>
          <button type="button" class="zia-icon-btn" title="Settings" aria-label="Settings">
            ${icon('ZA-settings', { size: 18 })}
          </button>
          <button type="button" class="zia-icon-btn" title="Help" aria-label="Help">
            ${icon('ZA-help', { size: 18, cls: 'za-icon--multicolor' })}
          </button>
        </div>
      </div>

      <div class="zia-console" id="ziaConsole">
        <div class="zia-hero" id="ziaHero">
          <img class="zia-hero-icon" src="${HERO_ICON}" alt="" width="75" height="75" draggable="false" />
          <h2 class="zia-hero-title">Ask Zia</h2>
          <p class="zia-hero-greeting">Hello! How can I assist you?</p>
        </div>

        <div class="zia-thread" id="ziaThread" hidden></div>

        ${promptBox()}

        <div class="zia-landing" id="ziaLanding">
          <div class="zia-tabs" role="tablist" aria-label="Zia panels">
            <button type="button" class="zia-tab is-active" role="tab" aria-selected="true"
                    data-zia-tab="skills">Skills</button>
            <button type="button" class="zia-tab" role="tab" aria-selected="false"
                    data-zia-tab="recents">Recents</button>
          </div>

          <div class="zia-tab-body">
            <div class="zia-skills-grid" data-zia-panel="skills">
              ${SKILLS.map(skillCol).join('')}
            </div>
            <div class="zia-recents-grid" data-zia-panel="recents" hidden>
              ${RECENTS.map((prompt) => `
                <button type="button" class="zia-recent-card" data-zia-prompt="${escapeAttr(prompt)}">
                  ${escapeHtml(prompt)}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <p class="zia-disclaimer">
        Zia is powered by AI and may generate inaccurate or incomplete responses occasionally.
        Please verify critical information before making any conclusions.
      </p>
    </section>`;
}

export function init() {
  const root = document.querySelector('.zia-page');
  if (!root) return;

  const input = root.querySelector('#ziaPromptInput');
  const consoleEl = root.querySelector('#ziaConsole');
  const hero = root.querySelector('#ziaHero');
  const landing = root.querySelector('#ziaLanding');
  const thread = root.querySelector('#ziaThread');
  const newChatBtn = root.querySelector('#ziaNewChat');
  const tabs = root.querySelectorAll('.zia-tab');
  const panels = {
    skills: root.querySelector('[data-zia-panel="skills"]'),
    recents: root.querySelector('[data-zia-panel="recents"]'),
  };

  let busy = false;

  const setConvoMode = (on) => {
    consoleEl.classList.toggle('zia-console--convo', on);
    if (hero) hero.hidden = on;
    if (landing) landing.hidden = on;
    if (thread) thread.hidden = !on;
    if (newChatBtn) newChatBtn.hidden = !on;
  };

  const resetConversation = () => {
    busy = false;
    if (thread) thread.innerHTML = '';
    setConvoMode(false);
    if (input) {
      input.value = '';
      input.focus();
    }
  };

  const sendPrompt = (raw) => {
    const text = String(raw ?? '').trim();
    if (!text || !thread || busy) return;

    busy = true;
    setConvoMode(true);
    if (input) input.value = '';

    thread.insertAdjacentHTML('beforeend', userTurn(text));
    thread.insertAdjacentHTML('beforeend', thinkingTurn());
    thread.scrollTop = thread.scrollHeight;

    window.setTimeout(() => {
      const thinking = thread.querySelector('[data-zia-thinking]');
      thinking?.remove();
      thread.insertAdjacentHTML('beforeend', ziaTurn());
      thread.scrollTop = thread.scrollHeight;
      busy = false;
      input?.focus();
    }, 900);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.ziaTab;
      tabs.forEach((el) => {
        const on = el === tab;
        el.classList.toggle('is-active', on);
        el.setAttribute('aria-selected', String(on));
      });
      Object.entries(panels).forEach(([id, panel]) => {
        if (panel) panel.hidden = id !== key;
      });
    });
  });

  root.addEventListener('click', (event) => {
    const card = event.target.closest('[data-zia-prompt]');
    if (!card || !root.contains(card)) return;
    sendPrompt(card.dataset.ziaPrompt || '');
  });

  root.querySelector('#ziaSendBtn')?.addEventListener('click', () => {
    sendPrompt(input?.value);
  });

  input?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    sendPrompt(input.value);
  });

  newChatBtn?.addEventListener('click', resetConversation);
}
