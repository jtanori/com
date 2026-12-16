import { getRequestConfig } from "next-intl/server";
import { storefrontLocale } from "./paths";

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = storefrontLocale(await requestLocale);

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
