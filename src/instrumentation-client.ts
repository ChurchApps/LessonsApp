import * as Sentry from "@sentry/nextjs";
import { hasTokenInUrl, REPLAY_BLOCK, scrubEvent } from "./helpers/sentryPrivacy";

// A page opened with a token in its address is not recorded; replay stores the address it started on.
const recordReplay = !hasTokenInUrl(window.location.href);

Sentry.init({
  dsn: "https://6e29ed2781f29262aca838e13cb76bea@o4510432524107776.ingest.us.sentry.io/4510435252568064",
  integrations: recordReplay ? [Sentry.replayIntegration({ block: REPLAY_BLOCK })] : [],
  enabled: process.env.NODE_ENV === "production",
  environment: process.env.STAGE || "prod",
  tracesSampleRate: 0.1,
  enableLogs: true,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  sendDefaultPii: true
});

Sentry.addEventProcessor(scrubEvent);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
