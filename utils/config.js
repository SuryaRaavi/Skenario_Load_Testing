// ============================================================
// CONFIG — Shared configuration for all load test scenarios
// ============================================================
export const BASE_URL_SPRINGBOOT = 'http://localhost:8080/managementproject/api/v1';
export const BASE_URL_PHOENIX = 'http://localhost:4000/api/v1';

export const HEADERS = (token) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`,
});

export const HEADERS_NO_AUTH = {
  'Content-Type': 'application/json',
};

// ============================================================
// THRESHOLDS — Applied to all scenarios
// ============================================================
export const THRESHOLDS = {
  http_req_duration: ['p(95)<2000'],
  http_req_failed:   ['rate<0.01'],
};

// ============================================================
// LOAD SCENARIO
// ============================================================
export const OPTIONS = {
  setupTimeout: '300s',
  scenarios: {
    // Fase 1: Warm-up
    warm_up: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 },
      ],
      gracefulRampDown: '10s',
    },

    // Fase 2: Load Test
    load_test: {
      executor: 'ramping-vus',
      startTime: '40s', 
      startVUs: 0,
      stages: [
        { duration: '20s', target: 50  }, // ramp up ke 50
        { duration: '30s', target: 50  }, // sustained 50 VUs
        { duration: '10s', target: 100 }, // ramp up ke 100
        { duration: '30s', target: 100 }, // sustained 100 VUs
        { duration: '10s', target: 0   }, // ramp down
      ],
      gracefulRampDown: '10s',
    },
  },

  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed:   ['rate<0.01'],
  },
};

export const TEST_OPTIONS = {
  stages: [
        { duration: '30s', target: 10 },
        { duration: '30s', target: 10 }, // sustained warm-up
      ]
}
