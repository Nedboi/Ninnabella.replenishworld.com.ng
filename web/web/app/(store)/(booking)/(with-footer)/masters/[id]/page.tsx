import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { masterService } from "@/services/master";
import { resolveImageUrl } from "@/app/(store)/(booking)/(with-footer)/(home)/components/mobile-discovery-carousel/image-resolver";
import { cookies } from "next/headers";

interface MasterProfilePageProps {
  params: { id: string };
}

const GoldStar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#FFA500" aria-hidden="true">
    <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.416 3.967 1.48-8.279-6.064-5.828 8.332-1.151z" />
  </svg>
);

const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

/** Format a raw amount as Nigerian Naira, e.g. 15000 → "₦15,000" */
const naira = (value: unknown): string => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
};

const MasterProfilePage = async ({ params }: MasterProfilePageProps) => {
  const lang = cookies().get("lang")?.value || "en";

  const res = await masterService.getById(params.id, { lang });
  const master: any = res?.data;

  if (!master) {
    notFound();
  }

  const serviceMasters: any[] = Array.isArray(master.service_masters)
    ? master.service_masters.filter((sm: any) => sm?.active !== false)
    : [];

  const firstBookable = serviceMasters.find((sm: any) => sm?.service_id);
  const bookHref = firstBookable
    ? `/massage/book/${firstBookable.service_id}`
    : "/massage/services";

  const fallbackImg = "/img/services/massage.jpg";

  return (
    <div className="min-h-[100svh] bg-white">
      {/* Cover */}
      <div className="relative h-44 w-full overflow-hidden bg-purple-50">
        <Image
          src={resolveImageUrl(master.img, fallbackImg)}
          alt={master.full_name || "Masseuse"}
          fill
          className="object-cover object-top"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
        <Link
          href="/"
          aria-label="Back"
          className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-brand-ink shadow-sm"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 pb-8">
        {/* Identity card */}
        <div className="relative -mt-10 rounded-3xl border border-gray-100 bg-white p-4 shadow-[0_4px_18px_rgba(21,19,46,0.08)]">
          <div className="flex items-end gap-3">
            <div className="h-20 w-20 overflow-hidden rounded-2xl ring-4 ring-white">
              <Image
                src={resolveImageUrl(master.img, fallbackImg)}
                alt={master.full_name || "Masseuse"}
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 pb-1">
              <h1 className="text-xl font-extrabold text-brand-ink">
                {master.full_name || [master.firstname, master.lastname].filter(Boolean).join(" ")}
              </h1>
              <p className="text-[13px] text-brand-muted">Independent massage therapist</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 border-t border-gray-100 pt-3">
            {Number(master.r_avg) > 0 && (
              <p className="flex items-center gap-1 text-sm">
                <GoldStar />
                <span className="font-bold text-brand-ink">{master.r_avg}</span>
                {!!master.r_count && <span className="text-brand-muted">({master.r_count} reviews)</span>}
              </p>
            )}
            {naira(master.service_min_price) && (
              <p className="text-sm font-extrabold text-brand-ink">
                {naira(master.service_min_price)}
                <span className="text-xs font-semibold text-brand-muted"> starting</span>
              </p>
            )}
          </div>
        </div>

        {/* Services offered */}
        {serviceMasters.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-3 text-lg font-bold text-brand-ink">Services offered</h2>
            <div className="flex flex-col gap-3">
              {serviceMasters.map((sm: any) => {
                const title =
                  sm?.service?.translation?.title ||
                  sm?.translation?.title ||
                  "Massage session";
                const price = naira(sm?.total_price ?? sm?.price);
                return (
                  <Link
                    key={sm?.id ?? sm?.service_id}
                    href={`/massage/book/${sm?.service_id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(21,19,46,0.05)] transition-colors hover:border-primary/30"
                  >
                    <div>
                      <p className="text-[15px] font-bold text-brand-ink">{title}</p>
                      {price && <p className="text-[13px] font-semibold text-primary">{price}</p>}
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-50 text-primary">
                      <ArrowRight />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Book CTA */}
        <div className="mt-6">
          <Link
            href={bookHref}
            className="block w-full rounded-2xl bg-primary py-4 text-center text-base font-semibold text-white transition-colors hover:bg-purple-800"
          >
            Book a session
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MasterProfilePage;
