import { notFound } from "next/navigation";

import { setRequestLocale } from "next-intl/server";

/**
 * Any address under a locale that no other route owns. Without it an unknown
 * path never enters `[locale]`, and Next answers with its own unstyled 404
 * instead of `../not-found.tsx`.
 */
const UnknownPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  setRequestLocale(locale);
  notFound();
};

export default UnknownPage;
