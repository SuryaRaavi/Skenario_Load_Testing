import http from 'k6/http';
import { OPTIONS, BASE_URL_SPRINGBOOT, HEADERS_NO_AUTH, BASE_URL_PHOENIX, TEST_OPTIONS } from '../utils/config.js';


export const options = OPTIONS

export default function(){
  // http.post( // Spring Boot
  //     `${BASE_URL_SPRINGBOOT}/auth/login`,
  //     JSON.stringify({
  //       email:    `member${((__VU - 1) % 100) + 1}@example.com`,
  //       password: "password123"
  //     }),
  //     { headers: HEADERS_NO_AUTH }
  //   );

  http.post( // Phoenix
      `${BASE_URL_PHOENIX}/users/login`,
      JSON.stringify({
        user: {
          email:    `member${((__VU - 1) % 100) + 1}@example.com`,
          password: "password123"
        }
      }),
      { headers: HEADERS_NO_AUTH }
  );
}