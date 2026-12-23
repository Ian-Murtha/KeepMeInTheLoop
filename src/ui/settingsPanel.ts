import { newGame } from '../game/state';
import { exportSave, importSave } from '../save';
import type { Ctx } from './context';
import { h, panel, setText, type View } from './dom';

export function settingsPanel(ctx: Ctx): View {
  let confirmWipe = false;
  const box = h('textarea', { attrs: { rows: '4', 'aria-label': 'Save text', placeholder: 'Paste a save here to import it', spellcheck: 'false' } });
  const message = h('p', { attrs: { 'aria-live': 'polite' } });
  const say = (text: string) => setText(message, text);

  const exportButton = h('button', {
    text: 'Export',
    onclick: async () => {
      box.value = exportSave(ctx.s, Date.now());
      box.select();
      try {
        await navigator.clipboard.writeText(box.value);
        say('Save copied to the clipboard.');
      } catch {
        say('Copy the text above to keep your save.');
      }
    },
  });
  const importButton = h('button', {
    text: 'Import',
    onclick: () => {
      try {
        ctx.replace(importSave(box.value).state);
        say('Save imported.');
      } catch {
        say('That is not a save this game can read. Nothing was changed.');
      }
    },
  });
  const wipe = h('button', {
    onclick: () => {
      if (confirmWipe) {
        ctx.replace(newGame(Date.now() >>> 0));
        say('Everything is gone. You may want to keep this between us.');
      }
      confirmWipe = !confirmWipe;
    },
  });
  const cancel = h('button', { text: 'Cancel', onclick: () => void (confirmWipe = false) });
  const storage = h('p', { class: 'muted' });

  return {
    el: h(
      'div',
      {},
      panel('Save', storage, box, h('div', { class: 'toggles' }, exportButton, importButton), message),
      panel('Delete everything', h('p', { class: 'muted', text: 'Erases all progress, including Insights. This cannot be undone.' }), wipe, cancel),
    ),
    update() {
      setText(storage, ctx.storageOk ? 'The game saves itself in this browser every 10 seconds.' : 'This browser is blocking storage, so progress will be lost when you close the page. Export to keep it.');
      setText(wipe, confirmWipe ? 'Yes, delete everything' : 'Delete all progress');
      cancel.hidden = !confirmWipe;
    },
  };
}
