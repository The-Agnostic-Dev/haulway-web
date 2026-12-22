/** Read at request time, so one image works in every environment. */
export const env = {
  get apiUrl() {
    return process.env.API_URL ?? 'http://localhost:5127';
  },
  get cookieSecure() {
    return process.env.COOKIE_SECURE === 'true';
  },
  get trackingPollSeconds() {
    return Number(process.env.TRACKING_POLL_SECONDS ?? 15);
  },
  get supportPhone() {
    return process.env.SUPPORT_PHONE ?? '+234 800 000 0000';
  },
};
