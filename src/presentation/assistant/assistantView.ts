import type { Locale, Portfolio } from '../../domain/models';
import { FallbackAssistantGateway, HttpAssistantGateway, OfflineAssistantGateway } from '../../data/assistantGateways';
import type { UiStrings } from '../i18n/ui';
import { AssistantViewModel, type AssistantState } from './AssistantViewModel';

type Strings = UiStrings['assistant'];

/** Wires the assistant markup to its view-model (composition root for the chat). */
export function mountAssistant(root: HTMLElement): void {
  const portfolio = readJson<Portfolio>(root, '[data-portfolio]');
  const t = readJson<Strings>(root, '[data-strings]');
  const locale = (root.dataset.locale ?? 'en') as Locale;
  const endpoint = root.dataset.endpoint?.trim();

  const gateway = new FallbackAssistantGateway(
    endpoint ? new HttpAssistantGateway(endpoint) : null,
    new OfflineAssistantGateway(portfolio),
  );
  const vm = new AssistantViewModel(gateway, locale, t.greeting);

  const panel = root.querySelector<HTMLElement>('[data-panel]')!;
  const log = root.querySelector<HTMLOListElement>('[data-log]')!;
  const form = root.querySelector<HTMLFormElement>('[data-form]')!;
  const input = root.querySelector<HTMLInputElement>('[data-input]')!;
  const sendBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const suggestions = root.querySelector<HTMLElement>('[data-suggestions]')!;
  const fab = root.querySelector<HTMLButtonElement>('.fab')!;
  let lastTrigger: HTMLElement | null = null;

  const render = (s: AssistantState) => {
    panel.hidden = !s.open;
    fab.setAttribute('aria-expanded', String(s.open));
    sendBtn.disabled = s.pending;
    suggestions.hidden = s.messages.length > 1;

    log.replaceChildren(
      ...s.messages.map((m) => {
        const li = document.createElement('li');
        li.className = m.role === 'user' ? 'from-user' : 'from-assistant';
        li.textContent = m.text;
        const note = m.source === 'offline' ? t.offlineNote : m.source === 'limit' ? t.limitNote : '';
        if (note && endpoint) {
          const small = document.createElement('small');
          small.className = 'note';
          small.textContent = note;
          li.append(small);
        }
        return li;
      }),
    );
    if (s.pending) {
      const li = document.createElement('li');
      li.className = 'from-assistant';
      li.setAttribute('aria-label', t.thinking);
      li.innerHTML = '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>';
      log.append(li);
    }
    log.scrollTop = log.scrollHeight;
  };
  vm.subscribe(render);

  const open = (trigger: HTMLElement | null) => {
    lastTrigger = trigger;
    vm.setOpen(true);
    requestAnimationFrame(() => input.focus({ preventScroll: true }));
  };
  const close = () => {
    vm.setOpen(false);
    (lastTrigger ?? fab).focus({ preventScroll: true });
  };

  document.querySelectorAll<HTMLElement>('[data-open-assistant]').forEach((b) => b.addEventListener('click', () => open(b)));
  root.querySelector('[data-close-assistant]')?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && vm.snapshot.open) close(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = '';
    void vm.send(q);
  });
  suggestions.addEventListener('click', (e) => {
    const q = (e.target as HTMLElement).closest<HTMLElement>('[data-suggest]')?.dataset.suggest;
    if (q) void vm.send(q);
  });
}

function readJson<T>(root: HTMLElement, selector: string): T {
  return JSON.parse(root.querySelector(selector)?.textContent ?? '{}') as T;
}
