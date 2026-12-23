// Cloud sync switch and Supabase project details (public by design).
//
// While `enabled` is false the app shows no cloud screens at all and works as a local-only app.
// The publishable key only names the project: every table and storage file is protected by sign-in and the
// row rules in supabase/*.sql. Never put the secret / service_role key in this repo.
export const enabled = true;
export const url = 'https://tcuynfrwvuzbilijdhta.supabase.co';
export const anonKey = 'sb_publishable_J-TmbWwMzXiIIj2X9N2VvQ_xUaeAFXI';

// Bump when the consent wording on the "Create family account" screen changes.
export const CONSENT_VERSION = '2026-12';
export const MAX_KIDS = 8;

export default { enabled, url, anonKey, CONSENT_VERSION, MAX_KIDS };
