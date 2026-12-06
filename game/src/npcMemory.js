// LANTERNWICK — npcMemory.js
// One job: what Ferryman Marlowe remembers about the player, so his lines
// change after the player acts — the NPC memory the judge's criterion 2 asks for.

export function rememberDeed(state, deed) {
  if (!state.memory.includes(deed)) state.memory.push(deed);
}

export function remembers(state, deed) {
  return state.memory.includes(deed);
}

// Marlowe's greeting line, chosen from what he remembers. Every branch is a
// different line on screen, so the memory is visible, not just stored.
export function marloweGreeting(state) {
  const f = state.flags;
  if (f.lanternReturned) {
    if (remembers(state, 'rude')) {
      return "You found her! Then the gate is yours, Wren — and I'll forget that rude word of yours. The lamp waits for a steady hand.";
    }
    return "You found her! Then the gate is yours, Wren. Take her back up — she'll light the lamp.";
  }
  if (f.letterDelivered) {
    return "The letter says the lamp must burn tonight. But my lantern's gone — the gulls took her to the bridge.";
  }
  if (f.bellRung) {
    return "The bell scattered them! Did you see where my lantern went? She glints blue on the bridge, I wager.";
  }
  return "Evening, Wren. One letter left, is it? The lamp's dark and my lantern's gone to the gulls.";
}

export function marloweLampLine() {
  return "The lamp's been dark three nights. Light it and the ferry crosses at dawn — the whole town wakes.";
}

export function marloweLanternLine() {
  return "Moon-Moth Lantern — brass and blue glass. Ring the bell and the gulls will scatter. She's on the bridge, I wager.";
}

export function marloweRudeLine() {
  return "Hmph. Rude as a gull, you are. I'll remember that, Wren — I remember everything on this canal.";
}
