import { DefaultResponse, Paginate, ParamsType } from "@/types/global";
import fetcher from "@/lib/fetcher";
import { buildUrlQueryParams } from "@/utils/build-url-query-params";
import { Service, ServiceMasterInfo, MassageType } from "@/types/service";

export const serviceService = {
  list: (params?: ParamsType) =>
    fetcher<Paginate<Service>>(buildUrlQueryParams("v1/rest/services", params)),
  getById: (id?: string | null, params?: ParamsType) =>
    fetcher<DefaultResponse<Service>>(buildUrlQueryParams(`v1/rest/services/${id}`, params)),
  getServiceMasters: (params?: ParamsType) =>
    fetcher<Paginate<ServiceMasterInfo>>(buildUrlQueryParams("v1/rest/service-masters", params)),
  massageTypes: (params?: ParamsType) =>
    fetcher<Paginate<MassageType>>(buildUrlQueryParams("v1/rest/massage-types", params)),
  massageServices: (params?: ParamsType) =>
    fetcher<Paginate<Service>>(buildUrlQueryParams("v1/rest/massage-services", params)),
  massageServicesList: (params?: ParamsType) =>
    fetcher<Paginate<Service>>(buildUrlQueryParams("v1/rest/massage-services/list", params)),
};

export const providerServiceService = {
  list: (params?: ParamsType) =>
    fetcher<Paginate<Service>>(buildUrlQueryParams("v1/dashboard/provider/services", params)),
  create: (data: Record<string, unknown>) =>
    fetcher.post<DefaultResponse<Service>>("v1/dashboard/provider/services", { body: data }),
  update: (id: string | number, data: Record<string, unknown>) =>
    fetcher.put<DefaultResponse<Service>>(`v1/dashboard/provider/services/${id}`, { body: data }),
  remove: (id: string | number) =>
    fetcher.delete<DefaultResponse<null>>(`v1/dashboard/provider/services/${id}`),
};
