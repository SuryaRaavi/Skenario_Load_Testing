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


  // http.patch(
  //   `${BASE_URL_SPRINGBOOT}/projects/${managerProjectId}/stages/${managerStageId}`,
  //   JSON.stringify({
  //     stageName: `Load Test for updated Stage VU${__VU} ITER${__ITER}`,
  //     description:  'Stage updated during load testing'
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );
       
  http.patch(
    `${BASE_URL_PHOENIX}/projects/${managerProjectId}/stages/${managerStageId}`,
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
}
