// ============================================================
// SCENARIO: SubTask CRUD
// Endpoints:
//   GET   /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks
//   PATCH /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks        (create)
//   GET   /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks/{id}
//   PATCH /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks/{id}   (update)
//   PATCH /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks/reorder
//   PATCH /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks/{id}/update-status
//   DELETE /projects/{projectId}/stages/{stageId}/tasks/{taskId}/subtasks/{id}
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
  getAll:       new Trend('subtask_get_all_duration',       true),
  getDetail:    new Trend('subtask_get_detail_duration',    true),
  create:       new Trend('subtask_create_duration',        true),
  update:       new Trend('subtask_update_duration',        true),
  reorder:      new Trend('subtask_reorder_duration',       true),
  updateStatus: new Trend('subtask_update_status_duration', true),
  delete:       new Trend('subtask_delete_duration',        true),
};

const errorRates = {
  getAll:       new Rate('subtask_get_all_error'),
  getDetail:    new Rate('subtask_get_detail_error'),
  create:       new Rate('subtask_create_error'),
  update:       new Rate('subtask_update_error'),
  updateStatus: new Rate('subtask_update_status_error'),
  delete:       new Rate('subtask_delete_error'),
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
    http_req_duration:                ['p(95)<2000'],
    http_req_failed:                  ['rate<0.01'],
    subtask_get_all_duration:         ['p(95)<1500'],
    subtask_get_detail_duration:      ['p(95)<1000'],
    subtask_create_duration:          ['p(95)<1500'],
    subtask_update_duration:          ['p(95)<1500'],
    subtask_update_status_duration:   ['p(95)<1000'],
    subtask_delete_duration:          ['p(95)<2000'],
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
  // Gunakan task yang memang sudah punya subtask
  const projectIds  = ['proj-1','proj-2','proj-3'];
  const stageIds    = ['stage-1','stage-2','stage-3'];
  const taskIds     = ['task-2','task-4'];    // task yang punya subtask (even index)
  const subTaskIds  = ['subtask-1','subtask-2','subtask-3'];

  const projectId = projectIds[(__VU - 1) % projectIds.length];
  const stageId   = stageIds[(__VU - 1)   % stageIds.length];
  const taskId    = taskIds[(__VU - 1)    % taskIds.length];
  const subTaskId = subTaskIds[(__VU - 1) % subTaskIds.length];

  const stBase = `${BASE_URL}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/subtasks`;

  // ── GET /subtasks ─────────────────────────────────────────
  const getAllRes = http.get(
    stBase,
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'GET /subtasks' },
    }
  );
  trends.getAll.add(getAllRes.timings.duration);
  errorRates.getAll.add(getAllRes.status !== 200);
  check(getAllRes, {
    '[GET subtasks] status 200':     (r) => r.status === 200,
    '[GET subtasks] duration <1.5s': (r) => r.timings.duration < 1500,
  });

  sleep(1);

  // ── GET /subtasks/{subtask_id} ────────────────────────────
  const getDetailRes = http.get(
    `${stBase}/${subTaskId}`,
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'GET /subtasks/:id' },
    }
  );
  trends.getDetail.add(getDetailRes.timings.duration);
  errorRates.getDetail.add(getDetailRes.status !== 200);
  check(getDetailRes, {
    '[GET subtask detail] status 200':   (r) => r.status === 200,
    '[GET subtask detail] duration <1s': (r) => r.timings.duration < 1000,
  });

  sleep(1);

  // ── PATCH /subtasks (create) ──────────────────────────────
  // Sesuai spec: menambahkan subtask menggunakan PATCH
  const createRes = http.patch(
    stBase,
    JSON.stringify({
      sub_task_name: `Load Test SubTask VU${__VU} ITER${__ITER}`,
      description:   'SubTask created during load testing',
      due_date:      '2025-12-31',
      status:        'todo',
    }),
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'PATCH /subtasks (create)' },
    }
  );
  trends.create.add(createRes.timings.duration);
  errorRates.create.add(createRes.status !== 200 && createRes.status !== 201);
  check(createRes, {
    '[PATCH subtask create] status 200/201': (r) =>
      r.status === 200 || r.status === 201,
    '[PATCH subtask create] duration <1.5s': (r) =>
      r.timings.duration < 1500,
  });

  sleep(1);

  // ── PATCH /subtasks/{subtask_id} (update) ────────────────
  const updateRes = http.patch(
    `${stBase}/${subTaskId}`,
    JSON.stringify({
      sub_task_name: `Updated SubTask VU${__VU}`,
      description:   'Updated during load testing',
    }),
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'PATCH /subtasks/:id' },
    }
  );
  trends.update.add(updateRes.timings.duration);
  errorRates.update.add(updateRes.status !== 200);
  check(updateRes, {
    '[PATCH subtask update] status 200':     (r) => r.status === 200,
    '[PATCH subtask update] duration <1.5s': (r) => r.timings.duration < 1500,
  });

  sleep(1);

  // ── PATCH /subtasks/reorder ───────────────────────────────
  const reorderRes = http.patch(
    `${stBase}/reorder`,
    JSON.stringify({
      subtask_ids: subTaskIds.slice(0, 3),
    }),
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'PATCH /subtasks/reorder' },
    }
  );
  trends.reorder.add(reorderRes.timings.duration);
  check(reorderRes, {
    '[PATCH subtask reorder] status 200': (r) => r.status === 200,
  });

  sleep(1);

  // ── PATCH /subtasks/{subtask_id}/update-status ────────────
  const newStatus     = STATUSES[__ITER % STATUSES.length];
  const updateStatRes = http.patch(
    `${stBase}/${subTaskId}/update-status`,
    JSON.stringify({ status: newStatus }),
    {
      headers: headers(memberToken),
      tags:    { endpoint: 'PATCH /subtasks/:id/update-status' },
    }
  );
  trends.updateStatus.add(updateStatRes.timings.duration);
  errorRates.updateStatus.add(updateStatRes.status !== 200);
  check(updateStatRes, {
    '[PATCH subtask status] status 200':   (r) => r.status === 200,
    '[PATCH subtask status] duration <1s': (r) => r.timings.duration < 1000,
  });

  sleep(1);

  // ── DELETE /subtasks/{subtask_id} ─────────────────────────
  let createdSubTaskId = null;
  try {
    createdSubTaskId = createRes.json('data.sub_task_id')
                    || createRes.json('data.id');
  } catch (_) {}

  if (createdSubTaskId) {
    const deleteRes = http.del(
      `${stBase}/${createdSubTaskId}`,
      null,
      {
        headers: headers(memberToken),
        tags:    { endpoint: 'DELETE /subtasks/:id' },
      }
    );
    trends.delete.add(deleteRes.timings.duration);
    errorRates.delete.add(deleteRes.status !== 200);
    check(deleteRes, {
      '[DELETE subtask] status 200': (r) => r.status === 200,
    });
  }

  sleep(1);
}