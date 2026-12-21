import { div, image, PathBuilder } from 'gpui-kit';
import { v_flex } from 'gpui-base';
import { run, settings, window } from 'herdr';
import { description, filters, identity, number, states } from './model.js';
import { cap, colors, dial, display, fader, led, line, muted, orange, print, row, slot, spectrum, text, wash } from './hardware.js';

// One native path per finish, independent of viewport width.
function grille() {
  const path = PathBuilder.fill();
  for (let i = 0; i < 92; i++) {
    const x = `${i * 100 / 92}%`, end = `${(i + 0.55) * 100 / 92}%`, mid = `${(i + 0.275) * 100 / 92}%`;
    path.move_to(x, '8%').curve_to(end, '8%', mid, '-7%').line_to(end, '92%')
      .curve_to(x, '92%', mid, '107%').close();
  }
  return path.build();
}
function grain() {
  const p = PathBuilder.stroke(0.65);
  for (let i = 0; i < 130; i++) {
    const y = `${i * 0.77}%`, start = (i * 43 % 119) - 20;
    p.move_to(`${Math.max(start, 0)}%`, y).line_to(`${Math.min(start + 24 + i % 31, 100)}%`, y);
  }
  return p.build();
}
const vents = grille(), brushing = grain();

function emblem() {
  return row().gap(8).flex_none().accessibility_label('Herdr')
    .child(div().relative().w(37).h(16).border(2).border_color(print)
      .child(div().absolute().left(3).top(3).w(25).h(12).border_l(2).border_t(2).border_color(print))
      .child(div().absolute().left(8).top(7).w(22).h(8).border_l(2).border_t(2).border_color(print)))
    .child(text('HERDR', 22).font_black());
}

function mast(m, width) {
  const w = window();
  const pad = w?.platform === 'macos' && !w.fullscreen ? 82 / settings().zoom : 16;
  const compact = width < 900, selected = m.active;
  const tiny = width < 300 + (m.studio ? pad : 20);
  const switches = row().flex_none().gap(3).w(tiny ? 168 : compact ? 244 : 319)
    .child(cap('spaces-panel', compact ? 'SPC' : 'SPACES', m.toggleSpaces, 'cream', !m.sidebar?.hidden, 'Show or hide spaces', 26))
    .child(cap('voice-panel', compact ? 'VOX' : 'VOICES', m.toggleVoices, 'cyan', !m.voiceNode?.hidden, 'Show or hide Voice Assign', 26))
    .child(cap('fold', m.folded ? (tiny ? 'BACK' : 'RESTORE') : 'FOLD', m.fold, 'yellow', Boolean(m.folded), 'Fold or restore side panels and keys', 26))
    .child(cap('mode', tiny ? (m.studio ? 'PERF' : 'STU') : m.studio ? 'PERFORM' : 'STUDIO', m.toggle, 'orange', false, m.studio ? 'Switch to Performance' : 'Switch to Studio', 26));
  const brandWidth = m.studio ? 137 : compact ? 163 : 239;
  return row().relative().w_full().h(m.studio ? 40 : 76).flex_none().pl(m.studio ? pad : 20).pr(14).gap(12)
    .border_b(2).border_color(m.studio ? orange : '#bbbcb8')
    .child(wash('#101113', '#2b2b2b')).child(wash('#ffffff0d', '#ffffff21', 95, brushing))
    .when(!m.studio && width > 410, el => el.child(div().absolute().left(Math.max(132, pad)).right(brandWidth + 43).top(4).h(36)
      .child(div().absolute().top(1.4).left(1).size_full().child(wash('#363738', '#636362', 180, vents)))
      .child(wash('#020203', '#0b0b0c', 180, vents))))
    .when(width > (m.studio ? 720 : 470), el => el.child(div().flex_none().when(!m.studio, x => x.mt(36)).child(emblem())))
    .child(div().relative().flex_1().min_w(0).when(m.studio && width > 1090, el => el.h(19)
      .child(wash('#070708', '#111112', 180, vents))))
    .when(m.studio && width > 580, el => el.child(row().gap(6).min_w(0).max_w('39%')
      .child(text(`B${number(m.voices.index + 1)}`, 11, orange).flex_none())
      .when(!compact, x => x.child(text(m.space?.name.toUpperCase() ?? 'NO SPACE', 12)))
      .child(led(selected?.status)).child(text(selected ? `${identity(selected)} · ${states[selected.status]}` : 'NO VOICE', 11))
      .child(led(m.counts.blocked ? 'blocked' : null)).child(text(`${m.counts.blocked} NEED`, 10).flex_none())))
    .child(switches.when(!m.studio, el => el.mt(39)))
    .when(width > (m.studio ? 980 : 660), el => el.child(image('mods/jupiter-8-panel/wordmark.svg')
      .flex_none().w(brandWidth).h(brandWidth / 5).accessibility_label('JUPITER-8')));
}

function section(title, subtitle, width, body) {
  return v_flex().w(`${width}%`).h_full().flex_none().px(4).border_r(1).border_color('#9d9d99')
    .child(row().relative().h(24).flex_none().justify_center().border_1().border_color('#ff893a').rounded(2)
      .child(wash('#ff731d', '#e9500c')).child(text(subtitle ? `${title} / ${subtitle}` : title, 12, slot).font_black()))
    .child(row().flex_1().justify_center().gap(5).px(3).child(body));
}

function lamp(label, status) {
  return row().gap(4).h(21).child(led(status)).child(text(label, 10));
}

function modules(m, view) {
  const sidebar = m.sidebar, voice = m.voiceNode;
  const width = sidebar?.size?.px ?? 0;
  const space = m.spaces.indexOf(m.space);
  const start = Math.floor(Math.max(0, space) / 3) * 3;
  const history = view.history;
  const steps = Math.min(history.limit, history.events.length);
  const pane = m.panes.findIndex(p => p.focused);
  const place = m.voices.page.indexOf(m.active);
  const first = m.voices.page.slice(place >= 4 ? 4 : 0, place >= 4 ? 8 : 4);
  const filter = name => cap(`filter-${name}`, ({all:'ALL',working:'WORK',blocked:'NEED',done:'DONE',idle:'IDLE'})[name],
    () => m.filterBy(name), m.filter === name ? 'orange' : 'cream', m.filter === name, `Filter: ${states[name] ?? 'all voices'}`, 24);
  const rotary = (label, knob, value) => v_flex().flex_none().items_center().child(text(label, 10)).child(knob).child(text(value, 10));
  return row().h(136).flex_none().px(7).py(5)
    .child(section('MASTER', '', 6.5, rotary('MODE', dial(view, 'master', 'Switch to Studio', 0, 2, m.toggle, m.toggle), 'PERFORM')))
    .child(section('LFO', 'ACTIVITY', 11, row().gap(5)
      .child(fader(view, 'history', 'STEPS', history.limit, 1, 8, n => history.resize(n), null, ''))
      .child(v_flex().min_w(0).child(text('OBSERVED', 9, muted))
        .child(lamp(`${steps} ${steps === 1 ? 'EVENT' : 'EVENTS'}`, history.events.at(-1)?.status))
        .child(lamp('NEEDS YOU', m.counts.blocked ? 'blocked' : null)).child(lamp('DONE', m.counts.done ? 'done' : null)))))
    .child(section('VCO-1', 'SPACES', 17, row().w_full().gap(3)
      .child(rotary('SELECT', dial(view, 'space', 'Select space', space, m.spaces.length,
        m.spaces.length > 1 && (() => run('space.next')), i => m.select('spaces', m.spaces[i])), number(space + 1)))
      .child(v_flex().flex_1().min_w(0).gap(2)
        .children(m.spaces.slice(start, start + 3).map(s => row().child(cap(`space-${s.id}`, s.name.toUpperCase(),
          () => m.select('spaces', s), s.active ? 'orange' : 'cream', s.active, s.name))))
        .when(!m.spaces.length, el => el.child(text('NO SPACE'))))
      .child(fader(view, 'sidebar-size', 'WIDTH', width, 160, 480, n => m.resize('sidebar', n),
        !sidebar || sidebar.hidden ? 'HIDDEN' : width < 160 ? 'RAIL' : null))))
    .child(section('VCO-2', 'AGENTS', 15, row().w_full().gap(6)
      .child(v_flex().w(62).flex_none().items_center().gap(2)
        .child(display(place + 1, place < 0 ? 'No selected voice in this bank' : description(m.active)))
        .child(row().w_full().child(cap('voice-prev', '‹ PREV', m.prevVoice)))
        .child(row().w_full().child(cap('voice-next', 'NEXT ›', m.nextVoice))))
      .child(v_flex().flex_1().min_w(0).child(text(`BANK ${number(m.voices.index + 1)}`, 9, muted))
        .children(first.map(a => lamp(identity(a).toUpperCase(), a.status).tooltip(description(a))))
        .when(!first.length, el => el.child(text('NO MATCH', 10, muted))))))
    .child(section('HPF', '', 6.5, rotary('FOCUS', dial(view, 'pane', 'Focus next pane', pane, m.panes.length, m.nextPane, m.focusPane),
      `PANE ${pane < 0 ? '—' : pane + 1}`)))
    .child(section('VCF', 'FILTER', 16, row().w_full().gap(4)
      .child(rotary('TYPE', dial(view, 'filter', 'Filter voices', filters.indexOf(m.filter), filters.length,
        m.nextFilter, i => m.filterBy(filters[i])), `${m.voices.total} / ${m.agents.length}`))
      .child(v_flex().flex_1().min_w(0).gap(2).child(row().gap(2).children(filters.slice(0, 2).map(filter)))
        .child(row().gap(2).children(filters.slice(2, 4).map(filter))).child(row().child(filter('idle'))))))
    .child(section('VCA', 'OUT', 8, row().gap(3)
      .child(fader(view, 'voice-size', 'VOICES', voice?.size?.px ?? 292, 246, 400,
        n => m.resize('voice-assign', n), !voice || voice.hidden ? 'HIDDEN' : null))
      .child(fader(view, 'panel-size', 'PANEL', m.panel?.size?.px ?? 368, 280, 900,
        n => m.resize('panel', n), !m.panel || m.panel.hidden ? 'OFF' : null))))
    .child(section('ENV-1', 'STATES', 10, v_flex().children(Object.entries(states).map(([s, label]) =>
      lamp(`${m.counts[s]} ${label}`, m.counts[s] ? s : null)))))
    .child(section('ENV-2', 'SESSION', 10, v_flex().min_w(0).gap(4)
      .child(text(m.space ? (m.space.machine ?? 'LOCAL').toUpperCase() : 'NO SPACE', 11))
      .child(text(`${m.spaces.length} SPACES`, 10, muted)).child(text(`${m.tabs.length} TABS`, 10, muted))
      .child(text(`${m.agents.length} VOICES`, 10, muted))));
}

function railSection(label, width, content) {
  return v_flex().w(`${width}%`).h_full().flex_none().px(10).justify_center().gap(3).border_r(1).border_color(line)
    .child(text(label, 11).font_bold()).child(content);
}

function lcd(m) {
  const screw = () => row().size(12).rounded_full().justify_center().bg('#969896').border(2).border_color('#171719')
    .child(div().w(6).h(2).bg('#292929'));
  const bolts = () => v_flex().h_full().flex_none().justify_between().child(screw()).child(screw());
  return row().relative().w('19%').h_full().flex_none().px(6).py(5).gap(5).rounded(4).border(2).border_color(slot)
    .child(wash('#8b8c8a', '#454649')).child(bolts())
    .child(v_flex().relative().flex_1().min_w(0).h_full().justify_center().px(10).rounded(3).border(3).border_color('#151617')
      .child(wash('#243638', '#496065')).child(text(m.space?.name.toUpperCase() ?? 'NO SPACE', 15, '#def9f7').font_bold())
      .child(text(m.active ? `${identity(m.active)} · ${states[m.active.status]}` : m.tab?.name ?? '—', 11, '#c1dada')))
    .child(bolts());
}

function rail(m, history) {
  const events = history.visible();
  const describe = e => `${e.label}   /   ${states[e.before]} → ${states[e.status]}`;
  const current = events[history.cursor];
  const base = Math.floor(((m.space?.index ?? 1) - 1) / 6) * 6;
  return row().relative().flex_none().h(77).py(4).mx(12).rounded(6).border_1().border_color('#adadaa')
    .child(wash('#232425', '#0e0e0f'))
    .child(railSection('ARPEGGIO   /   OBSERVED CHANGES', 29,
      v_flex().gap(2).child(row().gap(3).children(Array.from({length: 8}, (_, i) => {
        const event = events[i];
        return cap(`event-${i}`, String(i + 1), event && ((_e, cx) => { history.cursor = i; cx.notify(); }),
          history.cursor === i ? 'orange' : 'yellow', Boolean(event && history.cursor === i), event ? describe(event) : 'No observation', 33);
      }))).child(text(current ? describe(current) : 'NO TRANSITIONS OBSERVED', 10, colors[current?.status] ?? muted)
        .tooltip('Last eight observed changes only. Snapshots can miss transitions. Cleared on reload.'))))
    .child(railSection('PATCH SELECT   /   SPACES', 21,
      v_flex().gap(2).child(row().gap(3).children(Array.from({length: 6}, (_, i) => {
        const s = m.spaces[base + i];
        return cap(`patch-${i}`, number(base + i + 1), s && (() => m.select('spaces', s)),
          spectrum[(i + 1) % 5], s?.active, s?.name ?? 'No space assigned', 33);
      }))).child(text(`MEMORY ${number(base / 6 + 1)}   /   ${m.space?.name ?? 'NO SPACE'}`, 10, muted))))
    .child(lcd(m))
    .child(railSection('EVENT', 13, row().gap(3)
      .child(cap('back', '‹ PREV', history.cursor > 0 && m.older, 'cream', false, 'Previous observation', 35))
      .child(cap('forward', 'NEXT ›', history.cursor + 1 < events.length && m.newer, 'cream', false, 'Next observation', 35))))
    .child(railSection('CONTROL', 18, row().gap(3)
      .child(cap('command', 'COMMANDS', () => run('app.palette'), 'yellow', false, 'Commands', 35))
      .child(cap('settings', 'SETTINGS', () => run('app.settings'), 'cyan', false, 'Settings', 35))));
}

export function deck(m, view) {
  const width = view.width ?? 1600;
  return v_flex().id('deck').size_full().bg('#111214').on_size_change(({width}, cx) => view.measure(width, cx))
    .child(mast(m, width)).when(!m.studio, el => el.child(div().id('control-scroll').flex_1().min_h(0).w_full().overflow_scrollbar().mode('hover')
      .child(v_flex().relative().flex_none().w_full().min_w(1280).min_h(213).h_full().child(wash('#161719', '#101011'))
        .child(wash('#ffffff05', '#ffffff0b', 100, brushing)).child(modules(m, view)).child(rail(m, view.history)))));
}
