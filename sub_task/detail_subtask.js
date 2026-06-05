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
  const memberProjects = usersData.members[(__VU - 1) % usersData.members.length].projects;
  const memberToken  = usersData.members[(__VU - 1) % usersData.members.length].token;
  const memberProjectId = memberProjects[(__VU - 1) % memberProjects.length];
  const memberStages = usersData.stageMap[memberProjectId];
  const memberStageId = memberStages[(__VU - 1) % memberStages.length]
  const memberTasks = usersData.taskMap[memberStageId];
  const memberTaskId = memberTasks[(__VU - 1) % memberTasks.length];
  const memberSubTasks = usersData.subtaskMap[memberTaskId];
  const memberSubTaskId = memberSubTasks[(__VU - 1) % memberSubTasks.length]

  // http.get(
  //   `${BASE_URL_SPRINGBOOT}/projects/${memberProjectId}/stages/${memberStageId}/tasks/${memberTaskId}/sub_tasks/${memberSubTaskId}`,
  //   {
  //     headers: HEADERS(memberToken)
  //   }
  // );
  
  http.get(
    `${BASE_URL_PHOENIX}/projects/${memberProjectId}/stages/${memberStageId}/tasks/${memberTaskId}/sub_tasks/${memberSubTaskId}`,
    {
      headers: HEADERS(memberToken)
    }
  );
}
