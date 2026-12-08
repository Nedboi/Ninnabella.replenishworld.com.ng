"use client";

import React, { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userService } from "@/services/user";
import useUserStore from "@/global-store/user";
import Link from "next/link";
import { UpdateProfileBody, UpdateProfileFormValues } from "@/types/user";
import { Button } from "@/components/button";
import { useTranslation } from "react-i18next";
import { error, success } from "@/components/alert";
import NetworkError from "@/utils/network-error";
import dynamic from "next/dynamic";
import { Modal } from "@/components/modal";
import ProfileForm, { FormLoading } from "./components/profile-form";

const PasswordForm = dynamic(() => import("./components/password-form"));

const Profile = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const user = useUserStore((state) => state.user);

  const dashboardLabelByProvider: Record<string, string> = {
    spa_owner: "Shop Owner Dashboard",
    spa_masseuse: "Masseuse Dashboard",
    independent_masseuse: "Masseuse Dashboard",
    taxi_driver: "Taxi Driver Dashboard",
    agent: "Agent Dashboard",
  };
  const dashboardByProvider: Record<string, string> = {
    spa_owner: "/shop/dashboard",
    spa_masseuse: "/provider/masseuse",
    independent_masseuse: "/provider/masseuse",
    taxi_driver: "/provider/taxi",
    agent: "/provider/agent",
  };

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => userService.profile(),
    refetchOnWindowFocus: false,
  });

  const dashboardHref = user?.provider_type ? dashboardByProvider[user.provider_type] : null;
  const dashboardLabel = user?.provider_type ? dashboardLabelByProvider[user.provider_type] : "Go to Dashboard";
  const shopOwnerShop = profile?.data?.shop || null;
  const isShopOwner = user?.provider_type === "spa_owner";
  const shopStatus = shopOwnerShop?.status;
  const shopIsActive = shopOwnerShop?.status === "approved" && shopOwnerShop?.open !== false;

  const { mutate: updateProfile, isLoading: isUpdating } = useMutation({
    mutationFn: (body: UpdateProfileBody) => userService.update(body),
    onError: (err: NetworkError) => {
      error(err.message);
    },
  });

  const handleUpdateProfile = useCallback((body: UpdateProfileFormValues) => {
    updateProfile(body, {
      onSuccess: () => {
        queryClient.invalidateQueries(["profile"]);
        success(t("successfully.updated"));
      },
    });
  }, []);

  const handleClosePasswordModal = useCallback(() => {
    setIsPasswordModalOpen(false);
  }, []);

  return (
    <div className="flex-1 relative">
      {dashboardHref && (
        <>
          <Link
            href={dashboardHref}
            className="mb-4 flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm font-semibold text-primary"
          >
            {dashboardLabel}
            <span aria-hidden="true">→</span>
          </Link>
          {isShopOwner && shopOwnerShop && !shopIsActive && (
            <div className="mb-4 p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-sm">
              {shopStatus === "new" || shopStatus === "edited"
                ? "Your shop is pending approval"
                : shopStatus === "rejected"
                  ? "Your shop application was rejected"
                  : "Your shop is currently inactive"}
            </div>
          )}
        </>
      )}
      {isLoading ? (
        <FormLoading />
      ) : (
        <ProfileForm defaultValues={profile?.data} onSubmit={handleUpdateProfile} />
      )}
      {!isLoading && (
        <div className="grid md:grid-cols-2 md:gap-24 gap-4 mt-7 lg:w-4/5 w-full">
          <Button form="profile" loading={isUpdating} fullWidth type="submit">
            {t("save")}
          </Button>
          <Button
            onClick={() => setIsPasswordModalOpen(true)}
            color="black"
            fullWidth
            type="button"
          >
            {t("change.password")}
          </Button>
        </div>
      )}
      <Modal withCloseButton isOpen={isPasswordModalOpen} onClose={handleClosePasswordModal}>
        <PasswordForm onSuccess={handleClosePasswordModal} />
      </Modal>
    </div>
  );
};

export default Profile;
