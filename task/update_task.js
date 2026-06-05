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


  // http.patch(
  //   `${BASE_URL_SPRINGBOOT}/projects/${managerProjectId}/stages/${managerStageId}/tasks/${managerTaskId}`,
  //   JSON.stringify({
  //     taskName: `Update Test Task VU${__VU} ITER${__ITER}`,
  //     description:  'Task updated during load testing',
  //     priority: 4,
  //     label: "Task label",
  //     dueDate: "2026-12-30"
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );
       
  http.patch(
    `${BASE_URL_PHOENIX}/projects/${managerProjectId}/stages/${managerStageId}/tasks/${managerTaskId}`,
    JSON.stringify({
      task:{
        task_name: `Updated Test Task VU${__VU} ITER${__ITER}`,
        description:  'Task updated during load testing',
        priority: 4,
        label: "Task label",
        due_date: "2026-12-30"
      }
    }),
    {
      headers: HEADERS(managerToken)
    }
  );
}
