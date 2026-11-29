"use client";

import Link from "next/link";
import { Translate } from "@/components/translate";
import { Button } from "@/components/button";

export const CTASection = () => (
  <section className="px-4 py-16 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-tr from-primary via-primary/50 to-transparent -z-10" />
    <div className="relative max-w-md mx-auto text-center">
      <h2 className="display-sm font-bold text-white mb-4">
        <Translate value="ready.to.book" />
      </h2>
      <p className="text-text-muted mb-8 text-white/90">
        <Translate value="download.app.or.book.online" />
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
        <Link href="/search" className="flex-1 sm:w-auto">
          <Button size="large" fullWidth className="py-4 text-base">
            <Translate value="search.providers" />
          </Button>
        </Link>
        <Link href="/for-business" className="flex-1 sm:w-auto">
          <Button
            size="large"
            fullWidth
            color="whiteOutlined"
            className="py-4 text-base border-2 border-white text-white"
          >
            <Translate value="become.provider" />
          </Button>
        </Link>
      </div>
    </div>
  </section>
);
