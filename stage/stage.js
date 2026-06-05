// // ============================================================
// // SCENARIO: Stage CRUD
// // Endpoints:
// //   GET   /projects/{projectId}/stages
// //   GET   /projects/{projectId}/stages/{stage_id}  (detail)
// //   POST  /projects/{projectId}/stages
// //   PATCH /projects/{projectId}/stages/{stage_id}
// //   PATCH /projects/{projectId}/stages/reorder
// //   DELETE /projects/{projectId}/stages/{stage_id}
// // ============================================================

// import http from 'k6/http';
// import { check, sleep } from 'k6';
// import { Trend, Rate } from 'k6/metrics';
// import { collectTokens } from '../utils/setup.js';

// const BASE_URL = 'http://localhost:8080/managementproject/api/v1';

// const headers = (token) => ({
//   'Content-Type': 'application/json',
//   'Authorization': `Bearer ${token}`,
// });

// const trends = {
//   getAll:    new Trend('stage_get_all_duration',    true),
//   getDetail: new Trend('stage_get_detail_duration', true),
//   create:    new Trend('stage_create_duration',     true),
//   update:    new Trend('stage_update_duration',     true),
//   reorder:   new Trend('stage_reorder_duration',    true),
//   delete:    new Trend('stage_delete_duration',     true),
// };

// const errorRates = {
//   getAll:    new Rate('stage_get_all_error'),
//   getDetail: new Rate('stage_get_detail_error'),
//   create:    new Rate('stage_create_error'),
//   update:    new Rate('stage_update_error'),
//   delete:    new Rate('stage_delete_error'),
// };

// // Ganti stages sesuai skenario: light=10, medium=50, heavy=100
// export let options = {
//   stages: [
//     { duration: '10s', target: 10 },
//     { duration: '60s', target: 10 }, // GANTI target untuk medium/heavy
//     { duration: '10s', target: 0  },
//   ],
//   thresholds: {
//     http_req_duration:           ['p(95)<2000'],
//     http_req_failed:             ['rate<0.01'],
//     stage_get_all_duration:      ['p(95)<1500'],
//     stage_get_detail_duration:   ['p(95)<1000'],
//     stage_create_duration:       ['p(95)<1500'],
//     stage_update_duration:       ['p(95)<1500'],
//     stage_delete_duration:       ['p(95)<2000'],
//   },
// };

// export function setup() {
//   return collectTokens();
// }

// export default function (tokens) {
//   const managerToken = tokens.manager;
//   const memberToken  = tokens.members[(__VU - 1) % tokens.members.length]
//                      || tokens.manager;

//   // Seed project dan stage ids — sesuaikan dengan hasil seeding
//   const projectIds = [
//     'proj-1','proj-2','proj-3','proj-4','proj-5',
//   ];
//   const stageIds = [
//     'stage-1','stage-2','stage-3','stage-4','stage-5',
//   ];
//   const projectId = projectIds[(__VU - 1) % projectIds.length];
//   const stageId   = stageIds[(__VU - 1) % stageIds.length];

//   // ── GET /projects/{projectId}/stages ──────────────────────
//   const getAllRes = http.get(
//     `${BASE_URL}/projects/${projectId}/stages`,
//     {
//       headers: headers(memberToken),
//       tags:    { endpoint: 'GET /projects/:id/stages' },
//     }
//   );
//   trends.getAll.add(getAllRes.timings.duration);
//   errorRates.getAll.add(getAllRes.status !== 200);
//   check(getAllRes, {
//     '[GET stages] status 200':     (r) => r.status === 200,
//     '[GET stages] duration <1.5s': (r) => r.timings.duration < 1500,
//   });

//   sleep(1);

//   // ── GET /projects/{projectId}/stages/{stage_id} ───────────
//   const getDetailRes = http.get(
//     `${BASE_URL}/projects/${projectId}/stages/${stageId}`,
//     {
//       headers: headers(memberToken),
//       tags:    { endpoint: 'GET /projects/:id/stages/:id' },
//     }
//   );
//   trends.getDetail.add(getDetailRes.timings.duration);
//   errorRates.getDetail.add(getDetailRes.status !== 200);
//   check(getDetailRes, {
//     '[GET stage detail] status 200':    (r) => r.status === 200,
//     '[GET stage detail] duration <1s':  (r) => r.timings.duration < 1000,
//   });

//   sleep(1);

//   // ── POST /projects/{projectId}/stages ─────────────────────
//   const createRes = http.post(
//     `${BASE_URL}/projects/${projectId}/stages`,
//     JSON.stringify({
//       stage_name: `Load Test Stage VU${__VU} ITER${__ITER}`,
//     }),
//     {
//       headers: headers(managerToken),
//       tags:    { endpoint: 'POST /projects/:id/stages' },
//     }
//   );
//   trends.create.add(createRes.timings.duration);
//   errorRates.create.add(createRes.status !== 200 && createRes.status !== 201);
//   check(createRes, {
//     '[POST stage] status 200/201':  (r) => r.status === 200 || r.status === 201,
//     '[POST stage] duration <1.5s':  (r) => r.timings.duration < 1500,
//   });

//   sleep(1);

//   // ── PATCH /projects/{projectId}/stages/{stage_id} ─────────
//   const updateRes = http.patch(
//     `${BASE_URL}/projects/${projectId}/stages/${stageId}`,
//     JSON.stringify({
//       stage_name: `Updated Stage VU${__VU}`,
//     }),
//     {
//       headers: headers(managerToken),
//       tags:    { endpoint: 'PATCH /projects/:id/stages/:id' },
//     }
//   );
//   trends.update.add(updateRes.timings.duration);
//   errorRates.update.add(updateRes.status !== 200);
//   check(updateRes, {
//     '[PATCH stage] status 200':     (r) => r.status === 200,
//     '[PATCH stage] duration <1.5s': (r) => r.timings.duration < 1500,
//   });

//   sleep(1);

//   // ── PATCH /projects/{projectId}/stages/reorder ────────────
//   const reorderRes = http.patch(
//     `${BASE_URL}/projects/${projectId}/stages/reorder`,
//     JSON.stringify({
//       stage_ids: stageIds.slice(0, 3), // reorder 3 stages
//     }),
//     {
//       headers: headers(managerToken),
//       tags:    { endpoint: 'PATCH /projects/:id/stages/reorder' },
//     }
//   );
//   trends.reorder.add(reorderRes.timings.duration);
//   check(reorderRes, {
//     '[PATCH stage reorder] status 200': (r) => r.status === 200,
//   });

//   sleep(1);

//   // ── DELETE /projects/{projectId}/stages/{stage_id} ────────
//   // Hapus stage yang baru dibuat agar tidak mengotori data seed
//   let createdStageId = null;
//   try {
//     createdStageId = createRes.json('data.stage_id')
//                   || createRes.json('data.id');
//   } catch (_) {}

//   if (createdStageId) {
//     const deleteRes = http.del(
//       `${BASE_URL}/projects/${projectId}/stages/${createdStageId}`,
//       null,
//       {
//         headers: headers(managerToken),
//         tags:    { endpoint: 'DELETE /projects/:id/stages/:id' },
//       }
//     );
//     trends.delete.add(deleteRes.timings.duration);
//     errorRates.delete.add(deleteRes.status !== 200);
//     check(deleteRes, {
//       '[DELETE stage] status 200': (r) => r.status === 200,
//     });
//   }

//   sleep(1);
// }