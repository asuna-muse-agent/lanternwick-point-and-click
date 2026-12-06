// LANTERNWICK — dialogue.js
// One job: the conversation. A dialogue box with a speaker name, a line, and
// choices that matter — asking unlocks hints, rudeness is remembered, and
// delivering the letter moves the story forward.

import { marloweGreeting, marloweLampLine, marloweLanternLine, marloweRudeLine, rememberDeed } from './npcMemory.js';

export function openDialogue(state, speaker, line, choices) {
  state.dialogue = { speaker, line, choices: choices || [] };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

export function talkToFerryman(state) {
  openDialogue(state, 'Ferryman Marlowe', marloweGreeting(state), marloweChoices(state));
}

export function marloweChoices(state) {
  const f = state.flags;
  const choices = [];
  if (!f.letterDelivered) {
    choices.push({ text: 'Deliver the letter', action: 'deliver' });
  }
  choices.push({ text: 'Ask about the lighthouse', action: 'lamp' });
  choices.push({ text: 'Ask about the lantern', action: 'lantern' });
  if (!f.lanternReturned) {
    choices.push({ text: '"The gulls can keep it."', action: 'rude' });
  }
  choices.push({ text: 'Leave', action: 'leave' });
  return choices;
}

// A dialogue choice, answered at once. Returns nothing; the dialogue box
// updates in place so the player never waits.
export function chooseDialogue(state, action, puzzles) {
  if (!state.dialogue) return;
  if (action === 'leave') {
    closeDialogue(state);
    return;
  }
  if (action === 'deliver') {
    puzzles.deliverLetter(state);
    return;
  }
  if (action === 'lamp') {
    openDialogue(state, 'Ferryman Marlowe', marloweLampLine(), [{ text: 'Back', action: 'back' }]);
    return;
  }
  if (action === 'lantern') {
    openDialogue(state, 'Ferryman Marlowe', marloweLanternLine(), [{ text: 'Back', action: 'back' }]);
    return;
  }
  if (action === 'rude') {
    rememberDeed(state, 'rude');
    openDialogue(state, 'Ferryman Marlowe', marloweRudeLine(), [{ text: 'Back', action: 'back' }]);
    return;
  }
  if (action === 'back') {
    talkToFerryman(state);
  }
}

export function readNoticeBoard(state) {
  const f = state.flags;
  const line = f.lampLit
    ? 'NOTICE — The lamp burns again! Ferry crosses at dawn. All letters delivered. Thank you, Wren.'
    : f.lanternReturned
      ? 'NOTICE — Lost: one Moon-Moth Lantern. FOUND — thank you, Wren. The gate is open to friends of the ferry.'
      : 'NOTICE — The lighthouse lamp is DARK. The ferryman seeks his lost lantern — last seen carried off by gulls toward the bridge. Reward: a friend for life.';
  openDialogue(state, 'Notice Board', line, [{ text: 'Step away', action: 'leave' }]);
}
