import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { setRequestLocale } from "next-intl/server";

import { COTA, type DocName } from "@/components/cota/copy";
import { CotaPage } from "@/components/cota/cota-page";
import { pageMetadata } from "@/utils/metadata";

import { BrandFonts } from "../../../brand-fonts";

type Params = { params: Promise<{ locale: string; doc?: string[] }> };

const PATHS = { home: "", privacy: "/privacy", terms: "/terms" } as const;

export const dynamicParams = false;

export const generateStaticParams = () =>
  Object.keys(COTA).flatMap((locale) => [
    { locale, doc: [] },
    { locale, doc: ["privacy"] },
    { locale, doc: ["terms"] },
  ]);

const read = async (
  params: Params["params"],
): Promise<{ locale: keyof typeof COTA; doc: DocName }> => {
  const { locale, doc = [] } = await params;
  const name = doc[0] ?? "home";
  if (name !== "home" && name !== "privacy" && name !== "terms") notFound();
  return { locale: locale === "pt-BR" ? "pt-BR" : "en-US", doc: name };
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, doc } = await read(params);
  const { title, intro } = COTA[locale].docs[doc];
  return {
    ...(await pageMetadata({
      locale,
      path: `/cota${PATHS[doc]}`,
      title: doc === "home" ? title : `COTA · ${title}`,
      description: intro,
    })),
    robots: { index: false, follow: false },
  };
}

const Page = async ({ params }: Params) => {
  const { locale, doc } = await read(params);
  setRequestLocale(locale);
  return (
    <>
      <BrandFonts />
      <CotaPage locale={locale} doc={doc} />
    </>
  );
};

export default Page;
