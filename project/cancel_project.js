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
  

  // http.patch(
  //   `${BASE_URL_SPRINGBOOT}/projects/${managerProjectId}/cancel-project`,
  //   null,
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );
  
  http.patch(
    `${BASE_URL_PHOENIX}/projects/${managerProjectId}/cancel`,
    JSON.stringify({
      project: {is_cancelled: true}
    }),
    {
      headers: HEADERS(managerToken)
    }
  );
}
