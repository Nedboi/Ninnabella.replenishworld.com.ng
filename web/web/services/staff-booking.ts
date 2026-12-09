import fetcher from "@/lib/fetcher";
import { DefaultResponse, Paginate, ParamsType } from "@/types/global";
import { buildUrlQueryParams } from "@/utils/build-url-query-params";
import { Booking } from "@/types/booking";

export const staffBookingService = {
  list: (params?: ParamsType) =>
    fetcher<Paginate<Booking>>(
      buildUrlQueryParams("v1/dashboard/master/bookings", params)
    ),
  show: (id: number, params?: ParamsType) =>
    fetcher<DefaultResponse<Booking>>(
      buildUrlQueryParams(`v1/dashboard/master/bookings/${id}`, params)
    ),
  updateStatus: (id: number, status: string) =>
    fetcher.post<DefaultResponse<Booking>>(
      `v1/dashboard/master/bookings/${id}/status/update`,
      { body: { status } }
    ),
};
