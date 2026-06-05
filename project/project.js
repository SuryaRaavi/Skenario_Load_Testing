// ============================================================
// SCENARIO: Project CRUD
// Endpoints:
//   GET    /projects
//   GET    /projects/{project_id}
//   POST   /projects
//   PATCH  /projects/{project_id}
//   DELETE /projects/{project_id}
//   GET    /projects/{project_id}/join      (generate join code)
//   POST   /projects/join                   (join project)
//   POST   /projects/{project_id}/cancel-project
// ============================================================

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';
import { collectData } from '../utils/setup.js';
import { BASE_URL_PHOENIX, BASE_URL_SPRINGBOOT, HEADERS, OPTIONS, TEST_OPTIONS } from '../utils/config.js';

// Custom metrics per endpoint
const trends = {
  getAll:    new Trend('project_get_all_duration',    true),
  getDetail: new Trend('project_get_detail_duration', true),
  create:    new Trend('project_create_duration',     true),
  update:    new Trend('project_update_duration',     true),
  delete:    new Trend('project_delete_duration',     true),
  joinCode:  new Trend('project_join_code_duration',  true),
  join:      new Trend('project_join_duration',       true),
  cancel:    new Trend('project_cancel_duration',     true),
};

const errorRates = {
  getAll:    new Rate('project_get_all_error'),
  getDetail: new Rate('project_get_detail_error'),
  create:    new Rate('project_create_error'),
  update:    new Rate('project_update_error'),
  delete:    new Rate('project_delete_error'),
  joinCode:  new Rate('project_join_code_error'),
  join:      new Rate('project_join_error'),
  cancel:    new Rate('project_cancel_error')
};

const counters = {
  getAll:    new Counter('project_get_all_requests'),
  getDetail: new Counter('project_get_detail_requests'),
  create:    new Counter('project_create_requests'),
  update:    new Counter('project_update_requests'),
  joinCode:  new Counter('project_join_code_requests'),
  join:      new Counter('project_join_requests'),
  cancel:    new Counter('project_cancel_requests'),
  delete:    new Counter('project_delete_requests'),
};

// Ganti stages sesuai skenario: light=10, medium=50, heavy=100
export const options = OPTIONS;

// ── Setup: login dan kumpulkan tokens ────────────────────────
export function setup() {
  return collectData();
}

export default function (usersData) {
  const managerProjects = usersData.managers[(__VU - 1) % usersData.managers.length].projects;
  const memberProjects = usersData.members[(__VU - 1) % usersData.members.length].projects;
  const managerToken = usersData.managers[(__VU - 1) % usersData.managers.length].token;
  const memberToken  = usersData.members[(__VU - 1) % usersData.members.length].token;
  const managerProjectId = managerProjects[(__VU - 1) % managerProjects.length];
  const memberProjectId = memberProjects[(__VU - 1) % memberProjects.length];

  // ── GET /projects ─────────────────────────────────────────
  // group('GET /projects', function () {
  //   const res = http.get(
  //     `${BASE_URL_SPRINGBOOT}/projects`,
  //     {
  //       headers: HEADERS(memberToken),
  //       tags:    { endpoint: 'GET /projects' },
  //     }
  //   );
  //   trends.getAll.add(res.timings.duration);
  //   errorRates.getAll.add(res.status !== 200);
  //   counters.getAll.add(1);
  //   check(res, {
  //     '[GET /projects] status 200':     (r) => r.status === 200,
  //     '[GET /projects] duration <2s': (r) => r.timings.duration < 2000,
  //   });
  // });

  group('GET /projects', function () {
    const res = http.get(
      `${BASE_URL_PHOENIX}/projects`,
      {
        headers: HEADERS(memberToken),
        tags:    { endpoint: 'GET /projects' },
      }
    );
    trends.getAll.add(res.timings.duration);
    errorRates.getAll.add(res.status !== 200);
    counters.getAll.add(1);
    check(res, {
      '[GET /projects] status 200':     (r) => r.status === 200,
      '[GET /projects] duration <2s': (r) => r.timings.duration < 2000,
    });
  });

  sleep(1);

  // ── GET /projects/:id ─────────────────────────────────────
  // group('GET /projects/:id', function () {
  //   const res = http.get(
  //     `${BASE_URL_SPRINGBOOT}/projects/${memberProjectId}`,
  //     {
  //       headers: HEADERS(memberToken),
  //       tags:    { endpoint: 'GET /projects/:id' },
  //     }
  //   );
  //   trends.getDetail.add(res.timings.duration);
  //   errorRates.getDetail.add(res.status !== 200);
  //   counters.getDetail.add(1);
  //   check(res, {
  //     '[GET /projects/:id] status 200':    (r) => r.status === 200,
  //     '[GET /projects/:id] duration <2s':  (r) => r.timings.duration < 2000,
  //   });
  // });

  group('GET /projects/:id', function () {
    const res = http.get(
      `${BASE_URL_PHOENIX}/projects/${memberProjectId}`,
      {
        headers: HEADERS(memberToken),
        tags:    { endpoint: 'GET /projects/:id' },
      }
    );
    trends.getDetail.add(res.timings.duration);
    errorRates.getDetail.add(res.status !== 200);
    counters.getDetail.add(1);
    check(res, {
      '[GET /projects/:id] status 200':    (r) => r.status === 200,
      '[GET /projects/:id] duration <2s':  (r) => r.timings.duration < 2000,
    });
  });

  sleep(1);

  let createdId = null;
  let joinCode = null;

  // ── POST /projects ────────────────────────────────────────
  // group('POST /projects', function () {
  //   const res = http.post(
  //     `${BASE_URL_SPRINGBOOT}/projects`,
  //     JSON.stringify({
  //       projectName: `Load Test Project VU${__VU} ITER${__ITER}`,
  //       description:  'Project created during load testing',
  //       startDate:   '2025-01-01',
  //       endDate:     '2025-12-31',
  //     }),
  //     {
  //       headers: HEADERS(managerToken),
  //       tags:    { endpoint: 'POST /projects' },
  //     }
  //   );
  //   trends.create.add(res.timings.duration);
  //   errorRates.create.add(res.status !== 201);
  //   counters.create.add(1);
  //   check(res, {
  //     '[POST /projects] status 201':  (r) => r.status === 201,
  //     '[POST /projects] duration <2':  (r) => r.timings.duration < 2000,
  //   });

  //     try { createdId = res.json('data.projectId'); } catch (_) {} 
  // });

  group('POST /projects', function () {
    const res = http.post(
      `${BASE_URL_PHOENIX}/projects`,
      JSON.stringify({
        project:{
          project_name: `Load Test Project VU${__VU} ITER${__ITER}`,
          description:  'Project created during load testing',
          start_date:   '2025-01-01',
          end_date:     '2025-12-31',
        }
      }),
      {
        headers: HEADERS(managerToken),
        tags:    { endpoint: 'POST /projects' },
      }
    );
    trends.create.add(res.timings.duration);
    errorRates.create.add(res.status !== 201);
    counters.create.add(1);
    check(res, {
      '[POST /projects] status 201':  (r) => r.status === 201,
      '[POST /projects] duration <2':  (r) => r.timings.duration < 2000,
    });

      try { createdId = res.json('data.id'); } catch (_) {} 
  });

  sleep(1);

  // ── PATCH /projects/:id ───────────────────────────────────
  // group('PATCH /projects/:id', function () {
  //   const res = http.patch(
  //     `${BASE_URL_SPRINGBOOT}/projects/${managerProjectId}`,
  //     JSON.stringify({
  //       projectName: `Updated Project VU${__VU}`,
  //       description:  'Updated during load testing',
  //       startDate:   '2025-01-01',
  //       endDate:     '2025-12-31',
  //     }),
  //     {
  //       headers: HEADERS(managerToken),
  //       tags:    { endpoint: 'PATCH /projects/:id' },
  //     }
  //   );
  //   trends.update.add(res.timings.duration);
  //   errorRates.update.add(res.status !== 200);
  //   counters.update.add(1);
  //   check(res, {
  //     '[PATCH /projects/:id] status 200':     (r) => r.status === 200,
  //     '[PATCH /projects/:id] duration <2s': (r) => r.timings.duration < 2000,
  //   });
  // });

  group('PATCH /projects/:id', function () {
    const res = http.patch(
      `${BASE_URL_PHOENIX}/projects/${managerProjectId}`,
      JSON.stringify({
        project: {
          project_name: `Updated Project VU${__VU}`,
          description:  'Updated during load testing',
          start_date:   '2025-01-01',
          end_date:     '2025-12-31',
          status:      'in_progress'
        }
      }),
      {
        headers: HEADERS(managerToken),
        tags:    { endpoint: 'PATCH /projects/:id' },
      }
    );
    trends.update.add(res.timings.duration);
    errorRates.update.add(res.status !== 200);
    counters.update.add(1);
    check(res, {
      '[PATCH /projects/:id] status 200':     (r) => r.status === 200,
      '[PATCH /projects/:id] duration <2s': (r) => r.timings.duration < 2000,
    });
  });

  sleep(1);


  // ── GET /projects/:id/join ─────────────────────────────────────
  // group('GET /projects/:id/join', function () {
  //   if (createdId){
  //     const res = http.get(
  //       `${BASE_URL_SPRINGBOOT}/projects/${createdId}/join`,
  //       {
  //         headers: HEADERS(managerToken),
  //         tags:    { endpoint: 'GET /projects/:id/join' },
  //       }
  //     );
  //     trends.joinCode.add(res.timings.duration);
  //     errorRates.joinCode.add(res.status !== 201);
  //     counters.joinCode.add(1); 
  
  //     check(res, {
  //       '[GET /projects/:id/join] status 201':    (r) => r.status === 201,
  //       '[GET /projects/:id/join] duration <2s':  (r) => r.timings.duration < 2000,
  //     });
  
  //      try { joinCode = res.json('data'); } catch (_) {}
  //   }
  // });

  group('GET /projects/:id/join', function () {
    if (createdId){
      const res = http.get(
        `${BASE_URL_PHOENIX}/projects/${createdId}/join`,
        {
          headers: HEADERS(managerToken),
          tags:    { endpoint: 'GET /projects/:id/join' },
        }
      );
      trends.joinCode.add(res.timings.duration);
      errorRates.joinCode.add(res.status !== 201);
      counters.joinCode.add(1); 
  
      check(res, {
        '[GET /projects/:id/join] status 201':    (r) => r.status === 201,
        '[GET /projects/:id/join] duration <2s':  (r) => r.timings.duration < 2000,
      });
  
       try { joinCode = res.json('data.join_code'); } catch (_) {}
    }
  });

  sleep(1)

  // ── POST /projects/join ────────────────────────────────────────
  // group('POST /projects/join', function () {
  //   if (joinCode){
  //     const res = http.post(
  //       `${BASE_URL_SPRINGBOOT}/projects/join?joinCode=${joinCode}`,
  //       null,
  //       {
  //         headers: HEADERS(memberToken),
  //         tags:    { endpoint: 'POST /projects' },
  //       }
  //     );
  //     trends.join.add(res.timings.duration);
  //     errorRates.join.add(res.status !== 201);
  //     counters.join.add(1);
  //     check(res, {
  //       '[POST /projects/join] status 201':  (r) => r.status === 201,
  //       '[POST /projects/join] duration <2s':  (r) => r.timings.duration < 2000,
  //     });
  //   }
  // });

  group('POST /projects/join', function () {
    if (joinCode){
      const res = http.post(
        `${BASE_URL_PHOENIX}/projects/join?joinCode=${joinCode}`,
        {
          join_code: joinCode
        },
        {
          headers: HEADERS(memberToken),
          tags:    { endpoint: 'POST /projects' },
        }
      );
      trends.join.add(res.timings.duration);
      errorRates.join.add(res.status !== 201);
      counters.join.add(1);
      check(res, {
        '[POST /projects/join] status 201':  (r) => r.status === 201,
        '[POST /projects/join] duration <2s':  (r) => r.timings.duration < 2000,
      });
    }
  });

  sleep(1)

  // ── PATCH /projects/:id/cancel-project ───────────────────────────────────
  // group('PATCH /projects/:id/cancel-project', function () {
  //   if (createdId){
  //     const res = http.patch(
  //       `${BASE_URL_SPRINGBOOT}/projects/${createdId}/cancel-project`,
  //       null,
  //       {
  //         headers: HEADERS(managerToken),
  //         tags:    { endpoint: 'PATCH /projects/:id/cancel-project' },
  //       }
  //     );
  //     trends.cancel.add(res.timings.duration);
  //     errorRates.cancel.add(res.status !== 200);
  //     counters.cancel.add(1);
  //     check(res, {
  //       '[PATCH /projects/:id/cancel-project] status 200':     (r) => r.status === 200,
  //       '[PATCH /projects/:id/cancel-project] duration <2s': (r) => r.timings.duration < 2000,
  //     });
  //   }
  // });

  group('PATCH /projects/:id/cancel-project', function () {
    if (createdId){
      const res = http.patch(
        `${BASE_URL_PHOENIX}/projects/${createdId}/cancel-project`,
        {
          project: {is_cancelled: true}
        },
        {
          headers: HEADERS(managerToken),
          tags:    { endpoint: 'PATCH /projects/:id/cancel-project' },
        }
      );
      trends.cancel.add(res.timings.duration);
      errorRates.cancel.add(res.status !== 200);
      counters.cancel.add(1);
      check(res, {
        '[PATCH /projects/:id/cancel-project] status 200':     (r) => r.status === 200,
        '[PATCH /projects/:id/cancel-project] duration <2s': (r) => r.timings.duration < 2000,
      });
    }
  });

  sleep(1)

  // ── DELETE /projects/:id ──────────────────────────────────
  // group('DELETE /projects/:id', function () {

  //   if (createdId) {
  //     const res = http.del(
  //       `${BASE_URL_SPRINGBOOT}/projects/${createdId}`,
  //       null,
  //       {
  //         headers: HEADERS(managerToken),
  //         tags:    { endpoint: 'DELETE /projects/:id' },
  //       }
  //     );
  //     trends.delete.add(res.timings.duration);
  //     errorRates.delete.add(res.status !== 200);
  //     counters.delete.add(1);
  //     check(res, {
  //       '[DELETE /projects/:id] status 200': (r) => r.status === 200,
  //       '[DELETE /projects/:id/] duration <2s': (r) => r.timings.duration < 2000
  //     });
  //   }
  // });

  group('DELETE /projects/:id', function () {

    if (createdId) {
      const res = http.del(
        `${BASE_URL_PHOENIX}/projects/${createdId}`,
        null,
        {
          headers: HEADERS(managerToken),
          tags:    { endpoint: 'DELETE /projects/:id' },
        }
      );
      trends.delete.add(res.timings.duration);
      errorRates.delete.add(res.status !== 200);
      counters.delete.add(1);
      check(res, {
        '[DELETE /projects/:id] status 200': (r) => r.status === 200,
        '[DELETE /projects/:id/] duration <2s': (r) => r.timings.duration < 2000
      });
    }
  });

  sleep(1);
}