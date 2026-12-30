export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-40QYEFRG0C";

type EventParamValue = string | number | boolean | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function isGtagReady(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(GA_MEASUREMENT_ID) &&
    typeof window.gtag === "function"
  );
}

/**
 * Send a GA4 page_view event for client-side route transitions.
 */
export function trackPageView(url: string): void {
  if (!isGtagReady()) return;

  window.gtag!("config", GA_MEASUREMENT_ID, {
    page_path: url,
  });
}

/**
 * Send a custom GA4 event with optional parameters (undefined values are omitted).
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, EventParamValue>
): void {
  if (!isGtagReady()) return;

  const cleanParams: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        cleanParams[key] = value;
      }
    }
  }

  window.gtag!("event", eventName, cleanParams);
}
