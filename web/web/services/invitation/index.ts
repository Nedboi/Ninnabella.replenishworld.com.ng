import fetcher from "@/lib/fetcher";
import { DefaultResponse, Paginate, ParamsType } from "@/types/global";
import { buildUrlQueryParams } from "@/utils/build-url-query-params";
import {
  Invitation,
  InviteStaffRequest,
  InviteStaffResponse,
  InviteStatusRequest,
  InviteStatusResponse,
  InviteDeleteRequest,
  SearchUserResult,
} from "@/types/invitation";

export const invitationService = {
  /**
   * Shop owner: Invite a staff member to their shop.
   * POST v1/dashboard/seller/shop/invitation/link
   */
  inviteStaff: (data: InviteStaffRequest) =>
    fetcher.post<InviteStaffResponse>(
      "v1/dashboard/seller/shop/invitation/link",
      { body: data as unknown }
    ),

  /**
   * Shop owner: List pending/accepted invitations for their shop.
   * GET v1/dashboard/seller/shops/invites/paginate
   */
  listShopInvites: (params?: ParamsType) =>
    fetcher<Paginate<Invitation>>(
      buildUrlQueryParams("v1/dashboard/seller/shops/invites/paginate", params)
    ),

  /**
   * Shop owner: Change invitation status (cancel/reject).
   * POST v1/dashboard/seller/shops/invites/{id}/status/change
   */
  changeShopInviteStatus: (id: number, data: InviteStatusRequest) =>
    fetcher.post<InviteStatusResponse>(
      `v1/dashboard/seller/shops/invites/${id}/status/change`,
      { body: data as unknown }
    ),

  /**
   * Shop owner: Delete invitations.
   * DELETE v1/dashboard/seller/shop/invitations/delete
   */
  deleteShopInvites: (ids: number[]) =>
    fetcher.delete("v1/dashboard/seller/shop/invitations/delete", {
      body: { ids },
    }),

  /**
   * User: List invitations received by the logged-in user.
   * GET v1/dashboard/user/invites/paginate
   */
  listUserInvites: (params?: ParamsType) =>
    fetcher<Paginate<Invitation>>(
      buildUrlQueryParams("v1/dashboard/user/invites/paginate", params)
    ),

  /**
   * User: Accept or decline an invitation.
   * POST v1/dashboard/user/shop/invitation/{id}/status/change
   */
  changeUserInviteStatus: (id: number, data: InviteStatusRequest) =>
    fetcher.post<InviteStatusResponse>(
      `v1/dashboard/user/shop/invitation/${id}/status/change`,
      { body: data as unknown }
    ),

  /**
   * User: Delete received invitations.
   * DELETE v1/dashboard/user/shop/invitation/delete
   */
  deleteUserInvites: (ids: number[]) =>
    fetcher.delete("v1/dashboard/user/shop/invitation/delete", {
      body: { ids },
    }),

  /**
   * Search for existing users to invite (by email/username/name/phone).
   * GET v1/dashboard/user/search-sending
   */
  searchUsers: (params?: ParamsType) =>
    fetcher<Paginate<SearchUserResult>>(
      buildUrlQueryParams("v1/dashboard/user/search-sending", params)
    ),
};
