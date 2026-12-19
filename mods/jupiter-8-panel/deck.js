import { div, PathBuilder } from 'gpui-kit';
import { v_flex } from 'gpui-base';
import { run, settings, window } from 'herdr';
import { description, filters, identity, number, states } from './model.js';
import { cap, colors, dial, display, fader, led, line, muted, orange, row, slot, spectrum, text, wash } from './hardware.js';

function grille() {
  const slits = PathBuilder.fill();
  for (let i = 0; i < 96; i++) {
    const x = `${i / 0.96}%`, end = `${(i + 0.51) / 0.96}%`;
    slits.move_to(x, 0).line_to(end, 0).line_to(end, '100%').line_to(x, '100%').close();
  }
  return slits.build();
}
const vents = grille();

function mast(m, width) {
  const w = window();
  const pad = w?.platform === 'macos' && !w.fullscreen ? 82 / settings().zoom : 18;
  const compact = width < 780;
  const selected = m.active;
  return row().relative().w_full().h(m.studio ? 54 : 46).flex_none().pl(pad).pr(17).gap(12)
    .border_b(2).border_color(m.studio ? orange : '#a3a4a2')
    .child(wash('#2b2c2e', '#151619'))
    .when(width > 440, el => el.child(text('◧  HERDR', 19).font_extrabold().flex_none()))
    .when(width > 1120 && !m.studio, el => el.child(text('/  AGENT SYNTHESIZER', 11, muted).font_bold().flex_none()))
    .child(div().relative().flex_1().min_w(0).h(19).mb(7).child(wash('#080809', '#141416', 180, vents)))
    .when(m.studio && compact, el => el.child(row().gap(3).flex_none()
      .child(led(m.counts.blocked ? 'blocked' : selected?.status))
      .child(text(`B${number(m.voices.index + 1)} · ${m.counts.blocked} NEED`, 10))))
    .when(m.studio && !compact, el => el.child(row().gap(6).flex_none().max_w('40%')
      .child(text(`B${number(m.voices.index + 1)}`, 11, orange)).child(text(m.space?.name.toUpperCase() ?? 'NO SPACE', 12))
      .child(led(selected?.status)).child(text(selected ? `${identity(selected)} · ${states[selected.status]}` : 'NO VOICE', 11))
      .child(led(m.counts.blocked ? 'blocked' : null)).child(text(`${m.counts.blocked} NEED YOU`, 10))))
    .child(row().w(compact ? 154 : 201).flex_none().gap(5)
      .child(cap('voice-panel', m.voiceNode?.hidden ? 'VOICES +' : 'VOICES −', m.toggleVoices, 'cyan', false, 'Toggle Voice Assign', 26))
      .child(cap('mode', m.studio ? 'PERFORM' : 'STUDIO', m.toggle, 'orange', false, m.studio ? 'Switch to Performance' : 'Switch to Studio', 26)))
    .when(width > (m.studio ? 680 : 550), el => el.child(text('JUPITER-8', compact ? 23 : 34).font_black().flex_none()));
}

function section(title, subtitle, width, body) {
  return v_flex().w(`${width}%`).h_full().flex_none().px(5).border_r(1).border_color('#6d6e6f')
    .child(row().relative().h(20).px(6).flex_none().justify_between().border_1().border_color('#ff9954')
      .child(wash('#fc7023', '#da5016')).child(text(title, 11, slot).font_extrabold())
      .child(text(subtitle, 9, '#422110').font_bold()))
    .child(row().flex_1().justify_around().gap(5).px(4).child(body));
}

function labelLight(label, status) {
  return row().gap(4).h(20).child(led(status)).child(text(label, 10));
}

function modules(m, view) {
  const selected = m.active;
  const current = m.space?.index ?? 1;
  const sidebar = m.sidebar, voice = m.voiceNode;
  const width = sidebar?.size?.px ?? 0;
  const patches = m.spaces.slice(3 * Math.floor((current - 1) / 3)).slice(0, 3);
  const filter = name => cap(`filter-${name}`, ({all:'ALL',working:'WORK',blocked:'NEED',done:'DONE',idle:'IDLE'})[name],
    () => m.filterBy(name), m.filter === name ? 'orange' : 'cream', m.filter === name, `Filter: ${states[name] ?? 'all voices'}`);
  const mode = v_flex().items_center().child(text('MODE', 9))
    .child(dial(view, 'master', 'Switch to Studio', 0, 2, m.toggle, m.toggle)).child(text('PERFORM', 10));
  const history = view.history;
  const steps = Math.min(history.limit, history.events.length);
  const pane = m.panes.findIndex(p => p.focused);
  const place = m.voices.page.indexOf(selected);
  const first = m.voices.page.slice(place >= 4 ? 4 : 0, place >= 4 ? 8 : 4);
  return row().h(130).flex_none().px(8).py(5)
    .child(section('MASTER', '', 7, mode))
    .child(section('LFO', 'ACTIVITY', 12, row().gap(9)
      .child(fader(view, 'history', 'STEPS', history.limit, 1, 8, n => history.resize(n), null, ''))
      .child(v_flex().min_w(0).child(text('OBSERVED', 9, muted))
        .child(labelLight(`${steps} ${steps === 1 ? 'EVENT' : 'EVENTS'}`, history.events.at(-1)?.status))
        .child(labelLight('NEEDS YOU', m.counts.blocked ? 'blocked' : null))
        .child(labelLight('DONE', m.counts.done ? 'done' : null)))))
    .child(section('VCO-1', 'SPACES', 14, row().w_full().gap(5)
      .child(fader(view, 'sidebar-size', 'WIDTH', width, 160, 480, n => m.resize('sidebar', n),
        !sidebar || sidebar.hidden ? 'HIDDEN' : width < 160 ? 'RAIL' : null))
      .child(v_flex().flex_1().min_w(0).gap(2).child(text('SELECT', 9, muted))
        .children(patches.map(s => row().child(cap(`space-${s.id}`, `${number(s.index)} ${s.name.toUpperCase()}`,
          () => m.select('spaces', s), s.active ? 'orange' : 'cream', s.active, s.name))))
        .when(!patches.length, el => el.child(text('NO SPACE'))))))
    .child(section('VCO-2', 'AGENTS', 16, row().w_full().gap(6)
      .child(v_flex().w(59).flex_none().items_center().gap(2)
        .child(display(place + 1, place < 0 ? 'No selected voice in this bank' : description(selected)))
        .child(row().w_full().child(cap('voice-prev', '‹ PREV', m.prevVoice)))
        .child(row().w_full().child(cap('voice-next', 'NEXT ›', m.nextVoice))))
      .child(v_flex().flex_1().min_w(0).child(text(`BANK ${number(m.voices.index + 1)}`, 9, muted))
        .children(first.map(a => labelLight(identity(a).toUpperCase(), a.status).tooltip(description(a))))
        .when(!first.length, el => el.child(text('NO MATCH', 10, muted))))))
    .child(section('HPF', '', 7, v_flex().items_center().child(text('FOCUS', 9))
      .child(dial(view, 'pane', 'Focus next pane', pane, m.panes.length, m.nextPane, m.focusPane))
      .child(text(`PANE ${pane < 0 ? '—' : pane + 1}`, 10))))
    .child(section('VCF', 'FILTER', 14, v_flex().w_full().gap(3)
      .child(row().gap(3).children(filters.slice(0,2).map(filter)))
      .child(row().gap(3).children(filters.slice(2).map(filter)))
      .child(text(`${m.filtered.length} OF ${m.agents.length} VOICES`, 9, muted).text_center())))
    .child(section('VCA', 'OUT', 8, fader(view, 'voice-size', 'VOICES', voice?.size?.px ?? 292, 246, 400,
      n => m.resize('voice-assign', n), !voice || voice.hidden ? 'HIDDEN' : null)))
    .child(section('ENV-1', 'PROCESS', 11, v_flex().children(Object.entries(states).map(([s, label]) =>
      labelLight(`${m.counts[s]} ${label}`, m.counts[s] ? s : null)))))
    .child(section('ENV-2', 'SESSION', 11, v_flex().min_w(0)
      .child(text(m.space ? (m.space.machine ?? 'LOCAL').toUpperCase() : 'NO SPACE', 11))
      .child(text(`${m.spaces.length} SPACES`, 11, muted)).child(text(`${m.tabs.length} TABS`, 11, muted))
      .child(text(`${m.agents.length} VOICES`, 11, muted))));
}

function railSection(label, width, content) {
  return v_flex().w(`${width}%`).h_full().flex_none().px(10).gap(4).border_l(1).border_color(line)
    .child(text(label, 10).font_bold()).child(content);
}

function rail(m, history) {
  const events = history.visible();
  const describe = e => `${e.label}   /   ${states[e.before]} → ${states[e.status]}`;
  const current = events[history.cursor];
  const base = Math.floor(((m.space?.index ?? 1) - 1) / 6) * 6;
  return row().flex_none().h(80).py(5).mx(12).border_y(1).border_color(line)
    .child(railSection('ARPEGGIO   ·   OBSERVED CHANGES   /   THIS SESSION', 32,
      v_flex().gap(3).child(row().gap(3).children(Array.from({length: 8}, (_, i) => {
        const event = events[i];
        return cap(`event-${i}`, String(i + 1), event && ((_e, cx) => { history.cursor = i; cx.notify(); }),
          history.cursor === i ? 'orange' : 'yellow', Boolean(event && history.cursor === i), event ? describe(event) : 'No observation', 30);
      }))).child(text(current ? describe(current) : 'NO TRANSITIONS OBSERVED', 10, colors[current?.status] ?? muted)
        .tooltip('Last eight observed changes only. Snapshots can miss transitions. Cleared on reload.'))))
    .child(railSection('PATCH SELECT   ·   WORKSPACES', 23,
      v_flex().gap(3).child(row().gap(3).children(Array.from({length: 6}, (_, i) => {
        const s = m.spaces[base + i];
        return cap(`patch-${i}`, number(base + i + 1), s && (() => m.select('spaces', s)),
          spectrum[(i + 1) % 5], s?.active, s?.name ?? 'No space assigned', 30);
      }))).child(text(`MEMORY ${number(base / 6 + 1)}   /   ${m.space?.name ?? 'NO SPACE'}`, 10, muted))))
    .child(railSection('PATCH NUMBER  /  AGENT', 20, v_flex().h(46).justify_center().items_center().bg('#050908').border(3).border_color(line)
      .child(text(m.space?.name.toUpperCase() ?? 'NO SPACE', 15, '#b9e4db').font_bold().max_w('95%'))
      .child(text(m.active ? `${identity(m.active)}  ·  ${states[m.active.status]}` : m.tab?.name ?? '—', 10, muted).max_w('95%'))))
    .child(railSection('PERFORMANCE CONTROL', 25, v_flex().gap(2)
      .child(row().gap(5).child(cap('command', 'COMMANDS', () => run('app.palette'), 'orange'))
        .child(cap('settings', 'SETTINGS', () => run('app.settings'), 'cyan')))
      .child(row().gap(5).child(cap('back', '‹ EVENT', history.cursor > 0 && m.older))
        .child(cap('forward', 'EVENT ›', history.cursor + 1 < events.length && m.newer)))));
}

export function deck(m, view) {
  const width = view.width ?? 1600;
  return v_flex().size_full().bg('#191a1c').on_size_change(({width}, cx) => view.measure(width, cx))
    .child(mast(m, width)).when(!m.studio, el => el.child(div().id('control-scroll').flex_1().min_h(0).w_full().overflow_x_scrollbar().mode('hover')
      .child(v_flex().relative().flex_none().w_full().min_w(1240).h_full().child(wash('#222326', '#17181b'))
        .child(modules(m, view)).child(rail(m, view.history)))));
}
