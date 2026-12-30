// The "2 dummy bulao" button, for testing alone. Temporary: see party/dummies.js.
import { h } from './store.js';

export const isDummy = (player) => /^Dummy \d+$/.test(player.name);
const button = h('button', { type: 'button', className: 'dummy-button', hidden: true });
document.getElementById('crew').append(button);

// Only for the host, and only on the computer that runs the site
export function drawDummies(state, call) {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  button.hidden = !local || !state || state.me !== state.host;
  if (button.hidden) return;
  button.textContent = state.players.some(isDummy) ? 'Dummy hatao' : '2 dummy bulao';
  button.onclick = async () => {
    button.disabled = true;
    await call();
    button.disabled = false;
  };
}
