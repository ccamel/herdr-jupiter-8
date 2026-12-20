// Adapted from Herdr's sheet-side (Apache License 2.0, see LICENSE).
import { div, svg } from 'gpui-kit';
import { ScrollHandle, resizable_panel, v_flex, v_resizable } from 'gpui-base';
import { agents, checking, closeOverlay, machines, openOverlay, props, run, setShared, shared, spaces, theme, updates } from 'herdr';
import { AgentList, groupedBySpace } from './agents.js';
import { coreMachines, SpaceList } from './spaces.js';
import { cap, colors, control, led, line, muted, orange, print, row, slot, text, wash } from './hardware.js';
import { number } from './model.js';

// Keep an explicit choice for each arrangement. Fold, automatic width changes and
// mode switches never write over the user's preference for the other arrangement.
const rosterKey = voice => voice?.hidden ? 'jupiter8.agents.solo' : 'jupiter8.agents.paired';
const rosterOpen = voice => shared(rosterKey(voice)) ?? Boolean(voice?.hidden);
export const toggleRoster = (voice, reveal = false) => setShared(rosterKey(voice), reveal || !rosterOpen(voice));
export const openMachines = () => openOverlay({ mod: 'jupiter-8-panel', kind: 'popup', width: 252, height: 330, props: { part: 'machines' } });
const icon = name => svg(`mods/workspace-chrome/${name}.svg`).size(14).flex_none();
const machineName = name => name ?? 'This computer';

function machineStrip(machine, rail, width) {
  const { app, mode } = updates();
  const update = app.ready || (app.available && !(mode === 'auto' && app.downloading));
  const label = machineName(machine);
  const select = control(row().relative().flex_1().min_w(0).h(rail ? 25 : 30).justify_center().gap(5).px(rail ? 0 : 6)
    .rounded(3).border_1().border_color('#688283').text_color('#c3e6e1'), 'machines', `Select machine · ${label}`, openMachines)
    .child(wash('#162123', '#395053')).child(icon(machine ? 'server' : 'monitor'))
    .when(!rail, el => el.child(v_flex().flex_1().min_w(0)
      .child(text('MACHINE', 9, '#aed0cb')).child(text(label, 12, '#edfffc').font_bold()))
      .child(icon('chevron-down')));
  const settings = control(row().relative().w(rail ? 24 : 30).h(rail ? 25 : 30).flex_none().justify_center()
    .rounded(3).border_1().border_color('#696968').text_color(print), 'settings', update ? 'Settings · Update available' : 'Settings', () => run('app.settings'))
    .child(wash('#464648', '#1d1d1f')).child(icon('settings'))
    .when(Boolean(update), el => el.child(div().absolute().top(2).right(2).size(5).rounded_full().bg(orange)));
  const stacked = width < 62;
  return (stacked ? v_flex().items_center() : row()).flex_none().p(4).gap(3).border_t(1).border_color(line)
    .child(stacked ? select.w(24).flex_none() : select).child(settings);
}

export class MachineMenu {
  constructor(cx) {
    this.focus = cx.focus_handle();
    this.focus.focus();
    this.scroll = ScrollHandle.new();
    this.at = 0;
    if (!checking()) cx.spawn(async cx => {
      try { this.known = await coreMachines(); cx.notify(); } catch { /* Still offer layout machines while the core is away. */ }
    });
  }

  render() {
    const all = spaces(), active = all.find(s => s.active)?.machine ?? null;
    const targets = new Map([[null, null]]);
    for (const space of all) {
      const name = space.machine ?? null;
      if (!targets.get(name) || space.active) targets.set(name, space);
    }
    const names = new Set([...machines(), ...(this.known ?? [])].map(m => m.name).filter(Boolean));
    for (const name of [...names].sort()) if (!targets.has(name)) targets.set(name, null);
    const items = [...targets].map(([name, space]) => ({
      label: machineName(name), icon: name ? 'server' : 'monitor', selected: name === active,
      action: () => space ? run('space.select', { id: space.id }) : run('space.new', { machine: name ?? '' }),
    }));
    items.push({ label: 'Add machine', icon: 'plus', selected: false, action: () => run('mod.open', { name: 'machine-add' }) },
      { label: 'Manage machines', icon: 'settings', selected: false, action: () => run('app.settings', { section: 'machines' }) });
    const choose = item => { closeOverlay(props().overlay); item.action(); };
    this.at = Math.min(this.at, items.length - 1);
    return v_flex().p(4).bg('#151517').border_1().border_color(line)
      .child(text('MACHINE SELECT', 11, slot).font_black().bg(orange).px(7).py(4))
      .child(v_flex().id('machines').track_focus(this.focus).min_h(0).mt(3)
        .when(items.length > 9, el => el.h(288).overflow_y_scrollbar().mode('hover').track_scroll(this.scroll))
        .on_key_down((e, cx) => {
          if (e.key === 'escape') closeOverlay(props().overlay);
          else if (e.key === 'enter' || e.key === 'space') choose(items[this.at]);
          else if (e.key === 'up' || e.key === 'down') {
            this.at = (this.at + (e.key === 'up' ? -1 : 1) + items.length) % items.length;
            if (items.length > 9) this.scroll.scroll_to_item(this.at);
          } else return;
          cx.stop_propagation();
          cx.notify();
        })
        .children(items.map((item, i) => row().id(`machine-${i}`).relative().flex_none().h(32).gap(7).px(7)
          .border_1().border_color(i === this.at ? print : slot).rounded(2).cursor_pointer().tooltip(item.label)
          .text_color(i >= targets.size ? '#88ecff' : print).hover(s => s.border_color(orange))
          .on_click(() => choose(item)).child(wash(item.selected ? '#523322' : '#303133', '#121213'))
          .child(icon(item.icon)).child(text(item.label, 12).flex_1())
          .when(item.selected, el => el.child(text('ACTIVE', 10, orange))))));
  }
}

export class Sidebar {
  constructor(cx) {
    this.spaces = new SpaceList(cx, !checking());
    this.agents = new AgentList(cx, !checking());
    this.scroll = ScrollHandle.new();
  }

  spaceList(t, rail, all, studio) {
    const rows = this.spaces.rows(t, rail, all, studio);
    const active = all.find(s => s.active)?.id;
    const reveal = () => { if (this.spaces.activeAt >= 0) this.scroll.scroll_to_item(this.spaces.activeAt); };
    if (active !== this.active || this.index !== this.spaces.activeAt || this.rail !== rail || this.studio !== studio) {
      this.active = active;
      this.index = this.spaces.activeAt;
      this.rail = rail;
      this.studio = studio;
      reveal();
    }
    const cancel = cx => {
      if (this.spaces.pressed === null) return;
      this.spaces.pressed = this.spaces.over = null;
      cx.notify();
    };
    return v_flex().size_full().min_h(0)
      .on_window_mouse_move((e, cx) => { if (e.pressed_button !== 'left') cancel(cx); })
      .child(v_flex().id('spaces').flex_1().min_h(0).px(rail ? 0 : 4).py(3).gap(2)
        .overflow_y_scrollbar().mode('hover').track_scroll(this.scroll)
        .on_size_change((_size, cx) => { reveal(); cx.notify(); })
        .on_mouse_up('left', (_e, cx) => cancel(cx)).children(rows));
  }

  render(width, voice, studio) {
    const t = theme(), all = spaces(), list = agents(), rail = width < 160;
    const open = rosterOpen(voice), grouped = groupedBySpace();
    const spacesView = this.spaceList(t, rail, all, studio);
    const agentRows = this.agents.rows(t, rail, list, open, width < 210);
    const needs = this.agents.needs;
    const hint = `${open ? 'Fold' : 'Show'} agents · ${list.length} agents · ${needs} need attention`;
    const heading = row().relative().h(32).flex_none().px(rail ? 1 : 4).gap(3).border_t(1).border_color(line)
      .child(wash('#313234', '#111113'))
      .child(control(row().flex_1().min_w(0).h(26).px(rail ? 0 : 4).gap(rail ? 1 : 4).justify_center()
        .border_1().border_color('#00000000').text_color(print), 'roster', hint, () => toggleRoster(voice))
        .child(icon(open ? 'chevron-down' : 'chevron-right'))
        .when(!rail, el => el.child(text('AGENTS', 11).font_extrabold()).child(text(number(list.length), 11, muted))
          .child(div().flex_1()))
        .when(needs > 0, el => el.child(led('blocked')).when(!rail && (!open || width >= 210), x => x.child(text(`${needs} NEED`, 10, colors.blocked))))
        .when(rail && !needs, el => el.child(text(String(list.length), 10))))
      .when(!rail && open, el => el.child(row().w(width < 210 ? 42 : 62).flex_none()
        .child(cap('sort', grouped ? 'SPACE' : width < 210 ? 'PRI' : 'PRIORITY',
          () => openOverlay({ mod: 'agents', kind: 'popup', width: 200, height: 140, props: { sortMenu: true } }),
          'cyan', false, `Sort agents: ${grouped ? 'Grouped by space' : 'Priority'}`, 23))));
    const body = v_flex().flex_1().min_h(0);
    if (open) {
      const roster = v_flex().size_full().child(heading)
        .child(v_flex().id('agents').flex_1().min_h(0).px(rail ? 0 : 4).gap(2).py(3).overflow_y_scrollbar().mode('hover')
          .when(!rail && !list.length, el => el.child(text('NO REPORTING AGENTS', 10, muted).mx(5).mt(5)
            .tooltip('Agents appear when they report their status to Herdr.'))).children(agentRows));
      body.child(v_resizable('sidebar-lists').size_full()
        .child(resizable_panel().size_range(58).child(spacesView))
        .child(resizable_panel().size_range(66).child(roster)));
    } else body.child(spacesView).child(heading);
    return v_flex().size_full().pl(4).pr(1).pb(4).bg('#0c0d0e')
      .child(v_flex().size_full().border_x(1).border_b(1).border_color('#adada9').rounded_b(4).bg('#151517').text_size(12)
        .child(row().flex_none().gap(3).px(rail ? 3 : 5).h(32).border_b(1).border_color('#515254')
          .when(!rail, el => el.child(cap('search', width < 200 ? 'CMD' : 'SEARCH / CMD', () => run('app.palette'), 'cream', false, 'Search or run a command')))
          .child(cap('new-space', rail ? '+' : '+ NEW', () => run('space.new'), 'yellow', false, 'New space on the active machine')))
        .child(body).child(machineStrip(all.find(s => s.active)?.machine, rail, width)));
  }
}
