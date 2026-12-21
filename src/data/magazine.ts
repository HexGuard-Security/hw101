/** Static publication is opt-in. The member files live only on the HWDOJO server. */
export const januaryEnabled = process.env.HW101_JANUARY_2027_ENABLED === 'true';
export const issuePath = '/magazine/2027-01';
export const issuePaths = () => januaryEnabled ? [{ params: { issue: '2027-01' } }] : [];
