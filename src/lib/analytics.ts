export type AnalyticsEventName =
  | 'demo_form_view'
  | 'demo_form_start'
  | 'demo_form_submit_success'
  | 'demo_form_error'
  | 'guide_download'
  | 'whatsapp_click'
  | 'phone_click'
  | 'video_play'
  | 'free_game_click'
  | 'outbound_click';

export function trackEvent(name: AnalyticsEventName, props?: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    const w = window as unknown as {
      plausible?: (ev: string, opts?: { props?: Record<string, string | number | boolean> }) => void;
    };
    w.plausible?.(name, props ? { props } : undefined);
  } catch {
    // Analytics must never interrupt user interactions
  }
}
