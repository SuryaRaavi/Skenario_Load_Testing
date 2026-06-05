// ============================================================
// SCENARIO: Task CRUD
// Endpoints:
//   GET    /projects/{projectId}/stages/{stageId}/tasks
//   POST   /projects/{projectId}/stages/{stageId}/tasks
//   GET    /projects/{projectId}/stages/{stageId}/tasks/{task_id}
//   PATCH  /projects/{projectId}/stages/{stageId}/tasks/{task_id}
//   PATCH  /projects/{projectId}/stages/{stageId}/tasks/reorder
//   PATCH  /projects/{projectId}/stages/{stageId}/tasks/{task_id}/update-status
//   DELETE /projects/{projectId}/stages/{stageId}/tasks/{task_id}
// ============================================================

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';
import { collectTokens } from '../utils/setup.js';

const BASE_URL = 'http://localhost:8080/managementproject/api/v1';

const headers = (token) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`,
});

const trends = {
  getAll:       new Trend('task_get_all_duration',       true),
  getDetail:    new Trend('task_get_detail_duration',    true),
  create:       new Trend('task_create_duration',        true),
  update:       new Trend('task_update_duration',        true),
  reorder:      new Trend('task_reorder_duration',       true),
  updateStatus: new Trend('task_update_status_duration', true),
  delete:       new Trend('task_delete_duration',        true),
};

const errorRates = {
  getAll:       new Rate('task_get_all_error'),
  getDetail:    new Rate('task_get_detail_error'),
  create:       new Rate('task_create_error'),
  update:       new Rate('task_update_error'),
  updateStatus: new Rate('task_update_status_error'),
  delete:       new Rate('task_delete_error'),
};

const STATUSES = ['todo', 'in_progress', 'finished'];

// Ganti stages sesuai skenario: light=10, medium=50, heavy=100
export let options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '60s', target: 10 }, // GANTI target untuk medium/heavy
    { duration: '10s', target: 0  },
  ],
  thresholds: {
    http_req_duration:             ['p(95)<2000'],
    http_req_failed:               ['rate<0.01'],
    task_get_all_duration:         ['p(95)<1500'],
    task_get_detail_duration:      ['p(95)<1000'],
    task_create_duration:          ['p(95)<1500'],
    task_update_duration:          ['p(95)<1500'],
    task_update_status_duration:   ['p(95)<1000'],
    task_delete_duration:          ['p(95)<2000'],
  },
};

export function setup() {
  return collectTokens();
}

export default function (tokens) {
  const managerToken = tokens.manager;
  const memberToken  = tokens.members[(__VU - 1) % tokens.members.length]
                     || tokens.manager;

  // Seed ids — sesuaikan dengan hasil seeding
  const projectIds = ['proj-1','proj-2','proj-3','proj-4','proj-5'];
  const stageIds   = ['stage-1','stage-2','stage-3','stage-4','stage-5'];
  const taskIds    = ['task-1','task-2','task-3','task-4','task-5'];

  const projectId = projectIds[(__VU - 1) % projectIds.length];
  const stageId   = stageIds[(__VU - 1) % stageIds.length];
  const taskId    = taskIds[(__VU - 1) % taskIds.length];
  const taskBase  = `${BASE_URL}/projects/${projectId}/stages/${stageId}/tasks`;

  // ── GET /tasks ────────────────────────────────────────────
  const getAllRes = http.get(
    taskBase,
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'GET /tasks' },
    }
  );
  trends.getAll.add(getAllRes.timings.duration);
  errorRates.getAll.add(getAllRes.status !== 200);
  check(getAllRes, {
    '[GET tasks] status 200':     (r) => r.status === 200,
    '[GET tasks] duration <1.5s': (r) => r.timings.duration < 1500,
  });

  sleep(1);

  // ── GET /tasks/{task_id} ──────────────────────────────────
  const getDetailRes = http.get(
    `${taskBase}/${taskId}`,
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'GET /tasks/:id' },
    }
  );
  trends.getDetail.add(getDetailRes.timings.duration);
  errorRates.getDetail.add(getDetailRes.status !== 200);
  check(getDetailRes, {
    '[GET task detail] status 200':   (r) => r.status === 200,
    '[GET task detail] duration <1s': (r) => r.timings.duration < 1000,
  });

  sleep(1);

  // ── POST /tasks ───────────────────────────────────────────
  const createRes = http.post(
    taskBase,
    JSON.stringify({
      task_name:   `Load Test Task VU${__VU} ITER${__ITER}`,
      description: 'Task created during load testing',
      due_date:    '2025-12-31',
      status:      'todo',
    }),
    {
      headers: headers(managerToken),
      tags:    { endpoint: 'POST /tasks' },
    }
  );
  trends.create.add(createRes.timings.duration);
  errorRates.create.add(createRes.status !== 200 && createRes.status !== 201);
  check(createRes, {
    '[POST task] status 200/201':  (r) => r.status === 200 || r.status === 201,
    '[POST task] duration <1.5s':  (r) => r.timings.duration < 1500,
  });

  sleep(1);

  // ── PATCH /tasks/{task_id} ────────────────────────────────
  const updateRes = http.patch(
    `${taskBase}/${taskId}`,
    JSON.stringify({
      task_name:   `Updated Task VU${__VU}`,
      description: 'Updated during load testing',
    }),
    {
      headers: headers(managerToken),
      tags:    { endpoint: 'PATCH /tasks/:id' },
    }
  );
  trends.update.add(updateRes.timings.duration);
  errorRates.update.add(updateRes.status !== 200);
  check(updateRes, {
    '[PATCH task] status 200':     (r) => r.status === 200,
    '[PATCH task] duration <1.5s': (r) => r.timings.duration < 1500,
  });

  sleep(1);

  // ── PATCH /tasks/reorder ──────────────────────────────────
  const reorderRes = http.patch(
    `${taskBase}/reorder`,
    JSON.stringify({
      task_ids: taskIds.slice(0, 3),
    }),
    {
      headers: headers(managerToken),
      tags:    { endpoint: 'PATCH /tasks/reorder' },
    }
  );
  trends.reorder.add(reorderRes.timings.duration);
  check(reorderRes, {
    '[PATCH task reorder] status 200': (r) => r.status === 200,
  });

  sleep(1);

  // ── PATCH /tasks/{task_id}/update-status ─────────────────
  const newStatus    = STATUSES[__ITER % STATUSES.length];
  const updateStatRes = http.patch(
    `${taskBase}/${taskId}/update-status`,
    JSON.stringify({ status: newStatus }),
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'PATCH /tasks/:id/update-status' },
    }
  );
  trends.updateStatus.add(updateStatRes.timings.duration);
  errorRates.updateStatus.add(updateStatRes.status !== 200);
  check(updateStatRes, {
    '[PATCH task status] status 200':    (r) => r.status === 200,
    '[PATCH task status] duration <1s':  (r) => r.timings.duration < 1000,
  });

  sleep(1);

  // ── DELETE /tasks/{task_id} ───────────────────────────────
  let createdTaskId = null;
  try {
    createdTaskId = createRes.json('data.task_id')
                 || createRes.json('data.id');
  } catch (_) {}

  if (createdTaskId) {
    const deleteRes = http.del(
      `${taskBase}/${createdTaskId}`,
      null,
      {
        headers: headers(managerToken),
        tags:    { endpoint: 'DELETE /tasks/:id' },
      }
    );
    trends.delete.add(deleteRes.timings.duration);
    errorRates.delete.add(deleteRes.status !== 200);
    check(deleteRes, {
      '[DELETE task] status 200': (r) => r.status === 200,
    });
  }

  sleep(1);
}