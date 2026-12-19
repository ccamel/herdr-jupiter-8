import { div } from 'gpui-kit';
import { v_flex } from 'gpui-base';
import { closeOverlay, props, run } from 'herdr';
import { description, identity, modes, number, states } from './model.js';
import { cap, colors, control, display, led, line, muted, orange, print, row, slot, spectrum, stop, text, wash } from './hardware.js';

function channel(agent, i) {
  const on = agent?.focused;
  const mark = on ? orange : '#525356';
  const select = agent && (() => {
    if (props()?.overlay) closeOverlay(props().overlay);
    run('agent.focus', { terminal: agent.address });
  });
  return control(row().relative().h(43).px(7).gap(6).flex_none().border_1().border_color(mark)
    .bg(slot).shadow_sm(), `voice-${i}`, agent ? description(agent) : `Voice ${i} vacant`, select)
    .child(wash(on ? '#423329' : '#303134', on ? '#241f1b' : '#17181a'))
    .child(div().absolute().left(0).top(0).bottom(0).w(on ? 4 : 1).bg(mark))
    .child(row().relative().size(23).flex_none().justify_center().rounded(2).border_1().border_color(on ? orange : line)
      .bg(slot).shadow_md().child(text(String(i), 12, on ? orange : print)))
    .child(led(agent?.status))
    .child(v_flex().flex_1().min_w(0)
      .child(text(agent ? identity(agent).toUpperCase() : 'VACANT', 12, agent ? print : muted).font_bold())
      .when(Boolean(agent), el => el.child(text(`${agent.address}  /  ${agent.space_name}`, 10, muted))))
    .child(row().relative().w(79).h(22).flex_none().justify_center().rounded(2).bg(slot).border_1()
      .border_color(agent ? `${colors[agent.status]}88` : '#424347')
      .child(wash('#1c1d1e', '#08090b')).child(text(agent ? states[agent.status] : '—', 10, colors[agent?.status] ?? line)));
}

export function voices(m) {
  const { page, index, count } = m.voices;
  return v_flex().size_full().bg('#141517').p(6).pl(1)
    .child(v_flex().size_full().border_1().border_color(line).bg('#202123')
      .child(row().relative().h(40).px(10).flex_none().gap(8).border_b(1).border_color(line)
        .child(wash('#303134', '#191a1d')).child(text('VOICE ASSIGN', 12).font_extrabold().flex_1())
        .child(text('BANK', 9, muted)).child(display(index + 1, `Voice bank ${index + 1} of ${count}`)))
      .child(v_flex().id('channels').flex_1().min_h(0).p(6).gap(3).overflow_y_scrollbar().mode('hover')
        .children(Array.from({length: 8}, (_, i) => channel(page[i], i + 1)))
        .child(text(`${m.filtered.length} OF ${m.agents.length} VOICES   /   ${states[m.filter] ?? 'ALL'} FILTER`, 10, muted).mt(6).flex_none()))
      .child(row().h(35).flex_none().px(6).gap(4).border_t(1).border_color(line)
        .child(cap('prev-bank', '‹ BANK', index > 0 && (() => m.browse('voices', index - 1))))
        .child(text(`${index + 1} / ${count}`, 11).mx(4))
        .child(cap('next-bank', 'BANK ›', index + 1 < count && (() => m.browse('voices', index + 1))))
        .child(cap('voice-filter', (states[m.filter] ?? 'ALL'), m.nextFilter, 'cyan', false, 'Cycle voice filter'))));
}

function whiteKey(m, item, i) {
  const { mode, keys } = m;
  const agent = mode === 'voices';
  const selected = item && item === keys.selected;
  const name = item && (agent ? identity(item) : item.named || mode === 'spaces' ? item.name : `Tab ${item.index}`);
  const label = item ? (agent ? description(item) : `${mode}: ${name}`) : 'Unassigned';
  const action = item && (() => m.select(mode, item));
  const key = v_flex().relative().flex_1().h_full().min_w(0).justify_end().items_center().rounded_b(3)
    .bg('#858378').border_1().border_color(selected ? orange : slot);
  if (item) control(key, `white-${i}`, label, action);
  else key.accessibility_label(label);
  return key.child(div().absolute().left(0).top(selected ? 3 : 0).bottom(selected ? 1 : 4).right(0)
    .child(wash(selected ? '#f1ae4e' : item ? '#dfddd3' : '#b3b2ac', selected ? '#fff2d1' : item ? '#fffff7' : '#d2d1ca', 95)))
    .when(selected, el => el.child(div().absolute().bottom(0).h(3).w_full().bg(orange)))
    .child(text(name?.toUpperCase() ?? '—', m.studio ? 9 : 11, item ? '#191914' : '#787975').max_w('92%').font_bold().mb(m.studio ? 3 : 9));
}

function blackKey(at, label, action, enabled, small) {
  // These overlap real key edges, not an image or a row of equal buttons.
  const el = v_flex().absolute().left(`${at * 12.5 - 2.8}%`).top(0).w('5.6%').h(small ? '54%' : '62%')
    .justify_end().items_center().bg('#020203').border_1().border_color(slot).rounded_b(3).shadow_md();
  if (enabled) control(el, `black-${at}`, label, () => run(action));
  else el.id(`black-${at}`).tooltip(`${label} unavailable`).accessibility_label(`${label} unavailable`).on_mouse_down('left', stop);
  return el.child(div().absolute().left(2).right(2).top(1).bottom(4).child(wash('#323337', '#090a0c', 90)))
    .child(text(label, small ? 8 : 9, enabled ? print : '#85868a').mb(small ? 0 : 6));
}

export function keyboard(m) {
  const { studio, mode, keys } = m;
  const pages = keys.count;
  const start = Math.max(0, Math.min(keys.index - 1, pages - 3));
  const height = studio ? 24 : 29;
  const labels = ['TABS', 'SPACES', 'VOICES'];
  const section = (title, width, buttons, foot) => v_flex().flex_none().w(width).h_full().justify_center().gap(6).pr(12)
    .border_r(1).border_color(line).when(!studio, el => el.child(text(title, 11).font_bold()))
    .child(row().gap(3).children(buttons)).when(!studio, el => el.child(text(foot, 10, muted)));
  return div().id('key-scroll').size_full().border_t(2).border_color(line).bg('#17181b').overflow_x_scrollbar().mode('hover')
    .child(row().h_full().w_full().min_w(1090).flex_none().px(14).py(studio ? 3 : 8).gap(12)
      .child(section('KEY MODE', 195, modes.map((name, i) => cap(name, labels[i], () => m.keyMode(name),
        mode === name ? 'orange' : 'cream', mode === name, `Assign white keys to ${name}`, height)), `KEYBED   /   ${mode.toUpperCase()}`))
      .child(section('BANK / MEMORY', 222, [
        cap('keys-prev', '‹', keys.index > 0 && (() => m.browse(mode, keys.index - 1)), 'cream', false, 'Previous key bank', height),
        ...Array.from({length: 3}, (_, i) => {
          const n = start + i;
          const assigned = n < pages && keys.page.length > 0;
          return cap(`bank-${n}`, number(n + 1), assigned && (() => m.browse(mode, n)),
            n === keys.index ? 'orange' : spectrum[i + 1], assigned && n === keys.index,
            assigned ? `Key bank ${n + 1}` : 'No targets in this bank', height);
        }),
        cap('keys-next', '›', keys.index + 1 < pages && (() => m.browse(mode, keys.index + 1)), 'cream', false, 'Next key bank', height),
        cap('cmd', 'CMD', () => run('app.palette'), 'cyan', false, 'Commands', height),
      ], `BANK ${number(keys.index + 1)} OF ${number(pages)}   /   ${keys.page.length} ASSIGNED`))
      .child(row().relative().flex_1().h_full().min_w(0).bg(slot).gap(1)
        .children(Array.from({length: 8}, (_, i) => whiteKey(m, keys.page[i], i)))
        .child(blackKey(1, '‹ TAB', 'tab.prev', m.tabs.length > 1, studio))
        .child(blackKey(2, '› TAB', 'tab.next', m.tabs.length > 1, studio))
        .child(blackKey(4, '‹ SPC', 'space.prev', m.spaces.length > 1, studio))
        .child(blackKey(5, '› SPC', 'space.next', m.spaces.length > 1, studio))
        .child(blackKey(6, m.tab?.zoomed ? 'FIT' : 'ZOOM', 'pane.zoom', m.tab?.panes > 1, studio))));
}
