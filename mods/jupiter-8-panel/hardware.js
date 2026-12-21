import { Background, PathBuilder, div, image } from 'gpui-kit';
import { h_flex, v_flex } from 'gpui-base';
import { settings } from 'herdr';
import { clamp, number } from './model.js';

export const print = '#efede2', muted = '#b8b8b5', line = '#888986', slot = '#060607', orange = '#ff792f';
export const colors = { working: '#ffb045', blocked: '#ff7160', done: '#97ec83', idle: '#b6b7b8' };
export const spectrum = ['cream', 'yellow', 'orange', 'green', 'cyan'];
const plastic = {
  cream: ['#fffef6', '#dfd7bb'], yellow: ['#fff689', '#ffcb08'], orange: ['#ffbe48', '#ff5e0b'],
  cyan: ['#85f5f3', '#12b7c6'], green: ['#aafa87', '#3ac65c'], dark: ['#555557', '#27272a'],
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
  if (!action) return el.opacity(0.62);
  return el.role('button').tab_index(0).cursor_pointer()
    .hover(s => s.border_color(print)).focus(s => s.border_color('#88ecff').bg('#125568')).active(s => s.opacity(0.73))
    .on_click(action).on_key_down((e, cx) => {
      if (e.keystroke !== 'enter' && e.keystroke !== 'space') return;
      cx.stop_propagation();
      action(e, cx);
    });
}

export function cap(id, label, action, tone = 'cream', selected = false, hint = label, height = 25) {
  const [top, bottom] = plastic[action ? tone : 'dark'];
  return control(row().relative().flex_1().min_w(0).h(height).justify_center().rounded(3).border_1()
    .border_color(selected ? orange : '#030304').bg(slot).shadow_md(), id, hint, action)
    .child(div().absolute().left(1).right(1).top(selected ? 3 : 1).bottom(1).rounded(2).bg(bottom)
      .child(wash('#ffffff52', '#000000ac')))
    .child(div().absolute().left(2).right(2).top(selected ? 4 : 2).bottom(selected ? 2 : 4)
      .child(wash(top, bottom))
      .child(wash('#ffffff40', '#00000021', 115))
      .child(div().absolute().top(0).left(0).right(0).h(1).bg('#ffffffcc')))
    .when(selected, el => el.child(div().absolute().top(0).left(4).right(4).h(2).bg('#ffb34d')))
    .child(text(label, 10, action && tone !== 'dark' ? '#131313' : print).font_bold().mx(3).pt(selected ? 3 : 0));
}

export function led(status) {
  const color = colors[status];
  const lit = color && status !== 'idle';
  return row().size(16).flex_none().justify_center().rounded_full().bg(lit ? `${color}21` : '#0a0a0b')
    .child(row().size(12).rounded_full().justify_center().bg(lit ? `${color}65` : '#404041')
      .child(div().size(9).rounded_full().border_1().border_color(lit ? color : slot)
        .bg(lit ? color : color ? '#858689' : '#222325')
        .child(div().ml(1).size(4).rounded_full().bg(lit ? '#ffffdede' : '#ffffff52'))));
}

const segments = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const bars = [[1,0,8,2], [9,1,2,8], [9,10,2,8], [1,17,8,2], [0,10,2,8], [0,1,2,8], [1,8.5,8,2]];
export function display(n, hint) {
  return row().h(29).flex_none().gap(4).px(7).rounded(3).bg('#130907').border_1().border_color('#68615b')
    .accessibility_label(hint).tooltip(hint).children(number(n).split('').map(digit =>
      div().relative().w(11).h(19).children(bars.map(([x,y,w,h], i) =>
        div().absolute().left(x).top(y).w(w).h(h).rounded(1)
          .bg(segments[digit].includes('abcdefg'[i]) ? '#ff7537' : '#391c14')))));
}

export function fader(view, id, name, value, min, max, update, disabled, unit = ' PX') {
  const readout = disabled || `${Math.round(value)}${unit}`;
  const ticks = Array.from({length: 11}, (_, i) => div().absolute().left(i % 5 ? 7 : 3)
    .top(7 + i * 5).w(i % 5 ? 22 : 30).h(1).bg(i % 5 ? '#787977' : '#d1d0c9'));
  const move = (e, cx) => {
    const y = e.local_position?.y;
    if (y === undefined) return;
    const px = Math.round(max - clamp((y / settings().zoom - 8) / 50, 0, 1) * (max - min));
    if (px !== view.drag.value) { view.drag.value = px; update(px); cx.notify(); }
  };
  const track = div().id(id).relative().w(38).h(67).flex_none().border_1().border_color('#00000000')
    .accessibility_label(`${name}: ${readout}`).tooltip(disabled ? `${name}: ${readout}` : `${name}: ${readout} · ↑ ↓ adjust · Home / End limits`)
    .when(!disabled, el => el.role('slider').cursor_ns_resize().tab_index(0).focus(s => s.border_color('#88ecff').bg('#125568')).hover(s => s.border_color(line))
      .on_key_down((e, cx) => {
        const key = e.keystroke;
        if (!['up', 'down', 'home', 'end'].includes(key)) return;
        cx.stop_propagation();
        const step = unit ? 8 : 1;
        update(key === 'home' ? min : key === 'end' ? max : clamp(value + (key === 'up' ? step : -step), min, max));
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
    .children(ticks)
    .child(div().absolute().left(12).top(1).w(12).h(64).rounded(3).bg('#484849'))
    .child(div().absolute().left(12).top(0).w(11).h(63).rounded(3).bg('#020202').border_1().border_color('#101011'))
    .child(image('mods/jupiter-8-panel/slider.svg').absolute().left(3).w(30).h(19)
      .top(50 * clamp((max - value) / (max - min), 0, 1)))
    .when(view.drag?.id === id, el => el.border_color(orange));
  return v_flex().items_center().flex_none().opacity(disabled ? 0.55 : 1).child(text(name, 9)).child(track).child(text(readout, 10));
}

export function dial(view, id, label, index, count, action, choose) {
  const held = view.turn?.id === id;
  const position = held ? view.turn.position : index < 0 || count < 2 ? 0.5 : index / (count - 1);
  const a = (position * 1.5 - 0.75) * Math.PI;
  const pointer = PathBuilder.stroke(2.2).move_to(32 + 6 * Math.sin(a), 32 - 6 * Math.cos(a))
    .line_to(32 + 18 * Math.sin(a), 32 - 18 * Math.cos(a)).build();
  const knob = row().relative().size(66).flex_none().justify_center().rounded_full().border_1().border_color(held ? orange : '#00000000')
    .id(id).accessibility_label(label).tooltip(action ? `${label} · Click or drag vertically` : `${label} unavailable`)
    .when(!action, el => el.opacity(0.65).on_mouse_down('left', stop))
    .when(Boolean(action), el => el.cursor_ns_resize().tab_index(0).role('button')
      .focus(s => s.border_color('#88ecff').bg('#125568')).hover(s => s.border_color(line))
      .on_key_down((e, cx) => {
        if (!['enter', 'space', 'up', 'down'].includes(e.keystroke)) return;
        cx.stop_propagation();
        if (e.keystroke === 'down') choose((index + count - 1) % count);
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
  return knob.child(image('mods/jupiter-8-panel/dial.svg').size(64))
    .child(globalThis.window.paint_path(pointer, print).absolute().left(0).top(0).size(64));
}
