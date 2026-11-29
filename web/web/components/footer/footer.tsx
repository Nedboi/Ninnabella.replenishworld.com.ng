"use client";

import { Translate } from "@/components/translate";
import Link from "next/link";
import Image from "next/image";
import { Disclosure } from "@headlessui/react";
import AnchorDownIcon from "@/assets/icons/anchor-down";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { useMediaQuery } from "@/hook/use-media-query";

interface FooterProps {
  settings?: Record<string, string>;
  className?: string;
}

interface FooterSectionProps {
  title: React.ReactNode;
  children: React.ReactNode;
  isMobile: boolean;
}

const FooterSection = ({ title, children, isMobile }: FooterSectionProps) => {
  return (
    <Disclosure as="div" defaultOpen={!isMobile} suppressHydrationWarning>
      {({ open }) => (
        <>
          <Disclosure.Button
            as={isMobile ? "button" : "div"}
            className={clsx(
              "flex items-center justify-between w-full",
              isMobile
                ? "text-left py-4 text-base font-semibold border-b border-white border-opacity-20 hover:bg-white/5 transition-colors"
                : "text-sm font-medium mb-2.5 py-3 sm:py-0 sm:border-none border-white border-opacity-20",
              !isMobile && !open && "border-b"
            )}
            suppressHydrationWarning
          >
            <span>{title}</span>
            <AnchorDownIcon
              className={clsx(
                open && "rotate-180 transform",
                isMobile ? "h-6 w-6" : "h-5 w-5 sm:hidden"
              )}
            />
          </Disclosure.Button>
          {(isMobile ? open : true) && (
            <Disclosure.Panel static>
              <div className="flex flex-col gap-3 md:gap-6">{children}</div>
            </Disclosure.Panel>
          )}
        </>
      )}
    </Disclosure>
  );
};

const FooterLink = ({
  children,
  href,
  isMobile,
}: {
  children: React.ReactNode;
  href: string;
  isMobile: boolean;
}) => (
  <Link
    href={href}
    className={clsx(
      "transition-colors hover:underline",
      isMobile ? "text-base py-2 block" : "text-lg font-medium"
    )}
  >
    {children}
  </Link>
);

export const Footer = ({ settings, className }: FooterProps) => {
  const [isMobile, setIsMobile] = useState(false);
  const mediaQuery = useMediaQuery("(max-width:640px)");

  useEffect(() => {
    setIsMobile(mediaQuery);
  }, [mediaQuery]);

  return (
    <footer className={clsx("bg-footerBg pt-12 pb-5", className)}>
      <div className="xl:container px-4 text-white flex justify-between flex-wrap xl:flex-nowrap">
        <div className="flex md:flex-col md:justify-between md:w-auto w-full justify-center mb-10 md:mb-0 gap-8">
          <div>
            <div className="relative h-[45px] max-w-[420px]">
              <Link href="/" className="mb-3 max-w-max">
                <Image
                  src={settings?.logo || "/img/image-load-failed.png"}
                  alt={settings?.title || "logo"}
                  className="object-contain max-h-11 h-full !w-auto"
                  quality={100}
                  sizes="45px"
                  fill
                />
              </Link>
            </div>
            <p className={clsx("text-base font-medium", isMobile ? "text-center" : "")}>
              {settings?.description}
            </p>
          </div>
          <div
            className={clsx(
              "md:flex items-center gap-2.5 hidden mb-8 md:mb-0",
              isMobile && "justify-center gap-4 mt-4"
            )}
          >
            {settings?.customer_app_ios && (
              <Link href={settings.customer_app_ios} target="_blank">
                <Image src="/img/apple_store.png" alt="applestore" width={147} height={55} />
              </Link>
            )}
            {settings?.customer_app_android && (
              <Link href={settings.customer_app_android} target="_blank">
                <Image src="/img/play_market.png" alt="playmarket" width={147} height={55} />
              </Link>
            )}
          </div>
        </div>

        <div className="md:gap-28 gap-4 justify-between lg:justify-start w-full lg:max-w-max lg:flex grid sm:grid-cols-2 grid-cols-1 flex-wrap xl:flex-nowrap">
          <FooterSection title={<Translate value="information" />} isMobile={isMobile}>
            <FooterLink href="/about" isMobile={isMobile}>
              <Translate value="about.company" />
            </FooterLink>
            <FooterLink href="/careers" isMobile={isMobile}>
              <Translate value="work.for.us" />
            </FooterLink>
            <FooterLink href="/contact" isMobile={isMobile}>
              <Translate value="contact.us" />
            </FooterLink>
          </FooterSection>

          <FooterSection title={<Translate value="help" />} isMobile={isMobile}>
            <FooterLink href="/faq" isMobile={isMobile}>
              <Translate value="faq" />
            </FooterLink>
            <FooterLink href="/terms" isMobile={isMobile}>
              <Translate value="terms" />
            </FooterLink>
            <FooterLink href="/privacy" isMobile={isMobile}>
              <Translate value="privacy.policy" />
            </FooterLink>
          </FooterSection>

          <FooterSection title={<Translate value="socials" />} isMobile={isMobile}>
            {settings?.instagram && (
              <a
                href={`https://${settings.instagram}`}
                className={clsx(
                  "transition-colors hover:underline",
                  isMobile ? "text-base py-2 block" : "text-lg font-medium"
                )}
                target="_blank"
                rel="noreferrer"
              >
                Instagram
              </a>
            )}
            {settings?.facebook && (
              <a
                href={`https://${settings.facebook}`}
                className={clsx(
                  "transition-colors hover:underline",
                  isMobile ? "text-base py-2 block" : "text-lg font-medium"
                )}
                target="_blank"
                rel="noreferrer"
              >
                Facebook
              </a>
            )}
            {settings?.twitter && (
              <a
                href={`https://${settings.twitter}`}
                className={clsx(
                  "transition-colors hover:underline",
                  isMobile ? "text-base py-2 block" : "text-lg font-medium"
                )}
                target="_blank"
                rel="noreferrer"
              >
                Twitter
              </a>
            )}
          </FooterSection>
        </div>

        <div className="grid grid-cols-2 items-center gap-6 mt-10 w-full md:hidden">
          {settings?.customer_app_ios && (
            <div className="relative flex items-start">
              <Link href={settings.customer_app_ios} target="_blank">
                <Image
                  src="/img/apple_store.png"
                  alt="applestore"
                  layout="fill"
                  objectFit="contain"
                  style={{ objectPosition: "left" }}
                />
              </Link>
            </div>
          )}
          {settings?.customer_app_android && (
            <div className="relative">
              <Link href={settings.customer_app_android} target="_blank">
                <Image
                  src="/img/play_market.png"
                  alt="playmarket"
                  layout="fill"
                  objectFit="contain"
                  style={{ objectPosition: "left" }}
                />
              </Link>
            </div>
          )}
        </div>
      </div>
      <div className="xl:container px-4 md:mt-12 mt-6">
        <div className="border-t border-white border-opacity-20 pt-3">
          <p className={clsx("text-white text-sm", isMobile ? "text-center" : "")}>
            {settings?.footer_text}
          </p>
        </div>
      </div>
    </footer>
  );
};
