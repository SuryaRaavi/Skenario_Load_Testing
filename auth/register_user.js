import http from 'k6/http';
import { OPTIONS, HEADERS_NO_AUTH, BASE_URL_SPRINGBOOT, TEST_OPTIONS, BASE_URL_PHOENIX } from '../utils/config.js';


export const options = OPTIONS

export default function(){
  // http.post( // Spring Boot
  //     `${BASE_URL_SPRINGBOOT}/users`,
  //     JSON.stringify({
  //       email:    `member_${__VU}_${__ITER}@example.com`,
  //       password: "password123",
  //       role:     2,
  //     }),
  //     { headers: HEADERS_NO_AUTH }
  //   );

  http.post( // Phoenix
      `${BASE_URL_PHOENIX}/users`,
      JSON.stringify({
        user: {
          email:    `member_${__VU}_${__ITER}@example.com`,
          password: "password123"
        }
      }),
      { headers: HEADERS_NO_AUTH }
    );
}