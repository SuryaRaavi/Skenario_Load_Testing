import http from 'k6/http';
import { check } from 'k6';
import { collectDataPhoenix, collectDataSpringBoot } from '../utils/setup.js';
import { BASE_URL_PHOENIX, BASE_URL_SPRINGBOOT, HEADERS, OPTIONS, TEST_OPTIONS } from '../utils/config.js';


export const options = OPTIONS;

export function setup(){
  return collectDataPhoenix()
  // return collectDataSpringBoot()
}

export default function(usersData){
  const managerProjects = usersData.managers[(__VU - 1) % usersData.managers.length].projects;
  const managerToken = usersData.managers[(__VU - 1) % usersData.managers.length].token;
  const managerProjectId = managerProjects[(__VU - 1) % managerProjects.length];
  const managerStages = usersData.stageMap[managerProjectId];
  const managerStageId = managerStages[(__VU - 1) % managerStages.length];

  //  // ✅ Buat project baru per iterasi → dijamin tidak bentrok dengan VU lain
  // const createProjectRes = http.post(
  //   `${BASE_URL_SPRINGBOOT}/projects`,
  //   JSON.stringify({
  //     projectName: `Reorder Test VU${__VU} ITER${__ITER}`,
  //     description: 'Description',
  //     startDate: '2025-01-01',
  //     endDate:   '2025-12-31',
  //   }),
  //   { headers: HEADERS(managerToken) }
  // );

  // let projectId = null;
  // try { projectId = createProjectRes.json('data.projectId'); } catch (_) {}
  // if (!projectId) return;

  // // Buat stage di project baru tersebut
  // const createStageRes = http.post(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages`,
  //   JSON.stringify({
  //     stageName:   `Load Test Stage VU${__VU} ITER${__ITER}`,
  //     description: 'Stage created during load testing'
  //   }),
  //   { headers: HEADERS(managerToken) }
  // );

  // let stageId = null;
  // try { stageId = createStageRes.json('data.stageId'); } catch (_) {}
  // if (!stageId) return;

  // const createTaskRes = http.post(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages/${stageId}/tasks`,
  //   JSON.stringify({
  //     taskName: `Load Test Task VU${__VU} ITER${__ITER}`,
  //     description:  'Task created during load testing',
  //     priority: 5,
  //     label: "Task label",
  //     dueDate: "2026-12-31"
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  // http.post(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages/${stageId}/tasks`,
  //   JSON.stringify({
  //     taskName: `Load Test Task VU${__VU} ITER${__ITER}`,
  //     description:  'Task created during load testing',
  //     priority: 5,
  //     label: "Task label",
  //     dueDate: "2026-12-31"
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  // let taskId = null;
  // try{ taskId = createTaskRes.json('data.taskId') }catch(_){}
  // if (!taskId) return;

  // http.patch(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages/${stageId}/tasks/reorder`,
  //   JSON.stringify({
  //     id: taskId,
  //     order: 2
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  const createProjectRes =  http.post(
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
      headers: HEADERS(managerToken)
    }
  );

  let projectId = null;
  try { projectId = createProjectRes.json('data.id'); } catch (_) {}
  if (!projectId) return;

  const createStageRes = http.post(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages`,
    JSON.stringify({
      stage:{
        stage_name: `Load Test Stage VU${__VU} ITER${__ITER}`,
        description:  'Stage created during load testing'
      }
    }),
    {
      headers: HEADERS(managerToken)
    }
  );

  let stageId = null;
  try { stageId = createStageRes.json('data.id'); } catch (_) {}
  if (!stageId) return;

  const createTaskRes = http.post(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages/${stageId}/tasks`,
    JSON.stringify({
      task:{
        task_name: `Load Test Task VU${__VU} ITER${__ITER}`,
        description:  'Task created during load testing',
        priority: 5,
        label: "Task label",
        due_date: "2026-12-31",
        stage_id: stageId
      }
    }),
    {
      headers: HEADERS(managerToken)
    }
  );

  http.post(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages/${stageId}/tasks`,
    JSON.stringify({
      task:{
        task_name: `Load Test Task VU${__VU} ITER${__ITER}`,
        description:  'Task created during load testing',
        priority: 5,
        label: "Task label",
        due_date: "2026-12-31",
        stage_id: stageId
      }
    }),
    {
      headers: HEADERS(managerToken)
    }
  );

  let taskId = null;
  try{ taskId = createTaskRes.json('data.id') }catch(_){}
  if (!taskId) return;
      

  http.patch(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/reorder`,
    JSON.stringify({
      task_order: 2
    }),
    {
      headers: HEADERS(managerToken)
    }
  );
}
