export interface Invitation {
  id: number;
  shop_id: number;
  user_id: number;
  role: string | null;
  designation: string | null;
  created_by: number | null;
  status: string;
  created_at: string | null;
  updated_at: string | null;
  shop?: ShopInviteSummary | null;
  user?: InvitedUserSummary | null;
  createdBy?: InvitedUserSummary | null;
}

export interface ShopInviteSummary {
  id: number;
  slug: string | null;
  translation?: {
    title: string;
    description?: string;
    address?: string;
  } | null;
  logo_img: string | null;
}

export interface InvitedUserSummary {
  id: number;
  firstname: string | null;
  lastname: string | null;
  img: string | null;
  email: string | null;
  phone: string | null;
}

export interface InviteStaffRequest {
  user_id: number;
  role: string;
  designation?: string;
}

export interface InviteStaffResponse {
  status: boolean;
  code: number;
  message?: string;
  data: Invitation;
}

export interface InviteStatusRequest {
  status: "new" | "accepted" | "rejected" | "canceled";
}

export interface InviteStatusResponse {
  status: boolean;
  data: Invitation;
}

export interface InviteDeleteRequest {
  ids: number[];
}

export interface StaffDesignation {
  value: string;
  label: string;
}

export const STAFF_DESIGNATIONS: StaffDesignation[] = [
  { value: "master", label: "Masseuse" },
  { value: "manager", label: "Shop Manager" },
  { value: "deliveryman", label: "Delivery Staff" },
];

export const PROFESSIONAL_DESIGNATIONS: StaffDesignation[] = [
  { value: "barber", label: "Barber" },
  { value: "hair_stylist", label: "Hair Stylist" },
  { value: "nail_technician", label: "Nail Technician" },
  { value: "pedicurist", label: "Pedicurist" },
  { value: "manicurist", label: "Manicurist" },
  { value: "masseuse", label: "Masseuse" },
  { value: "massage_therapist", label: "Massage Therapist" },
  { value: "spa_therapist", label: "Spa Therapist" },
  { value: "esthetician", label: "Esthetician / Skincare Specialist" },
  { value: "makeup_artist", label: "Makeup Artist" },
  { value: "receptionist", label: "Receptionist / Front Desk" },
  { value: "shop_manager", label: "Shop Manager" },
  { value: "other", label: "Other / Custom" },
];

export interface SearchUserResult {
  id: number;
  firstname: string;
  lastname: string;
  img: string | null;
  email: string | null;
  phone: string | null;
  active: boolean;
}
