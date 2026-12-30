// NIGHT CITY v1.1 activity indicator for OpenCode 2.6.7 TUI.
// Renders one footer indicator from real OpenCode session/tool events; no fabricated state or progress.
import { createSignal } from "solid-js";
import { Plugin } from "@opencode/plugin/tui";
import { ActivityTracker, INDICATORS, normalizeOptions } from "./activity";

export default Plugin.define({
  id: "night-city-activity",
  setup(ctx: any) {
    const opts = normalizeOptions(ctx?.options);
    const tracker = new ActivityTracker();
    const [version, setVersion] = createSignal(0);
    const [frame, setFrame] = createSignal(0);
    let timer: ReturnType<typeof setInterval> | undefined;

    // One timer exists only while a session is actually Thinking; any other state or completion stops it.
    const syncTimer = () => {
      const needed = opts.animation && tracker.hasThinking();
      if (needed && !timer) {
        timer = setInterval(() => setFrame((f) => (f + 1) % 4), opts.intervalMs);
      } else if (!needed && timer) {
        clearInterval(timer);
        timer = undefined;
        setFrame(0);
      }
    };

    ctx.data.listen((e: any) => {
      const type = e?.details?.type;
      if (typeof type !== "string") return;
      tracker.handle(type, e.details.data ?? {});
      setVersion((v) => v + 1);
      syncTimer();
    });

    ctx.ui.slot({
      append: "prompt.footer.status",
      render: (props: any) => {
        version(); // re-render on every real event
        const kind = tracker.kind(props?.sessionID);
        if (!kind) return null;
        const def = INDICATORS[kind];
        let glyph = opts.ascii ? def.ascii : def.glyph;
        if (kind === "thinking" && opts.animation) {
          const frames = (opts.ascii ? def.asciiFrames : def.frames) ?? [glyph];
          glyph = frames[frame() % frames.length];
        }
        return <text fg={def.color}>{glyph + " " + def.label}</text>;
      },
    });
  },
});
