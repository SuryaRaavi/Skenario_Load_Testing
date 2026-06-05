import http from 'k6/http';
import { check } from 'k6';
import { collectDataPhoenix, collectDataSpringBoot } from '../utils/setup.js';
import { BASE_URL_PHOENIX, BASE_URL_SPRINGBOOT, HEADERS, OPTIONS, TEST_OPTIONS } from '../utils/config.js';


export const options = OPTIONS;

export function setup(){
  // return collectDataPhoenix()
  return collectDataSpringBoot()
}

export default function(usersData){
  const managerProjects = usersData.managers[(__VU - 1) % usersData.managers.length].projects;
  const memberProjects = usersData.members[(__VU - 1) % usersData.members.length].projects;
  const managerToken = usersData.managers[(__VU - 1) % usersData.managers.length].token;
  const memberToken  = usersData.members[(__VU - 1) % usersData.members.length].token;
  const managerProjectId = managerProjects[(__VU - 1) % managerProjects.length];
  const memberProjectId = memberProjects[(__VU - 1) % memberProjects.length];

  let createdId = null;
  let joinCode = null;

  const createRes = http.post(
    `${BASE_URL_SPRINGBOOT}/projects`,
    JSON.stringify({
      projectName: `JoinTest VU${__VU} ITER${__ITER}`,
      startDate:   '2025-01-01',
      endDate:     '2025-12-31',
    }),
    { headers: HEADERS(managerToken) }
  );

  try { createdId = createRes.json('data.projectId'); } catch (_) {}

  if (!createdId) return;

  const res = http.get(
    `${BASE_URL_SPRINGBOOT}/projects/${createdId}/join`,
    { headers: HEADERS(managerToken), tags: { endpoint: 'GET /projects/:id/join' } }
  );

  try { joinCode = res.json('data'); } catch (_) {}

  if (!joinCode) return;

  http.post(
    `${BASE_URL_SPRINGBOOT}/projects/join`,
     JSON.stringify({
      joinCode: joinCode
    }),
    {
      headers: HEADERS(memberToken)
    }
  );
  
  // const createRes =  http.post(
  //   `${BASE_URL_PHOENIX}/projects`,
  //   JSON.stringify({
  //     project:{
  //       project_name: `Load Test Project VU${__VU} ITER${__ITER}`,
  //       start_date:   '2025-01-01',
  //       end_date:     '2025-12-31',
  //     }
  //   }),
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  // try { createdId = createRes.json('data.id'); } catch (_) {}
  // if (!createdId) return;

  // const res = http.get(
  //   `${BASE_URL_PHOENIX}/projects/${createdId}/join`,
  //   {
  //     headers: HEADERS(managerToken)
  //   }
  // );

  // try { joinCode = res.json('data.join_code'); } catch (_) {}
  // if (!joinCode) return;

  // http.post(
  //   `${BASE_URL_PHOENIX}/projects/join?joinCode=${joinCode}`,
  //   JSON.stringify({
  //     join_code: joinCode
  //   }),
  //   {
  //     headers: HEADERS(memberToken)
  //   }
  // );
}
