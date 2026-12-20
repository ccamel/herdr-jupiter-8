import { View } from 'gpui-kit';
import { agents, checking, layout, nextCommand, openOverlay, panes, props, run, settings, setShared, shared, spaces, window } from 'herdr';
import { bank, clamp, filters, modes, Observations } from './model.js';
import { deck } from './deck.js';
import { keyboard, voices } from './navigation.js';
import { Sidebar, MachineMenu, openMachines, toggleRoster } from './sidebar.js';

const resize = (id, px) => run('layout.resize', { id, px });
const sizeInstrument = studio => {
  resize('jupiter-controls', studio ? 40 : 296);
  resize('keybed', studio ? 36 : 166);
};
const select = (mode, item) => {
  if (mode === 'voices') run('agent.focus', { terminal: item.address });
  else run(mode === 'tabs' ? 'tab.select' : 'space.select', { id: item.id });
};
const cycle = (items, current) => items[(items.indexOf(current) + 1) % items.length];
const child = (node, id) => node?.children?.find(c => c.id === id);
const read = key => shared(`jupiter8.${key}`);
const save = (key, value) => setShared(`jupiter8.${key}`, value);

function model(view) {
  const root = layout(), workspace = child(root, 'workspace');
  const sidebar = child(workspace, 'sidebar'), voiceNode = child(workspace, 'voice-assign');
  const panel = child(child(child(child(workspace, 'work'), 'work-body'), 'sheet'), 'panel');
  const keybed = child(root, 'keybed');
  const studio = child(root, 'jupiter-controls')?.size?.px < 100;
  const allSpaces = spaces(), space = allSpaces.find(s => s.active);
  const tabs = space?.tabs ?? [], tab = tabs.find(t => t.active);
  const list = agents(), active = list.find(a => a.focused);
  const filter = read('filter') ?? 'all', mode = read('mode') ?? 'tabs';
  const filtered = filter === 'all' ? list : list.filter(a => a.status === filter);
  const voiceBank = bank(filtered, read('voices'));
  const targets = mode === 'voices' ? filtered : mode === 'spaces' ? allSpaces : tabs;
  const keys = mode === 'voices' ? voiceBank : bank(targets, read(mode));
  const keyTargets = keys.index + 1 === keys.count ? keys.page : targets.slice(keys.index * 8, keys.index * 8 + 16);
  const browse = (kind, index) => save(kind, (kind === 'voices' ? voiceBank : keys).at(index));
  const filterBy = status => { save('voices', null); save('filter', status); };
  const keyMode = name => save('mode', name);
  // Remember only what Fold hid. Native panel sizes and the active file view stay intact.
  const folded = read('folded');
  const fold = () => {
    if (folded) {
      for (const id of folded) {
        if (id === 'voice-assign' && view.width < 1000) view.autoFolded = true;
        else run('layout.show', {id});
      }
      if (view.autoFolded && view.width >= 1000) {
        run('layout.show', {id: 'voice-assign'});
        view.autoFolded = false;
      }
      save('folded', null);
    } else {
      const visible = [sidebar, panel, voiceNode, keybed].filter(node => node && !node.hidden);
      save('folded', visible.map(node => node.id));
      for (const node of visible) run('layout.hide', {id: node.id});
    }
  };
  const toggle = () => {
    view.drag = null;
    view.turn = null;
    if (folded) fold();
    sizeInstrument(!studio);
  };
  const toggleSpaces = () => run('layout.toggle', {id: 'sidebar'});
  const toggleVoices = () => {
    if (view.width < 1000 && voiceNode?.hidden) {
      openOverlay({mod: 'jupiter-8-panel', kind: 'dialog', width: 300, height: 475, props: {part: 'voices'}});
    } else run('layout.toggle', {id: 'voice-assign'});
  };
  const currentPanes = view.part !== 'voices' ? panes().filter(p => p.tab === tab?.id) : [];
  const move = direction => {
    if (!filtered.length || (filtered.length === 1 && filtered[0].focused)) return null;
    const i = filtered.indexOf(active);
    const index = i < 0 ? (direction > 0 ? 0 : filtered.length - 1) : (i + direction + filtered.length) % filtered.length;
    return () => select('voices', filtered[index]);
  };
  const counts = {working: 0, blocked: 0, done: 0, idle: 0};
  for (const agent of list) counts[agent.status]++;
  const step = delta => (_e, cx) => {
    const h = view.history;
    h.cursor = clamp(h.cursor + delta, 0, Math.max(0, h.visible().length - 1));
    cx.notify();
  };
  return { space, spaces: allSpaces, tabs, tab, panes: currentPanes, agents: list, filtered, active, counts,
    studio, voiceNode, sidebar, panel, voices: voiceBank, keys, keyTargets, mode, filter, browse, select, keyMode,
    toggle, toggleVoices, toggleSpaces, fold, folded,
    filterBy, nextFilter: () => filterBy(cycle(filters, filter)), resize, older: step(-1), newer: step(1),
    prevVoice: move(-1), nextVoice: move(1),
    focusPane: index => run('pane.focus', {pane: currentPanes[index].pane}),
    nextPane: currentPanes.length > 1 && (() => run('pane.focus', {pane: cycle(currentPanes, currentPanes.find(p => p.focused)).pane})),
  };
}

export default class JupiterPanel extends View {
  init(_props, cx) {
    this.part = props()?.part ?? 'deck';
    if (this.part === 'sidebar') this.sidebar = new Sidebar(cx);
    if (this.part === 'machines') this.menu = new MachineMenu(cx);
    if (this.part !== 'deck') return;
    this.history = new Observations();
    if (checking()) return;
    // Only the permanent deck listens, even when Voice Assign is also open as a dialog.
    cx.spawn(async cx => {
      for (;;) {
        const command = await nextCommand();
        this.command(command, cx);
        cx.notify();
      }
    });
  }

  command(command, cx) {
    const m = model(this);
    if (command === 'mode') m.toggle();
    else if (command === 'voices') m.toggleVoices();
    else if (command === 'spaces') m.toggleSpaces();
    else if (command === 'agents') {
      if (m.sidebar?.hidden) run('layout.show', { id: 'sidebar' });
      toggleRoster(m.voiceNode, m.sidebar?.hidden);
    }
    else if (command === 'machines') openMachines();
    else if (command === 'fold') m.fold();
    else if (command === 'filter') m.nextFilter();
    else if (command === 'keys') m.keyMode(cycle(modes, m.mode));
    else if (command === 'previous') m.prevVoice?.();
    else if (command === 'next') m.nextVoice?.();
    else if (command === 'pane') m.nextPane?.();
    else if (/^key-([1-9]|1[0-6])$/.test(command)) {
      const item = m.keyTargets[Number(command.slice(4)) - 1];
      if (item) select(m.mode, item);
    } else if (command === 'key-prev' || command === 'key-next') {
      const n = m.keys.index + (command === 'key-next' ? 1 : -1);
      if (n >= 0 && n < m.keys.count) m.browse(m.mode, n);
    } else if (command === 'older') m.older(null, cx);
    else if (command === 'newer') m.newer(null, cx);
    else if (command === 'bank-prev' || command === 'bank-next') {
      const n = m.voices.index + (command === 'bank-next' ? 1 : -1);
      if (n >= 0 && n < m.voices.count) m.browse('voices', n);
    } else if (command === 'shorter' || command === 'longer') {
      this.history.resize(this.history.limit + (command === 'longer' ? 1 : -1));
    } else if (command === 'wider' || command === 'narrower' || command === 'expand' || command === 'shrink') {
      const side = command === 'wider' || command === 'narrower';
      const node = side ? m.sidebar : m.voiceNode;
      if (!node || node.hidden || node.size.px < 160) return;
      const delta = command === 'wider' || command === 'expand' ? 16 : -16;
      resize(node.id, clamp(node.size.px + delta, side ? 160 : 246, side ? 480 : 400));
    }
  }

  measure(px, cx) {
    const width = px / settings().zoom;
    if (width === this.width) return;
    const compact = width < 1000;
    const root = layout();
    const height = child(root, 'jupiter-controls')?.size?.px;
    // Upgrade persisted sizes from the previous instrument without switching modes.
    if (this.width === undefined && (height === 258 || height === 54)) sizeInstrument(height === 54);
    const node = child(child(root, 'workspace'), 'voice-assign');
    if (node && compact && !node.hidden) {
      this.autoFolded = true;
      run('layout.hide', {id: node.id});
    } else if (node && !compact && this.autoFolded && !read('folded')) {
      this.autoFolded = false;
      run('layout.show', {id: node.id});
    }
    this.width = width;
    cx.notify();
  }

  render() {
    if (this.menu) return engraving(this.menu.render());
    if (this.sidebar) {
      const root = layout(), workspace = child(root, 'workspace');
      return engraving(this.sidebar.render(child(workspace, 'sidebar').size.px,
        child(workspace, 'voice-assign'), child(root, 'jupiter-controls').size.px < 100));
    }
    const m = model(this);
    if (this.part === 'voices') return engraving(voices(m, this));
    if (this.part === 'keys') return engraving(keyboard(m, this));
    this.history.observe(m.agents);
    // Forget a manual page when the focus it was relative to moves or leaves.
    if (!checking()) {
      if (read('voices') && !m.voices.manual) save('voices', null);
      if (m.mode !== 'voices' && read(m.mode) && !m.keys.manual) save(m.mode, null);
    }
    return engraving(deck(m, this));
  }
}

function engraving(el) {
  return el.when(window()?.platform === 'macos', node => node.font_family('Helvetica Neue'));
}
