"use client";

import { Input } from "@/components/input";
import Link from "next/link";
import { Button } from "@/components/button";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { SignUpViews } from "@/components/auth/types";
import { ConfirmationResult } from "@firebase/auth";
import { error } from "@/components/alert";
import { authService } from "@/services/auth";
import { InputTypeChanger } from "@/app/(auth)/input-type-changer";
import { PhoneInput } from "@/components/phone-input";
import useAddressStore from "@/global-store/address";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { setCookie } from "cookies-next";
import { useRouter } from "next/navigation";

interface SignUpFormProps {
  onChangeView: (view: SignUpViews) => void;
  onSuccess: (data: { credential: string; callback?: ConfirmationResult }) => void;
}

const SignUpForm = ({ onSuccess: _onSuccess }: SignUpFormProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const country = useAddressStore((state) => state.country);
  const [currentType, setCurrentType] = useState<"email" | "phone">("email");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const schema = yup.object({
    email: currentType === "email" ? yup.string().email().required() : yup.string().optional(),
    phone: currentType === "phone" ? yup.string().required(t("required")) : yup.string().optional(),
    password: yup.string().required(),
    agreed: yup.boolean().required(),
  });
  type FormData = yup.InferType<typeof schema>;

  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    setValue,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (values: FormData) => {
    setIsSubmitting(true);
    try {
      const body: any = { password: values.password };
      if (currentType === "email") body.email = values.email;
      else body.phone = values.phone;
      const { data } = await authService.login(body);
      if (data?.access_token) {
        setCookie("token", data.access_token, { maxAge: 60 * 60 * 24 * 30 });
        router.push("/");
        router.refresh();
      }
    } catch (e: any) {
      error(e?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <h1 className="font-semibold text-[30px] mb-2 text-start">{t("sign.in")}</h1>
      <GoogleSignInButton />
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-xs text-text-muted">or</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>
      <InputTypeChanger value={currentType} onChange={setCurrentType} />
      {currentType === "email" ? (
        <Input
          fullWidth
          label="Email"
          {...register("email")}
          error={errors.email?.message}
          placeholder="you@example.com"
        />
      ) : (
        <PhoneInput
          value={watch("phone")}
          error={errors.phone?.message}
          country={country?.code || process.env.NEXT_PUBLIC_DEFAULT_COUNTRY_CODE}
          onChange={(value) => setValue("phone", value)}
        />
      )}
      <Input
        fullWidth
        type="password"
        label="Password"
        {...register("password")}
        error={errors.password?.message}
        placeholder="Enter your password"
      />
      <label className="flex items-start gap-2 text-xs text-text-muted">
        <input type="checkbox" {...register("agreed")} className="mt-0.5" />
        <span>
          {t("agree.terms")}{" "}
          <Link className="underline text-primary" href="/terms">
            {t("terms")}
          </Link>{" "}
          {t("and")}{" "}
          <Link className="underline text-primary" href="/privacy">
            {t("privacy.policy")}
          </Link>
          .
        </span>
      </label>
      <Button type="submit" loading={isSubmitting} fullWidth size="small" color="black">
        {t("sign.in")}
      </Button>
    </form>
  );
};

export default SignUpForm;
