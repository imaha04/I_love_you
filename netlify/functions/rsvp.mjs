import { handleRsvp } from '../../src/server/rsvp.js';

export const config = {
  path: '/api/rsvp',
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: ['ip', 'domain'],
    windowSize: 60,
    windowLimit: 8,
  },
};

export default handleRsvp;
