"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import dayjs from "dayjs";
import { invitationService } from "@/services/invitation";
import { useSettings } from "@/hook/use-settings";
import { error, success } from "@/components/alert";
import { Button } from "@/components/button";
import { Empty } from "@/components/empty";
import { Invitation, InviteStatusRequest } from "@/types/invitation";

const DESIGNATION_LABELS: Record<string, string> = {
  master: "Masseuse",
  manager: "Shop Manager",
  deliveryman: "Delivery Staff",
};

export const UserInvitations = () => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const [invites, setInvites] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvites = useCallback(async () => {
    try {
      const res = await invitationService.listUserInvites({
        lang: language?.locale,
        perPage: 50,
      });
      setInvites(res?.data || []);
    } catch (err) {
      error(err instanceof Error ? err.message : t("something_went_wrong"));
    } finally {
      setLoading(false);
    }
  }, [language?.locale, t]);

  useEffect(() => {
    fetchInvites();
  }, [fetchInvites]);

  const pendingInvites = invites.filter((invite) => invite.status === "new");
  const respondedInvites = invites.filter((invite) => invite.status !== "new");

  const handleRespond = async (id: number, status: "accepted" | "rejected") => {
    try {
      const data: InviteStatusRequest = { status };
      await invitationService.changeUserInviteStatus(id, data);
      success(t("invite.status." + status));
      await fetchInvites();
    } catch (err) {
      error(err instanceof Error ? err.message : t("something_went_wrong"));
    }
  };

  const designationLabel = (role: string | null) =>
    DESIGNATION_LABELS[role ?? ""] || role || "—";

  const statusBadge = (status: string) => {
    const config: Record<string, { color: string; text: string }> = {
      new: { color: "bg-amber-50 text-amber-700 border-amber-100", text: t("invite.status.pending") },
      accepted: { color: "bg-emerald-50 text-emerald-700 border-emerald-100", text: t("invite.status.accepted") },
      rejected: { color: "bg-red-50 text-red-700 border-red-100", text: t("invite.status.rejected") },
      canceled: { color: "bg-gray-50 text-gray-700 border-gray-100", text: t("invite.status.canceled") },
    };
    return config[status] ?? config["canceled"];
  };

  const shopUrl = (invite: Invitation) =>
    `/shops/${invite.shop?.slug ?? invite.shop?.id}`;

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "-";
    return dayjs(date).format("DD MMM, YY");
  };

  const shopAvatar = (invite: Invitation) => {
    if (invite.shop?.logo_img) {
      return (
        <img
          src={invite.shop.logo_img}
          alt={invite.shop?.translation?.title || "Shop"}
          width={40}
          height={40}
          className="rounded-full object-cover border-2 border-white"
        />
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center">
        {invite.shop?.translation?.title?.charAt(0) || "S"}
      </div>
    );
  };

  const shopHeader = (invite: Invitation) => (
    <>
      {invite.shop?.translation?.title ? (
        <Link href={shopUrl(invite)} className="text-sm font-medium text-text-heading hover:underline">
          {invite.shop.translation.title}
        </Link>
      ) : (
        <span className="text-sm font-medium text-text-heading">{t("shop")}</span>
      )}
      <p className="text-xs text-text-muted">
        {invite.createdBy
          ? `${invite.createdBy.firstname} ${invite.createdBy.lastname}`
          : t("shop.owner")}
      </p>
    </>
  );

  if (loading) {
    return (
      <section className="xl:container px-4 py-7 flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-surface-muted animate-pulse" />
          <p className="text-body-sm text-text-muted">{t("loading")}</p>
        </div>
      </section>
    );
  }

  const renderInviteCard = (invite: Invitation, pending: boolean) => (
    <div
      key={invite.id}
      className={[
        "rounded-xl p-4 flex items-center justify-between",
        pending
          ? "border border-amber-100 bg-amber-50"
          : "border border-border-soft bg-white",
      ].join(" ")}
    >
      <div className="flex items-center gap-3 flex-1">
        {shopAvatar(invite)}
        <div>
          {shopHeader(invite)}
          <p className="text-xs text-text-muted mb-1">
            {t("staff.designation")}: {designationLabel(invite.role)}
          </p>
          <p className="text-xs text-text-muted">{formatDate(invite.created_at)}</p>
        </div>
      </div>
      {pending ? (
        <div className="flex gap-2">
          <Button
            onClick={() => handleRespond(invite.id, "accepted")}
            size="small"
            color="whiteOutlined"
          >
            {t("accept")}
          </Button>
          <Button
            onClick={() => handleRespond(invite.id, "rejected")}
            size="small"
            color="whiteOutlined"
            className="text-red-600 border-red-100 bg-red-50"
          >
            {t("decline")}
          </Button>
        </div>
      ) : (
        <span className={statusBadge(invite.status).color}>
          {statusBadge(invite.status).text}
        </span>
      )}
    </div>
  );

  return (
    <section className="xl:container px-4 py-7">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-head-md font-serif font-bold text-text-heading">
          {t("invitations.title")}
        </h1>
      </div>

      {invites.length === 0 ? (
        <Empty
          text="invitations.empty"
          smallText
          description="invitations.empty_description"
        />
      ) : (
        <>
          {pendingInvites.length > 0 && (
            <section className="mb-8">
              <h2 className="text-head-sm font-serif font-bold text-text-heading mb-4">
                {t("invitations.pending")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingInvites.map((invite) =>
                  renderInviteCard(invite, true)
                )}
              </div>
            </section>
          )}

          {respondedInvites.length > 0 && (
            <section>
              <h2 className="text-head-sm font-serif font-bold text-text-heading mb-4">
                {t("invitations.responded")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {respondedInvites.map((invite) =>
                  renderInviteCard(invite, false)
                )}
              </div>
            </section>
          )}
        </>
      )}
    </section>
  );
};

export default UserInvitations;