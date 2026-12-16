// Keyboard controls: the whole hunt is playable without a mouse —
// arrows steer the crosshair, Tab hops between pictures, Enter rings a
// difference, H spends a hint, R restarts, N advances, M mutes, C opens
// the codex ledger, and 1–9 jump straight to a level.

export function attachKeyboardControls(handlers) {
  function onKeyDown(event) {
    const key = event.key;
    const step = event.shiftKey ? 42 : 16;
    if (key === 'ArrowLeft') handlers.moveCrosshair(-step, 0);
    else if (key === 'ArrowRight') handlers.moveCrosshair(step, 0);
    else if (key === 'ArrowUp') handlers.moveCrosshair(0, -step);
    else if (key === 'ArrowDown') handlers.moveCrosshair(0, step);
    else if (key === 'Tab') handlers.switchPanel();
    else if (key === 'Enter' || key === ' ') handlers.markCrosshair();
    else if (key === 'h' || key === 'H') handlers.useHint();
    else if (key === 'r' || key === 'R') handlers.restartLevel();
    else if (key === 'n' || key === 'N') handlers.nextLevel();
    else if (key === 'm' || key === 'M') handlers.toggleMute();
    else if (key === 'c' || key === 'C') handlers.toggleCodex();
    else if (key === 'Escape') handlers.closeCodex();
    else if (key === 'p' || key === 'P') handlers.switchPanel();
    else if (/^[1-9]$/.test(key)) handlers.pickLevel(Number(key));
    else return;
    event.preventDefault();
  }
  window.addEventListener('keydown', onKeyDown);
  return function detachKeyboardControls() {
    window.removeEventListener('keydown', onKeyDown);
  };
}

export const KEYBOARD_HELP =
  'Arrows move the crosshair · Tab switches picture · Enter marks · ' +
  'H hint · R restart · N next scene · C codex · M mute · 1–9 jump to a level';
