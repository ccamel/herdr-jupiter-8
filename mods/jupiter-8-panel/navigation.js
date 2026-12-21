import { div } from 'gpui-kit';
import { v_flex } from 'gpui-base';
import { closeOverlay, props, run, settings } from 'herdr';
import { description, identity, modes, number, states } from './model.js';
import { cap, colors, control, dial, display, led, line, muted, orange, print, row, slot, spectrum, stop, text, wash } from './hardware.js';

function selectVoice(agent) {
  if (props()?.overlay) closeOverlay(props().overlay);
  run('agent.focus', { terminal: agent.address });
}

function channel(agent, i, compact) {
  const on = agent?.focused;
  const mark = on ? orange : '#696968';
  const select = agent && (() => selectVoice(agent));
  return control(row().relative().h(compact ? 30 : 36).px(6).gap(5).flex_none().border_1().rounded(3).border_color(mark)
    .bg(slot).shadow_sm(), `voice-${i}`, agent ? `Voice ${i} · ${description(agent)}${on ? ' · Selected' : ''}` : `Voice ${i} vacant`, select)
    .child(wash(on ? '#37291f' : '#212123', on ? '#1d1813' : '#0f0f11'))
    .child(div().absolute().left(0).top(0).bottom(0).w(on ? 4 : 1).bg(mark))
    .child(row().relative().size(22).flex_none().justify_center().rounded(3).border_1().border_color(on ? orange : '#c4c4c1')
      .bg(slot).shadow_md().child(text(String(i), 12, on ? orange : print)))
    .child(led(agent?.status))
    .child(v_flex().flex_1().min_w(0)
      .child(text(agent ? identity(agent).toUpperCase() : 'VACANT', 12, agent ? print : muted).font_bold())
      .when(Boolean(agent) && !compact, el => el.child(text(`${agent.address}  /  ${agent.space_name}`, 9, muted))))
    .child(row().relative().w(78).h(21).flex_none().justify_center().rounded(2).bg(slot).border_1()
      .border_color(agent ? `${colors[agent.status]}bb` : '#424347')
      .child(wash(agent ? `${colors[agent.status]}28` : '#181818', '#08090b'))
      .child(text(agent ? states[agent.status] : '—', 10, colors[agent?.status] ?? line).font_bold()));
}

export function voices(m, view) {
  const { page, index, count } = m.voices;
  return v_flex().id('voices').size_full().bg('#0c0d0e').p(4).pl(1)
    .when(Boolean(view.voiceFocus), el => el.role('dialog').accessibility_label('Voice Assign')
      .track_focus(view.voiceFocus).on_key_down((e, cx) => {
        const key = e.keystroke;
        if (key === 'escape') closeOverlay(props().overlay);
        else if (key === 'left' && index > 0) m.browse('voices', index - 1);
        else if (key === 'right' && index + 1 < count) m.browse('voices', index + 1);
        else if (key === 'f') m.nextFilter();
        else if (/^[1-8]$/.test(key) && page[Number(key) - 1]) selectVoice(page[Number(key) - 1]);
        else return;
        cx.stop_propagation();
      }))
    .on_size_change(({height}, cx) => {
      const compact = height / settings().zoom < 415;
      if (view.short !== compact) { view.short = compact; cx.notify(); }
    })
    .child(v_flex().size_full().rounded(4).border_1().border_color('#adada9').bg('#151517')
      .child(row().relative().h(36).px(8).flex_none().gap(8).border_b(1).border_color(line)
        .child(wash('#2c2d2e', '#121213')).child(text('VOICE ASSIGN', 14).font_extrabold().flex_1())
        .child(text('BANK', 10, muted)).child(display(index + 1, `Voice bank ${index + 1} of ${count}`)))
      .when(Boolean(view.voiceFocus), el => el.child(text('1–8 SELECT   /   ← → BANK   /   F FILTER   /   ESC CLOSE', 10, '#88ecff').mx(6).mt(4).flex_none()))
      .child(v_flex().id('channels').flex_1().min_h(0).p(4).gap(2).overflow_y_scrollbar().mode('hover')
        .children(Array.from({length: 8}, (_, i) => channel(page[i], i + 1, m.studio || view.short)))
        .child(text(`${m.voices.total} OF ${m.agents.length} VOICES   /   ${states[m.filter] ?? 'ALL'} FILTER`, 10, muted).mt(3).flex_none()))
      .child(row().h(34).flex_none().px(5).gap(3).border_t(1).border_color(line)
        .child(cap('prev-bank', '‹ BANK', index > 0 && (() => m.browse('voices', index - 1))))
        .child(text(`${index + 1} / ${count}`, 11).mx(3))
        .child(cap('next-bank', 'BANK ›', index + 1 < count && (() => m.browse('voices', index + 1))))
        .child(cap('voice-filter', (states[m.filter] ?? 'ALL'), m.nextFilter, 'cyan', false, 'Cycle voice filter'))));
}

function whiteKey(m, item, i) {
  const { mode, keys, shortKeys } = m;
  const agent = mode === 'voices';
  const selected = item && item === keys.selected;
  const name = item && (agent ? identity(item) : item.named || mode === 'spaces' ? item.name : `Tab ${item.index}`);
  const label = item ? `Key ${i + 1} · ${agent ? description(item) : `${mode}: ${name}`}${selected ? ' · Selected' : ''}` : 'Unassigned';
  const key = v_flex().relative().flex_1().h_full().min_w(0).justify_end().items_center().rounded_b(3)
    .bg('#77746e').border_1().border_color(selected ? orange : '#141316');
  if (item) control(key, `white-${i}`, label, () => m.select(mode, item));
  else key.accessibility_label(label);
  const lip = shortKeys || selected ? 1 : 5;
  return key.child(div().absolute().left(0).right(0).top(selected ? 3 : 0).bottom(lip)
    .child(wash(selected ? '#e8bb76' : item ? '#c9c2b8' : '#b1aea9', selected ? '#fff4c3' : item ? '#f8f1e1' : '#e4e1dd'))
    .child(wash('#00000013', '#ffffff32', 90))
    .child(div().absolute().left(0).right(0).bottom(0).h(1).bg('#ffffffb9'))
    .when(Boolean(item), el => el.child(div().absolute().top('30%').left(0).right(0).bottom(0)
      .child(wash('#fff0bb00', selected ? '#ffbf487f' : '#fff6cf66'))))
    .when(selected, el => el.child(div().absolute().left(2).right(2).top('24%').bottom('12%')
      .child(wash('#ffeb9300', '#ffffcfde')))))
    .when(selected, el => el.child(div().absolute().bottom(0).h(shortKeys ? 2 : 4).w_full().bg(orange)))
    .when(Boolean(item), el => el.child(text(name.toUpperCase(), shortKeys ? 9 : 10, '#151411').max_w('94%').font_bold().mb(shortKeys ? 1 : 15)));
}

function blackKey(m, at, hint, action, label) {
  // Offset the outer accidentals away from the centre of each group, as on a piano.
  const offset = [0, -0.065, 0.065, 0, -0.09, 0, 0.09][at % 7];
  const step = 100 / (m.studio ? 8 : 16);
  const depth = m.shortKeys ? 2 : 10;
  const el = v_flex().absolute().left(`${(at + offset - 0.29) * step}%`).top(0).w(`${step * 0.58}%`).h(m.shortKeys ? '49%' : '61%')
    .justify_end().items_center().bg('#030304').border_1().border_color('#020203').rounded_b(2).shadow_md();
  if (action) control(el, `black-${at}`, hint, action);
  else el.id(`black-${at}`).tooltip(`${hint} unavailable`).accessibility_label(`${hint} unavailable`).on_mouse_down('left', stop);
  return el.child(div().absolute().left(1).right(1).top(0).bottom(1).child(wash('#37383a', '#09090b', 90)))
    .child(div().absolute().left(3).right(3).top(0).bottom(depth).border_b(1).border_color('#48484b')
      .child(wash('#070709', '#232326')).child(wash('#ffffff0f', '#00000046', 95)))
    .when(!m.shortKeys, key => key.child(div().absolute().bottom(1).left(4).right(4).h(8).child(wash('#080809', '#202022'))))
    .child(text(label, m.shortKeys ? 9 : 10, action ? print : '#9a9a9c').mb(m.shortKeys ? 0 : 13));
}

function manual(m) {
  const { studio, keys, mode } = m;
  const tabs = m.tabs.length > 1, spaces = m.spaces.length > 1;
  return row().relative().flex_1().h_full().min_w(0).bg(slot).border(2).border_color('#040405').rounded(3)
    .children(Array.from({length: studio ? 8 : 16}, (_, i) => whiteKey(m, m.keyTargets[i], i)))
    .child(blackKey(m, 1, 'Previous tab', tabs && (() => run('tab.prev')), '‹ T'))
    .child(blackKey(m, 2, 'Next tab', tabs && (() => run('tab.next')), 'T ›'))
    .child(blackKey(m, 4, 'Previous space', spaces && (() => run('space.prev')), '‹ S'))
    .child(blackKey(m, 5, 'Next space', spaces && (() => run('space.next')), 'S ›'))
    .child(blackKey(m, 6, m.tab?.zoomed ? 'Restore split' : 'Zoom pane', m.tab?.panes > 1 && (() => run('pane.zoom')), m.tab?.zoomed ? 'FIT' : 'Z'))
    .when(!studio, el => el
      .child(blackKey(m, 8, 'Previous bank', keys.index > 0 && (() => m.browse(mode, keys.index - 1)), '‹ B'))
      .child(blackKey(m, 9, 'Next bank', keys.index + 1 < keys.count && (() => m.browse(mode, keys.index + 1)), 'B ›'))
      .child(blackKey(m, 11, 'Previous voice', m.prevVoice, '‹ V'))
      .child(blackKey(m, 12, 'Next voice', m.nextVoice, 'V ›'))
      .child(blackKey(m, 13, 'Next pane', m.nextPane, 'P'))
      .child(blackKey(m, 15, 'Open Commands', () => run('app.palette'), 'C')))
    .child(div().absolute().top(0).left(0).right(0).h(m.shortKeys ? 3 : 13).child(wash('#000000aa', '#00000000')));
}

export function keyboard(m, view) {
  const { shortKeys, mode, keys } = m;
  const pages = keys.count;
  const count = shortKeys ? 3 : 8;
  const start = Math.floor(keys.index / count) * count;
  const labels = ['TABS', 'SPACES', 'VOICES'];
  const change = delta => () => m.browse(mode, keys.index + delta);
  const memory = row().relative().gap(2).when(!shortKeys, el => el.p(5).border_1().border_color(line).rounded(4).bg(slot))
    .children(Array.from({length: count}, (_, i) => {
      const n = start + i;
      const assigned = n < pages && keys.page.length > 0;
      return cap(`bank-${n}`, number(n + 1), assigned && change(n - keys.index), n === keys.index ? 'orange' : spectrum[(i + 1) % 5],
        assigned && n === keys.index, assigned ? `Key bank ${n + 1}` : 'No targets in this bank', shortKeys ? 24 : 40);
    }));
  const index = modes.indexOf(mode);
  return div().id('key-scroll').size_full().border_t(2).border_color('#adada9').bg('#151516').overflow_x_scrollbar().mode('hover')
    .child(row().relative().h_full().w_full().min_w(m.studio ? 870 : 1170).flex_none().px(shortKeys ? 6 : 12).py(shortKeys ? 0 : 7).gap(shortKeys ? 5 : 12)
      .child(wash('#262627', '#0e0e0f'))
      .child(row().w(shortKeys ? 172 : 183).h_full().flex_none().gap(6).pr(7).border_r(1).border_color(line)
        .when(!shortKeys, el => el.child(v_flex().items_center().gap(5).child(text('SESSION', 12)).child(text('SELECT', 10, muted))
          .child(dial(view, 'key-mode', 'Assign white keys', index, modes.length, () => m.keyMode(modes[(index + 1) % modes.length]), i => m.keyMode(modes[i])))))
        .child(div().flex().flex_1().gap(3).when(!shortKeys, el => el.flex_col()).children(modes.map((name, i) => row().flex_1().min_w(0)
          .child(cap(name, labels[i], () => m.keyMode(name), mode === name ? 'orange' : 'cream', mode === name, `Assign white keys to ${name}`, shortKeys ? 24 : 31))))))
      .child(div().flex().flex_none().w(shortKeys ? 254 : 284).gap(shortKeys ? 3 : 9).when(!shortKeys, el => el.flex_col()
        .child(row().justify_between().child(text('BANK', 12)).child(text(`${number(keys.index + 1)} / ${number(pages)}   ·   ${m.keyTargets.length} ASSIGNED`, 10, muted))))
        .child(memory.when(shortKeys, el => el.flex_1()))
        .child(row().gap(3).when(shortKeys, el => el.flex_1()).when(!shortKeys, el => el.px(27).child(text('OCT', 11).mr(7)))
          .child(cap('keys-prev', '−', keys.index > 0 && change(-1), 'dark', false, 'Previous key bank', shortKeys ? 24 : 32))
          .child(cap('cmd', 'CMD', () => run('app.palette'), 'cyan', false, 'Commands', shortKeys ? 24 : 32))
          .child(cap('keys-next', '+', keys.index + 1 < pages && change(1), 'dark', false, 'Next key bank', shortKeys ? 24 : 32))))
      .child(manual(m)));
}
