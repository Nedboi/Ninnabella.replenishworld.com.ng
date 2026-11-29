import { DefaultResponse, Paginate, ParamsType } from "@/types/global";
import fetcher from "@/lib/fetcher";
import { buildUrlQueryParams } from "@/utils/build-url-query-params";
import { Booking } from "@/types/booking";
import { TaxiDriver } from "@/types/taxi";

export const providerService = {
  statistics: (params?: ParamsType) =>
    fetcher<DefaultResponse<{ statistics: Record<string, unknown> }>>(
      buildUrlQueryParams("v1/dashboard/provider/statistics", params)
    ),
  profile: () => fetcher<DefaultResponse<{ user: any; shop: any; taxi_driver: any }>>("v1/dashboard/provider/profile"),
  updateProfile: (data: Record<string, unknown>) =>
    fetcher.put("v1/dashboard/provider/profile", { body: data }),
  types: () => fetcher<DefaultResponse<Record<string, string>>>("v1/dashboard/provider/types"),
};

export const taxiDriverService = {
  show: () => fetcher<DefaultResponse<{ taxi_driver: TaxiDriver; user: any }>>("v1/dashboard/taxi-driver/show"),
  updateLocation: (data: Record<string, unknown>) =>
    fetcher.post("v1/dashboard/taxi-driver/settings/location", { body: data }),
  setOnline: () => fetcher.post("v1/dashboard/taxi-driver/settings/online"),
  rideRequests: () => fetcher<DefaultResponse<Booking[]>>("v1/dashboard/taxi-driver/ride-requests"),
};
