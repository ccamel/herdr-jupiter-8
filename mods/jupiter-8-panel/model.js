export const states = { working: 'WORKING', blocked: 'NEEDS YOU', done: 'DONE', idle: 'IDLE' };
export const modes = ['tabs', 'spaces', 'voices'];
export const filters = ['all', ...Object.keys(states)];
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const number = n => String(n).padStart(2, '0');
export const identity = a => a.pane_name || a.program.name || a.app || a.address;
export const description = a => `${identity(a)} · ${a.address} · ${a.space_name} / ${a.tab_name} · ${states[a.status]}`;

// Browsing a different bank isn't a focus change. Follow the real selection again
// on the next focus change, and follow identities (not offsets) through reorders.
const id = item => item.address ?? item.id;
export function bank(items, browse) {
  const position = items.findIndex(item => item.focused ?? item.active);
  const selected = items[position];
  const focus = selected && id(selected);
  const anchor = browse && browse.focus === focus ? items.findIndex(item => id(item) === browse.anchor) : -1;
  const manual = anchor >= 0;
  const index = Math.max(0, Math.floor((manual ? anchor : position) / 8));
  const count = Math.max(1, Math.ceil(items.length / 8));
  const page = items.slice(index * 8, index * 8 + 8);
  return { index, count, page, selected, manual,
    at(n) {
      // Returning to the focused page releases the manual override.
      return !items[n * 8] || n === Math.floor(position / 8) ? null : { anchor: id(items[n * 8]), focus };
    },
  };
}

export class Observations {
  previous = new Map();
  events = [];
  limit = 8;
  cursor = 0;

  observe(agents) {
    const next = new Map();
    for (const a of agents) {
      const before = this.previous.get(a.address);
      next.set(a.address, a.status);
      if (!before || before === a.status) continue;
      this.events.push({ label: `${identity(a)} · ${a.address}`, before, status: a.status });
      if (this.events.length > 8) this.events.shift();
      this.cursor = Math.min(this.events.length, this.limit) - 1;
    }
    this.previous = next;
  }

  visible() { return this.events.slice(-this.limit); }
  resize(n) {
    this.limit = clamp(n, 1, 8);
    this.cursor = Math.max(0, Math.min(this.limit, this.events.length) - 1);
  }
}
