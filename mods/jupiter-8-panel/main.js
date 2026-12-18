import { View, div } from "gpui-kit";
import { Button, h_flex, v_flex } from "gpui-base";
import { layout, run, settings } from "herdr";

const MIN = 160;
const MAX = 480;
const TRACK = 48;
const INSET = 6;
const PANEL = "#191a1b";
const SLOT = "#080909";
const INK = "#111111";
const PRINT = "#e8e5d9";
const RULE = "#8a8e8d";
const ORANGE = "#e65a18";
const CREAM = "#eee8d5";
const TEAL = "#2e9694";

const clamp = value => Math.max(0, Math.min(1, value));
const stop = (_event, cx) => cx.stop_propagation();

function action(id, label, color, command) {
  return Button.new(id).w(92).h(26).flex_none().rounded(2).border_1().border_color(SLOT)
    .bg(color).text_color(INK).text_size(11).font_semibold().cursor_pointer()
    .focus(s => s.border_color(PRINT)).hover(s => s.border_color(PRINT))
    .accessibility_label(label).on_mouse_down("left", stop).on_click(() => run(command)).child(label);
}

export default class JupiterPanel extends View {
  move(y) {
    if (y === undefined) return;
    // Pointer positions are rendered pixels; track geometry is in logical pixels.
    const px = Math.round(MAX - clamp((y / settings().zoom - INSET) / TRACK) * (MAX - MIN));
    if (px === this.requested) return;
    this.requested = px;
    run("layout.resize", { id: "sidebar", px });
  }

  render() {
    const sidebar = layout()?.children?.find(node => node.id === "sidebar");
    const width = sidebar?.size?.px;
    const disabled = !sidebar || sidebar.hidden || width < MIN || width === undefined;
    const readout = !sidebar || sidebar.hidden ? "HIDDEN" : disabled ? "RAIL" : `${Math.round(width)} px`;
    if (disabled) this.dragging = false;

    const fader = div().id("sidebar-width-fader").relative().w(28).h(TRACK + 2 * INSET).flex_none()
      .accessibility_label(`Sidebar width: ${readout}`)
      .on_mouse_down("left", (event, cx) => {
        stop(event, cx);
        if (disabled) return;
        this.dragging = true;
        this.requested = width;
        this.move(event.local_position?.y);
      })
      .when(!disabled, el => el.cursor_ns_resize()
        .on_window_mouse_move(event => {
          if (event.pressed_button !== "left") this.dragging = false;
          if (this.dragging) this.move(event.local_position.y);
        })
        .on_window_mouse_up("left", event => {
          if (this.dragging) this.move(event.local_position?.y);
          this.dragging = false;
        }))
      .child(div().absolute().left(12).top(INSET).w(4).h(TRACK).bg(SLOT))
      .child(div().absolute().left(7).top(INSET + TRACK * (disabled ? 1 : clamp((MAX - width) / (MAX - MIN))) - 3)
        .w(14).h(6).rounded(1).bg(disabled ? RULE : CREAM));

    return div().id("jupiter-control-scroll").size_full().min_w(0).bg(PANEL)
      .border_b(1).border_color(RULE).overflow_x_scrollbar().mode("always")
      .child(h_flex().h_full().flex_none().items_center().px(12).gap(12).text_color(PRINT)
        .child(h_flex().h_full().flex_none().items_center().pr(12).gap(4).border_r(1).border_color(RULE)
          .child(fader)
          .child(v_flex().w(96).gap(3)
            .child(div().px(4).text_size(10).font_semibold().bg(ORANGE).text_color(INK).child("SIDEBAR WIDTH"))
            .child(div().pl(4).text_size(13).child(readout))))
        .child(v_flex().flex_none().gap(4)
          .child(div().px(4).text_size(10).font_semibold().bg(ORANGE).text_color(INK).child("WORKSPACE"))
          .child(h_flex().gap(6)
            .child(action("jupiter-commands", "COMMANDS", CREAM, "app.palette"))
            .child(action("jupiter-settings", "SETTINGS", TEAL, "app.settings"))))
        .child(v_flex().flex_none().pl(12).border_l(1).border_color(RULE)
          .child(div().text_size(18).font_semibold().child("JUPITER-8"))
          .child(div().text_size(9).text_color(RULE).child("HERDR WORKSPACE"))));
  }
}
