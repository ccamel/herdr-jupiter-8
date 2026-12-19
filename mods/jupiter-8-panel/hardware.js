import { Background, PathBuilder, div } from 'gpui-kit';
import { h_flex, v_flex } from 'gpui-base';
import { settings } from 'herdr';
import { clamp, number } from './model.js';

export const print = '#efede2', muted = '#aaa9a5', line = '#747575', slot = '#08090b', orange = '#ff792f';
export const colors = { working: '#ffad52', blocked: '#ff7064', done: '#94dd89', idle: '#aeafb3' };
export const spectrum = ['cream', 'yellow', 'orange', 'cyan', 'green'];
const plastic = {
  cream: ['#fffbed', '#c9c5ae'], yellow: ['#fff37a', '#dfb625'], orange: ['#ffbb6a', '#ed5c14'],
  cyan: ['#8fe1e3', '#39a7b4'], green: ['#ace4ae', '#61ac81'], dark: ['#424448', '#252629'],
};
export const row = () => h_flex().items_center();
export const text = (value, size = 10, color = print) => div().min_w(0).truncate().text_size(size).text_color(color).font_semibold().child(value);
export const stop = (_e, cx) => cx.stop_propagation();

// Native GPUI paths scale with their parent; terminal surfaces never receive a wash.
const rect = PathBuilder.fill().move_to(0, 0).line_to('100%', 0).line_to('100%', '100%').line_to(0, '100%').close().build();
export function wash(top, bottom, angle = 180, path = rect) {
  return globalThis.window.paint_path(path, Background.linear_gradient(angle, top, bottom))
    .absolute().top(0).left(0).size_full();
}

export function control(el, id, label, action) {
  el.id(id).accessibility_label(label).tooltip(label).on_mouse_down('left', stop);
  if (!action) return el.opacity(0.43);
  return el.role('button').tab_index(0).cursor_pointer()
    .hover(s => s.border_color(print)).focus(s => s.border_color('#88ecff')).active(s => s.opacity(0.73))
    .on_click(action).on_key_down((e, cx) => {
      if (e.key !== 'enter' && e.key !== 'space') return;
      cx.stop_propagation();
      action(e, cx);
    });
}

export function cap(id, label, action, tone = 'cream', selected = false, hint = label, height = 23) {
  const [top, bottom] = plastic[action ? tone : 'dark'];
  return control(row().relative().flex_1().min_w(0).h(height).justify_center().rounded(2).border_1()
    .border_color(selected ? orange : slot).bg(slot).shadow_sm(), id, hint, action)
    .child(div().absolute().left(1).right(1).top(selected ? 3 : 0).bottom(selected ? 1 : 3)
      .border_t(1).border_color('#ffffff77').child(wash(top, bottom)))
    .child(text(label, 10, action && tone !== 'dark' ? '#181716' : print).font_bold().mx(3).pt(selected ? 2 : 0));
}

export function led(status) {
  const color = colors[status];
  return row().size(13).flex_none().justify_center().rounded_full().bg(color ? `${color}24` : slot)
    .child(div().size(8).rounded_full().border_1().border_color(slot).bg(color ?? '#393b3c')
      .when(Boolean(color), el => el.child(div().size(3).rounded_full().bg('#ffffff9c'))));
}

const segments = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const bars = [[1,0,8,2], [9,1,2,8], [9,10,2,8], [1,17,8,2], [0,10,2,8], [0,1,2,8], [1,8.5,8,2]];
export function display(n, hint) {
  return row().h(29).flex_none().gap(3).px(7).bg('#100b09').border_1().border_color(line)
    .accessibility_label(hint).tooltip(hint).children(number(n).split('').map(digit =>
      div().relative().w(11).h(19).children(bars.map(([x,y,w,h], i) =>
        div().absolute().left(x).top(y).w(w).h(h).rounded(1)
          .bg(segments[digit].includes('abcdefg'[i]) ? '#ff6a38' : '#391c14')))));
}

export function fader(view, id, name, value, min, max, update, disabled, unit = ' PX') {
  const readout = disabled || `${Math.round(value)}${unit}`;
  const ticks = Array.from({length: 5}, (_, i) => div().absolute().left(6).top(7 + i * 12).w(24).h(1).bg(line));
  const move = (e, cx) => {
    const y = e.local_position?.y;
    if (y === undefined) return;
    const px = Math.round(max - clamp((y / settings().zoom - 7) / 48, 0, 1) * (max - min));
    if (px !== view.drag.value) { view.drag.value = px; update(px); cx.notify(); }
  };
  const track = div().id(id).relative().w(38).h(63).flex_none().border_1().border_color('#00000000')
    .accessibility_label(`${name}: ${readout}`).tooltip(`${name}: ${readout}`)
    .when(!disabled, el => el.cursor_ns_resize().tab_index(0).focus(s => s.border_color('#88ecff')).hover(s => s.border_color(line))
      .on_key_down((e, cx) => {
        if (e.key !== 'up' && e.key !== 'down') return;
        cx.stop_propagation();
        update(clamp(value + (e.key === 'up' ? 1 : -1) * (unit ? 8 : 1), min, max));
        cx.notify();
      })
      .on_mouse_down('left', (e, cx) => { stop(e, cx); view.drag = { id, value }; move(e, cx); cx.notify(); })
      .on_window_mouse_move((e, cx) => {
        if (view.drag?.id !== id) return;
        if (e.pressed_button === 'left') move(e, cx);
        else { view.drag = null; cx.notify(); }
      })
      .on_window_mouse_up('left', (e, cx) => {
        if (view.drag?.id !== id) return;
        move(e, cx); view.drag = null; cx.notify();
      }))
    .children(ticks).child(div().absolute().left(15).top(3).w(6).h(57).rounded(2).bg(slot))
    .child(v_flex().absolute().top(1 + 48 * clamp((max - value) / (max - min), 0, 1)).left(4).w(28).h(13)
      .border(2).border_color(slot).rounded(2).bg(disabled ? line : view.drag?.id === id ? orange : print).shadow_md()
      .justify_center().child(div().h(2).bg('#545556')));
  return v_flex().items_center().flex_none().opacity(disabled ? 0.55 : 1).child(text(name, 9)).child(track).child(text(readout, 10));
}

export function dial(view, id, label, index, count, action, choose) {
  const held = view.turn?.id === id;
  const position = held ? view.turn.position : index < 0 || count < 2 ? 0.5 : index / (count - 1);
  const a = (position * 1.5 - 0.75) * Math.PI;
  const marks = Array.from({length: 11}, (_, i) => {
    const angle = (i * 0.15 - 0.75) * Math.PI;
    return div().absolute().size(2).rounded(1).left(25 + 24 * Math.sin(angle)).top(25 - 24 * Math.cos(angle)).bg(muted);
  });
  const knob = row().relative().size(54).flex_none().justify_center().rounded_full().border_1().border_color(held ? orange : '#00000000')
    .id(id).accessibility_label(label).tooltip(action ? `${label} · Click or drag vertically` : 'No other pane')
    .when(!action, el => el.opacity(0.48).on_mouse_down('left', stop))
    .when(Boolean(action), el => el.cursor_ns_resize().tab_index(0).role('button')
      .focus(s => s.border_color('#88ecff')).hover(s => s.border_color(line))
      .on_key_down((e, cx) => {
        if (!['enter', 'space', 'up', 'down'].includes(e.key)) return;
        cx.stop_propagation();
        if (e.key === 'down') choose((index + count - 1) % count);
        else action();
      })
      .on_mouse_down('left', (e, cx) => {
        stop(e, cx);
        view.turn = { id, y: e.position.y, start: position, position };
        cx.notify();
      })
      .on_window_mouse_move((e, cx) => {
        const turn = view.turn;
        if (turn?.id !== id) return;
        if (e.pressed_button !== 'left') view.turn = null;
        else turn.position = clamp(turn.start + (turn.y - e.position.y) / (64 * settings().zoom), 0, 1);
        cx.notify();
      })
      .on_window_mouse_up('left', (e, cx) => {
        const turn = view.turn;
        if (turn?.id !== id) return;
        view.turn = null;
        const target = Math.round(turn.position * (count - 1));
        if (Math.abs(turn.y - e.position.y) < 3) action();
        else if (target !== index) choose(target);
        cx.notify();
      }));
  return knob
    .children(marks).child(div().relative().size(41).rounded_full().shadow_md().border_1().border_color(print).bg('#111214')
      .child(div().absolute().top(2).left(2).size(34).rounded_full().bg('#333437'))
      .child(div().absolute().top(4).left(5).size(30).rounded_full().bg('#27282b'))
      .children([8,10,12,14,16].map(r => div().absolute().size(3).rounded_full().bg(print)
        .left(18 + r * Math.sin(a)).top(18 - r * Math.cos(a)))));
}
