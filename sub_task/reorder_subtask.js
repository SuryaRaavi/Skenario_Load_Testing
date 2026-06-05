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
  const managerTasks = usersData.taskMap[managerStageId];
  const managerTaskId = managerTasks[(__VU - 1) % managerTasks.length];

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

  // let taskId = null;
  // try{ taskId = createTaskRes.json('data.taskId') }catch(_){}
  // if (!taskId) return;

  // const createSubtaskRes = http.post(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks`,
  //   JSON.stringify({
  //     subTaskName: `Load Test Sub Task VU${__VU} ITER${__ITER}`,
  //     description:  'Sub Task created during load testing',
  //     label: "Sub Task label",
  //     dueDate: "2026-12-31"
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  // http.post(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks`,
  //   JSON.stringify({
  //     subTaskName: `Load Test Sub Task VU${__VU} ITER${__ITER}`,
  //     description:  'Sub Task created during load testing',
  //     label: "Sub Task label",
  //     dueDate: "2026-12-31"
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  // let subtaskId = null;
  // try{ subtaskId = createSubtaskRes.json('data.subTaskId') }catch(_){}
  // if (!subtaskId) return;

  // http.patch(
  //   `${BASE_URL_SPRINGBOOT}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks/reorder`,
  //   JSON.stringify({
  //     id: subtaskId,
  //     order: 2
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );
     
  //====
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

  let taskId = null;
  try{ taskId = createTaskRes.json('data.id') }catch(_){}
  if (!taskId) return;

  const createSubtaskRes = http.post(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks`,
    JSON.stringify({
      sub_task:{
        sub_task_name: `Load Test Sub Task VU${__VU} ITER${__ITER}`,
        description:  'Sub Task created during load testing',
        label: "Sub Task label",
        due_date: "2026-12-31",
        task_id: taskId
      }
    }),
    {
      headers: HEADERS(managerToken)
    }
  );

  http.post(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks`,
    JSON.stringify({
      sub_task:{
        sub_task_name: `Load Test Sub Task VU${__VU} ITER${__ITER}`,
        description:  'Sub Task created during load testing',
        label: "Sub Task label",
        due_date: "2026-12-31",
        task_id: taskId
      }
    }),
    {
      headers: HEADERS(managerToken)
    }
  );

  let subtaskId = null;
  try{ subtaskId = createSubtaskRes.json('data.id') }catch(_){}
  if (!subtaskId) return;

  http.patch(
    `${BASE_URL_PHOENIX}/projects/${projectId}/stages/${stageId}/tasks/${taskId}/sub_tasks/${subtaskId}/reorder`,
    JSON.stringify({
      sub_task_order: 2
    }),
    {
      headers: HEADERS(managerToken)
    }
  );
}
