import type { Metadata } from "next";

import { getTranslations, setRequestLocale } from "next-intl/server";

import { Portfolio } from "@/components/portfolio";
import { yearsInIndustry } from "@/components/portfolio/lifeline";
import { JsonLd } from "@/components/portfolio/structured-data";
import { pageMetadata } from "@/utils/metadata";

import { BrandFonts } from "../brand-fonts";

/** Static, rebuilt daily so the month in the letterhead and Now stays current. */
export const revalidate = 86400;

/** Only the two locales exist: `/anything.png` is a plain 404, not a locale. */
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const home = await pageMetadata({
    locale,
    title: t("title"),
    /** Kept under 160 characters, where results cut it. */
    description: t("description", { years: yearsInIndustry() }),
  });

  return {
    ...home,
    alternates: {
      ...home.alternates,
      types: {
        "application/pdf": [{ url: "/curriculum.pdf", title: "Resume PDF" }],
      },
    },
  };
}

const Page = async ({ params }: Props) => {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("meta");
  return (
    <>
      <BrandFonts />
      <JsonLd locale={locale} type="ProfilePage" name={t("title")} />
      <Portfolio />
    </>
  );
};

export default Page;
