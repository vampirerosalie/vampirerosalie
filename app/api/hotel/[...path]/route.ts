import { env } from 'cloudflare:workers';
import { handleHotelRequest } from '../../../battle19/http.js';

export const dynamic = 'force-dynamic';
const handle = (request: Request) => {
  const hotelEnv = env as typeof env & Partial<Record<'HOTEL_READING_1' | 'HOTEL_READING_2' | 'HOTEL_READING_3' | 'HOTEL_READING_4', string>>;
  const curriculumParts = [hotelEnv.HOTEL_READING_1, hotelEnv.HOTEL_READING_2, hotelEnv.HOTEL_READING_3, hotelEnv.HOTEL_READING_4];
  return handleHotelRequest(request, env.DB, { curriculumParts });
};
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS };
