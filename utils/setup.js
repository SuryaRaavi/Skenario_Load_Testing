import http from 'k6/http';
import { BASE_URL_SPRINGBOOT, BASE_URL_PHOENIX, HEADERS_NO_AUTH, HEADERS } from './config.js';

// ── Helper: login + ambil projects ───────────────────────────
function loginAndGetProjects(baseUrl, email, password, bodyWrapper, tokenPath, projectsPath) {
  const loginRes = http.post(
    `${baseUrl}/auth/login`,
    JSON.stringify(bodyWrapper(email, password)),
    { headers: HEADERS_NO_AUTH }
  );

  if (loginRes.status !== 200) {
    console.error(`Login failed: ${email} → ${loginRes.status}`);
    return null;
  }

  const token = loginRes.json(tokenPath);

  const projectRes = http.get(
    `${baseUrl}/projects?page_size=10`,
    { headers: HEADERS(token) }
  );

  let projects = [];
  if (projectRes.status === 200) {
    try {
      projects = (projectRes.json(projectsPath) || [])
        .map(p => p.id || p.projectId || p.project_id);
    } catch (_) {}
  }

  return { email, token, projects };
}


// ── Helper: ambil stage/task/subtask dari semua project ───────
function collectHierarchy(baseUrl, projects, token, usersData) {
  for (const projectId of projects) {
    const stageRes = http.get(
      `${baseUrl}/projects/${projectId}/stages`,
      { headers: HEADERS(token) }
    );

    if (stageRes.status !== 200) continue;

    try {
      const stages = baseUrl === BASE_URL_PHOENIX ? stageRes.json('data') : stageRes.json('data.content');
    
      usersData.stageMap[projectId] = stages.map(s => s.id || s.stageId || s.stage_id);

      for (const stage of stages) {
        const stageId = stage.id || stage.stageId || stage.stage_id;
        const taskRes = http.get(
          `${baseUrl}/projects/${projectId}/stages/${stageId}/tasks`,
          { headers: HEADERS(token) }
        );

        if (taskRes.status !== 200) continue;

        try {
          const tasks = baseUrl === BASE_URL_PHOENIX ? taskRes.json('data') : taskRes.json('data.content');
          // console.log(JSON.stringify(tasks));
          usersData.taskMap[stageId] = tasks.map(t => t.id || t.taskId || t.task_id);

          for (const task of tasks) {
            const taskId     = task.id || task.taskId || task.task_id;
            const subtaskRes = http.get(
              `${baseUrl}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks`,
              { headers: HEADERS(token) }
            );

            if (subtaskRes.status !== 200) continue;

            try {
              const subtasks = baseUrl === BASE_URL_PHOENIX ? subtaskRes.json('data') : subtaskRes.json('data.content');
              usersData.subtaskMap[taskId] = subtasks.map(st => st.id || st.subTaskId || st.sub_task_id);
            } catch (_) {}
          }
        } catch (_) {}
      }
    } catch (_) {}
  }
}

// ── Helper: validasi hasil collect ───────────────────────────
function validate(usersData) {
  const emptyManagers = usersData.managers.filter(m => m.projects.length === 0);
  const emptyMembers  = usersData.members.filter(m => m.projects.length === 0);

  console.log(`✅ Managers: ${usersData.managers.length}`);
  console.log(`✅ Members:  ${usersData.members.length}`);
  console.log(`✅ Projects in stageMap:  ${Object.keys(usersData.stageMap).length}`);
  console.log(`✅ Stages in taskMap:     ${Object.keys(usersData.taskMap).length}`);
  console.log(`✅ Tasks in subtaskMap:   ${Object.keys(usersData.subtaskMap).length}`);

  if (emptyManagers.length > 0)
    console.warn(`⚠️ ${emptyManagers.length} manager tanpa project`);
  if (emptyMembers.length > 0)
    console.warn(`⚠️ ${emptyMembers.length} member tanpa project`);
}

// ============================================================
// Spring Boot — collectData
// login body  : { email, password }
// token path  : data.token
// projects path: data.content (Spring Page) atau data
// ============================================================
export function collectDataSpringBoot() {
  const usersData = {
    managers:   [],
    members:    [],
    stageMap:   {},
    taskMap:    {},
    subtaskMap: {},
  };

  // Login managers
  for (let i = 1; i <= 10; i++) {
    const email = `manager${i}@example.com`;
    const loginRes = http.post(
      `${BASE_URL_SPRINGBOOT}/auth/login`,
      JSON.stringify({ email, password: 'password123' }),
      { headers: HEADERS_NO_AUTH }
    );

    if (loginRes.status !== 200) {
      console.error(`[SpringBoot] Manager login failed: ${email}`);
      continue;
    }

    const token = loginRes.json('data.token');

    const projectRes = http.get(
      `${BASE_URL_SPRINGBOOT}/projects?page=0&size=10`,
      { headers: HEADERS(token) }
    );

    let projects = [];
    if (projectRes.status === 200) {
      try {
        // Spring Boot Page → data.content atau langsung data
        const raw = projectRes.json('data.content')
                 || projectRes.json('data')
                 || [];
        projects = raw.map(p => p.projectId || p.id);
      } catch (_) {}
    }

    usersData.managers.push({ email, token, projects });

    // Ambil hierarchy dari project manager ini
    collectHierarchy(BASE_URL_SPRINGBOOT, projects, token, usersData);
  }

  // Login members
  for (let i = 1; i <= 100; i++) {
    const email = `member${i}@example.com`;
    const loginRes = http.post(
      `${BASE_URL_SPRINGBOOT}/auth/login`,
      JSON.stringify({ email, password: 'password123' }),
      { headers: HEADERS_NO_AUTH }
    );

    if (loginRes.status !== 200) {
      console.error(`[SpringBoot] Member login failed: ${email}`);
      continue;
    }

    const token = loginRes.json('data.token');

    const projectRes = http.get(
      `${BASE_URL_SPRINGBOOT}/projects?page=0&size=10`,
      { headers: HEADERS(token) }
    );

    let projects = [];
    if (projectRes.status === 200) {
      try {
        const raw = projectRes.json('data.content')
                 || projectRes.json('data')
                 || [];
        projects = raw.map(p => p.projectId || p.id);
      } catch (_) {}
    }

    usersData.members.push({ email, token, projects });
  }

  validate(usersData);
  return usersData;
}

// ============================================================
// Phoenix — collectData
// login body  : { user: { email, password } }
// token path  : token
// projects path: data
// ============================================================
export function collectDataPhoenix() {
  const usersData = {
    managers:   [],
    members:    [],
    stageMap:   {},
    taskMap:    {},
    subtaskMap: {},
  };

  // Login managers
  for (let i = 1; i <= 10; i++) {
    const email = `manager${i}@example.com`;
    const loginRes = http.post(
      `${BASE_URL_PHOENIX}/users/login`,
      JSON.stringify({ user: { email: email, password: 'password123' } }),
      { headers: HEADERS_NO_AUTH }
    );

    if (loginRes.status !== 200) {
      console.error(`[Phoenix] Manager login failed: ${email}`);
      continue;
    }

    const token = loginRes.json('token');

    const projectRes = http.get(
      `${BASE_URL_PHOENIX}/projects`,
      { headers: HEADERS(token) }
    );

    let projects = [];
    if (projectRes.status === 200) {
      try {
        projects = (projectRes.json('data') || [])
          .map(p => p.id || p.project_id);
      } catch (_) {}
    }

    usersData.managers.push({ email, token, projects });

    // Ambil hierarchy dari project manager ini
    collectHierarchy(BASE_URL_PHOENIX, projects, token, usersData);
  }

  // Login members
  for (let i = 1; i <= 100; i++) {
    const email = `member${i}@example.com`;
    const loginRes = http.post(
      `${BASE_URL_PHOENIX}/users/login`,
      JSON.stringify({ user: { email: email, password: 'password123' } }),
      { headers: HEADERS_NO_AUTH }
    );

    if (loginRes.status !== 200) {
      console.error(`[Phoenix] Member login failed: ${email}`);
      continue;
    }

    const token = loginRes.json('token');

    const projectRes = http.get(
      `${BASE_URL_PHOENIX}/projects`,
      { headers: HEADERS(token) }
    );

    let projects = [];
    if (projectRes.status === 200) {
      try {
        projects = (projectRes.json('data') || [])
          .map(p => p.id || p.project_id);
      } catch (_) {}
    }

    usersData.members.push({ email, token, projects });
  }

  validate(usersData);
  return usersData;
}