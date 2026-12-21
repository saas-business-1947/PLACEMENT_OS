/**
 * Public settings for the waitlist page. The publishable key is meant to be
 * public: the waitlist table only lets it add a row (no reading, no editing),
 * and the count comes from a function that returns a number and nothing else.
 */
export const SUPABASE_URL = 'https://rpqnzmcwggnufxvxqjut.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PuU-n_HH-3GyKbVLZ3S7Bw_FYj03s6I';
export const STORE_URL = 'https://placementos-store.pages.dev';
/** Below this many sign-ups, the page doesn't show a count. */
export const SHOW_COUNT_FROM = 25;
