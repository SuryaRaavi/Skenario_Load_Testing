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
  const memberToken  = usersData.members[(__VU - 1) % usersData.members.length].token;


  // http.get(
  //   `${BASE_URL_SPRINGBOOT}/projects`,
  //   {
  //     headers: HEADERS(memberToken)
  //   }
  // );
  
  http.get(
    `${BASE_URL_PHOENIX}/projects`,
    {
      headers: HEADERS(memberToken)
    }
  );
}
