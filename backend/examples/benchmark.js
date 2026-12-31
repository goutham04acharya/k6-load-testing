// Benchmark: a fixed number of users hitting one URL, to compare single-machine and split runs.
//   loadtest run examples/benchmark.js --cloud -e TARGET=https://staging.example.com/ -e VUS=1000 -e DURATION=2m [--runners 2]
import http from 'k6/http';
import { check, sleep } from 'k6';

const TARGET = __ENV.TARGET || 'https://quickpizza.grafana.com/';

export const options = {
  scenarios: {
    main: {
      executor: 'constant-vus',
      vus: Number(__ENV.VUS || 100),
      duration: __ENV.DURATION || '2m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'], // under 1% errors
    http_req_duration: ['p(95)<1000'], // 95% of requests under 1 s
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get(TARGET, { tags: { name: 'target' } });
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1); // each user makes about 1 request per second
}
