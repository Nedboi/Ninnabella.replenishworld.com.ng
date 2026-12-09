"use client";

import React, { useCallback, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { invitationService } from "@/services/invitation";
import { error, success } from "@/components/alert";
import { Button } from "@/components/button";
import { useSettings } from "@/hook/use-settings";
import {
  Invitation,
  InviteStaffRequest,
  InviteStatusRequest,
  StaffDesignation,
  STAFF_DESIGNATIONS,
  PROFESSIONAL_DESIGNATIONS,
  SearchUserResult,
} from "@/types/invitation";
import { UserDetail } from "@/types/user";

interface StaffPageProps {
  searchParams?: { [key: string]: string | string[] | undefined };
}

export const StaffManagement = () => {
  const { t } = useTranslation();
  const { language } = useSettings();

  const [invites, setInvites] = useState<Invitation[]>([]);
  const [searchResults, setSearchResults] = useState<SearchUserResult[]>([]);
  const [selectedUser, setSelectedUser] = useState<SearchUserResult | null>(null);
  const [selectedDesignation, setSelectedDesignation] = useState<StaffDesignation | null>(null);
  const [selectedProfession, setSelectedProfession] = useState<StaffDesignation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [inviting, setInviting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const activeStaff = invites.filter((i) => i.status === "accepted");
  const pendingInvites = invites.filter((i) => i.status === "new");

  const fetchInvites = useCallback(async () => {
    try {
      const res = await invitationService.listShopInvites({
        lang: language?.locale,
        perPage: 50,
      });
      setInvites(res?.data || []);
    } catch (err) {
      error(err instanceof Error ? err.message : "Failed to load staff");
    } finally {
      setLoading(false);
    }
  }, [language?.locale]);

  useEffect(() => {
    fetchInvites();
  }, [fetchInvites]);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value.trim();
    setSearchQuery(q);
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await invitationService.searchUsers({
        lang: language?.locale,
        search: q,
        perPage: 10,
      });
      setSearchResults(res?.data || []);
    } catch (err) {
      setSearchResults([]);
    }
  };

  const handleSelectUser = (user: SearchUserResult) => {
    setSelectedUser(user);
    setSearchResults([]);
    setSearchQuery("");
    setInviteModalOpen(true);
  };

  const handleSendInvite = async () => {
    if (!selectedUser || !selectedDesignation) return;
    setInviting(true);
    try {
      const data: InviteStaffRequest = {
        user_id: selectedUser.id,
        role: selectedDesignation.value,
        designation: selectedProfession?.value || undefined,
      };
      await invitationService.inviteStaff(data);
      success("Invitation sent");
      setInviteModalOpen(false);
      setSelectedUser(null);
      setSelectedDesignation(null);
      setSelectedProfession(null);
      await fetchInvites();
    } catch (err) {
      error(err instanceof Error ? err.message : "Failed to send invitation");
    } finally {
      setInviting(false);
    }
  };

  const handleAcceptReject = async (id: number, status: "accepted" | "rejected" | "canceled") => {
    try {
      const data: InviteStatusRequest = { status };
      await invitationService.changeShopInviteStatus(id, data);
      success(`Invitation ${status}`);
      await fetchInvites();
    } catch (err) {
      error(err instanceof Error ? err.message : "Failed to update invitation");
    }
  };

  const handleRemoveStaff = async (id: number) => {
    if (!window.confirm("Remove this staff member from the shop?")) return;
    setDeletingId(id);
    try {
      await invitationService.deleteShopInvites([id]);
      success("Staff removed");
      await fetchInvites();
    } catch (err) {
      error(err instanceof Error ? err.message : "Failed to remove staff");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="px-4 py-4 bg-white border-b border-border-soft sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <Link href="/shop/dashboard" className="text-text-muted">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-head-md font-serif font-bold text-text-heading">
            {t("staff.management")}
          </h1>
          <Button onClick={() => setInviteModalOpen(true)} color="black">
            {t("staff.invite_staff")}
          </Button>
        </div>
      </header>

      <main className="p-4">
        {/* Invite Staff Modal */}
        {inviteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl relative">
            <button
              onClick={() => {
                setInviteModalOpen(false);
                setSelectedUser(null);
                setSelectedDesignation(null);
                setSelectedProfession(null);
              }}
              className="absolute top-4 right-4 text-text-muted hover:text-text-heading transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <h2 className="text-head-md font-serif font-bold text-text-heading mb-4 pr-8">
                {t("staff.invite_staff")}
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-2">
                    {t("staff.search_user")}
                  </label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder={t("staff.search_by_email_or_name")}
                    className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  />
                  {searchResults.length > 0 && (
                    <div className="mt-2 max-h-48 overflow-y-auto border border-border-soft rounded-xl bg-white">
                      {searchResults.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => handleSelectUser(u)}
                          className="w-full text-left px-3 py-3 hover:bg-surface-muted transition-colors border-b border-border-soft/50 last:border-b-0"
                        >
                          <div className="flex items-center gap-3">
                            {u.img ? (
                              <img
                                src={u.img}
                                alt={u.firstname}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-xs font-medium">
                                {u.firstname?.[0]}{u.lastname?.[0]}
                              </div>
                            )}
                            <div className="flex-1">
                              <div className="text-sm font-medium text-text-heading">
                                {u.firstname} {u.lastname}
                              </div>
                              <div className="text-xs text-text-muted">{u.email || u.phone}</div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedUser && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-border-soft bg-surface-muted">
                      {selectedUser.img ? (
                        <img
                          src={selectedUser.img}
                          alt={selectedUser.firstname}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-xs font-medium">
                          {selectedUser.firstname?.[0]}{selectedUser.lastname?.[0]}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-text-heading">
                          {selectedUser.firstname} {selectedUser.lastname}
                        </div>
                        <div className="text-xs text-text-muted">
                          {selectedUser.email || selectedUser.phone}
                        </div>
                      </div>
                    </div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      {t("staff.designation")}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {STAFF_DESIGNATIONS.map((d) => (
                        <button
                          key={d.value}
                          onClick={() => setSelectedDesignation(d)}
                          className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                            selectedDesignation?.value === d.value
                              ? "bg-primary text-white border-primary"
                              : "border-border-soft bg-white text-text-body"
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                    <div className='mt-3'>
                      <label className='block text-xs font-medium text-text-muted mb-2'>
                        Professional Designation
                      </label>
                      <div className='grid grid-cols-2 gap-2'>
                        {PROFESSIONAL_DESIGNATIONS.map((d) => (
                          <button
                            key={d.value}
                            type='button'
                            onClick={() => setSelectedProfession(d)}
                            className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${selectedProfession?.value === d.value ? 'bg-primary text-white border-primary' : 'border-border-soft bg-white text-text-body'}`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <Button
                        onClick={() => setInviteModalOpen(false)}
                        color="whiteOutlined"
                      >
                        {t("cancel")}
                      </Button>
                      <Button
                        onClick={handleSendInvite}
                        disabled={inviting || !selectedDesignation}
                      >
                        {inviting ? t("sending") : t("send_invitation")}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pending Invitations */}
        {pendingInvites.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-head-sm font-serif font-bold text-text-heading">
                {t("staff.pending_invitations")}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="rounded-xl p-4 border border-amber-100 bg-amber-50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-700 font-medium">
                      {t("invite.status.pending")}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-text-heading">
                    {invite.user?.firstname} {invite.user?.lastname}
                  </h3>
                  <p className="text-xs text-text-muted mb-3">
                    {invite.user?.email || invite.user?.phone}
                  </p>
                  <p className="text-xs text-text-muted mb-4">
                    {t("staff.designation")}: {invite.role || "�"}{invite.designation ? ` (${invite.designation.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())})` : ""}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() =>
                        handleAcceptReject(invite.id, "accepted")
                      }
                      size="small"
                      color="whiteOutlined"
                    >
                      {t("accept")}
                    </Button>
                    <Button
                      onClick={() =>
                        handleAcceptReject(invite.id, "rejected")
                      }
                      size="small"
                      color="whiteOutlined"
                      className="text-red-600 border-red-100 bg-red-50"
                    >
                      {t("decline")}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Active Staff */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-head-sm font-serif font-bold text-text-heading">
              {t("staff.active_staff")}
            </h2>
            <span className="text-xs font-medium text-text-muted">
              {activeStaff.length} {t("staff.members")}
            </span>
          </div>
          {activeStaff.length === 0 ? (
            <div className="rounded-xl p-8 border border-border-soft bg-surface-muted text-center">
              <p className="text-text-muted">{t("staff.no_staff_yet")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeStaff.map((invite) => (
                <div key={invite.id} className="rounded-xl p-4 border border-border-soft bg-white">
                  <div className="flex items-center gap-3 mb-3">
                    {invite.user?.img ? (
                      <img
                        src={invite.user.img}
                        alt={invite.user?.firstname ?? ""}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-xs font-medium">
                        {invite.user?.firstname?.[0]}{invite.user?.lastname?.[0]}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="text-sm font-medium text-text-heading">
                        {invite.user?.firstname} {invite.user?.lastname}
                      </div>
                      <div className="text-xs text-text-muted">
                        {invite.user?.email || invite.user?.phone}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">
                      {t("invite.status.accepted")}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mb-4">
                    {t("staff.designation")}: {invite.role || "�"}{invite.designation ? ` (${invite.designation.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())})` : ""}
                  </p>
                  <Button
                    onClick={() => handleRemoveStaff(invite.id)}
                    size="small"
                    color="whiteOutlined"
                    className="w-full text-red-600 border-red-100 bg-red-50 hover:bg-red-100"
                    disabled={deletingId === invite.id}
                  >
                    {deletingId === invite.id ? t("removing") : t("staff.remove")}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default StaffManagement;


