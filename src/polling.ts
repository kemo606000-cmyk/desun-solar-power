export function pollWhileVisible(
  load: (signal: AbortSignal) => Promise<void>,
  period: number,
  timeout: number,
  failed: (reason: unknown) => "stop" | void,
) {
  let active = true;
  let permanent = false;
  let errors = 0;
  let timer: number | undefined;
  let request: AbortController | undefined;

  const schedule = (delay: number) => {
    window.clearTimeout(timer);
    if (active && !permanent && !document.hidden) timer = window.setTimeout(run, delay);
  };

  async function run() {
    if (request || !active || permanent || document.hidden) return;
    const controller = request = new AbortController();
    let timedOut = false;
    const deadline = window.setTimeout(() => { timedOut = true; controller.abort(); }, timeout);
    try {
      await load(controller.signal);
      if (!controller.signal.aborted) errors = 0;
    } catch (reason) {
      if (active && (!controller.signal.aborted || timedOut)) {
        errors++;
        permanent = failed(reason) === "stop";
      }
    } finally {
      window.clearTimeout(deadline);
      request = undefined;
      schedule(controller.signal.aborted && !timedOut ? 0 : Math.min(300000, period * 2 ** Math.min(errors, 5)));
    }
  }

  const onVisibility = () => {
    if (document.hidden) { window.clearTimeout(timer); request?.abort(); }
    else schedule(0);
  };
  document.addEventListener("visibilitychange", onVisibility);
  schedule(0);
  return () => {
    active = false;
    window.clearTimeout(timer);
    request?.abort();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
