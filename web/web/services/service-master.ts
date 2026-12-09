import fetcher from "@/lib/fetcher";
import { DefaultResponse, Paginate, ParamsType } from "@/types/global";
import { buildUrlQueryParams } from "@/utils/build-url-query-params";

export const serviceMasterService = {
  list: (params?: ParamsType) =>
    fetcher<Paginate<any>>(buildUrlQueryParams("v1/dashboard/seller/service-masters", params)),
  create: (data: {
    service_id: number;
    master_id: number;
    shop_id: number;
    price: number;
    interval: number;
    active?: boolean;
    type?: string;
    gender?: number;
  }) => fetcher.post<DefaultResponse<any>>("v1/dashboard/seller/service-masters", { body: data }),
  delete: (id: number) =>
    fetcher.delete<DefaultResponse<any>>(`v1/dashboard/seller/service-masters/${id}`),
};
