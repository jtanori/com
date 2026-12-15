import { getCategoryPromotions } from "./category-promotions";
import { shoppingInfo } from "./shopping-info";
import { cookies, headers } from "next/headers";
import { ThemeProvider } from "@/themes/theme-provider";
import { activateThemePacks, getDeploymentTheme } from "@/themes/activate";
import { resolveThemeSettings, THEME_COOKIE_NAMES } from "@/lib/theme-cookie";
import { StoreSlot } from "@/themes/slot-registry";
import { getLegalBundle, getLegalIdentity } from "@/config/legal";
import { brandConfig } from "@/config/brand";
import { navigationConfig } from "@/config/navigation";
import type { NavbarSlotProps, FooterSlotProps } from "@/themes/slot-contracts";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { CartProvider } from "@/providers/cart-provider";
import { cartService } from "@/modules/cart/service";
import { toCartResponse } from "@/modules/api/projections";
import type { CartResponseSnapshot } from "@/modules/cart/types";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { CookieConsentProvider } from "@/providers/cookie-consent-provider";
import { Header } from "@/components/layout/header";
import { OfflineNotice } from "@/components/layout/offline-notice";
import { Footer } from "@/components/layout/footer";
import { PromoBar } from "@/components/layout/promo-bar";
import { StatutoryIdentity } from "@/components/compliance/statutory-identity";
import { resolveLegalIdentity, statutoryIdentityState } from "@/modules/compliance/identity";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { CookiePreferencesModal } from "@/components/consent/preferences-modal";
import { getCurrentUser } from "@/modules/auth/service";
import { createLogger } from "@/infrastructure/logging/logger";
import {
  configuredShippingPolicy,
  getStoreCurrencyProfile,
} from "@/modules/store-currency/service";
import {
  StoreCurrencySchema,
  type ShippingPolicy,
  type StoreCurrency,
} from "@/modules/store-currency/types";

const logger = createLogger("theme");

export const metadata: Metadata = {
  title: "Commerce Starter",
  description: "Production-ready modular e-commerce starter",
};

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
}

export default async function RootLayout({ children, params }: RootLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  activateThemePacks();
  const deploymentTheme = getDeploymentTheme();
  const cookieStore = await cookies();
  const themeSettings = resolveThemeSettings(
    {
      theme: cookieStore.get(THEME_COOKIE_NAMES.theme)?.value,
      mode: cookieStore.get(THEME_COOKIE_NAMES.mode)?.value,
      density: cookieStore.get(THEME_COOKIE_NAMES.density)?.value,
    },
    deploymentTheme.preset.id,
    { locked: deploymentTheme.locked },
  );
  const invalidThemeSettings = Object.entries(themeSettings.invalid)
    .filter(([, invalid]) => invalid)
    .map(([setting]) => setting);
  if (invalidThemeSettings.length > 0) {
    logger.warn("Invalid theme cookie/config value; using safe defaults", {
      settings: invalidThemeSettings,
    });
  }

  const messages = await getMessages();

  // The status page must render while the database does not (ISS-164). Every
  // read below goes to the database, and with the pool unable to acquire a
  // connection each one waits out the 10s `connect_timeout` in turn — measured
  // as 10.2s for `/en/status` with the database frozen, which is exactly the
  // moment the page exists for. The middleware marks this one route so the
  // layout can skip them and fall back to safe defaults.
  //
  // The cost is a signed-out header on `/status`. That is the right trade: the
  // header is cosmetic, the page is not. See ADR-043.
  const statusRoute = (await headers()).get("x-status-route") === "1";

  let user: Awaited<ReturnType<typeof getCurrentUser>> = null;
  let storeCurrency: StoreCurrency | null = null;
  let shippingPolicy: ShippingPolicy | null = null;
  let footerCategories: NonNullable<FooterSlotProps["categories"]> = [];
  let footerProvider: FooterSlotProps["checkoutProvider"] = null;
  let legalIdentity: ReturnType<typeof resolveLegalIdentity>;
  let statutory: ReturnType<typeof statutoryIdentityState>;
  if (statusRoute) {
    // The same placeholder the layout already renders when the database is
    // unreachable mid-outage (`statutoryIdentityState` marks it unavailable and
    // resolves this identity), so the status page looks like the outage page
    // instead of like a second, different failure.
    legalIdentity = resolveLegalIdentity(null, {}, "live");
    statutory = { visible: true, unavailable: true, identity: legalIdentity };
  } else {
    const [currentUser, identity, legalBundle, currencyProfile, categories] = await Promise.all([
      getCurrentUser(),
      getLegalIdentity(locale),
      getLegalBundle(locale),
      getStoreCurrencyProfile().catch((error: unknown) => {
        logger.warn("Store currency profile unavailable; using display-safe defaults", {
          error: error instanceof Error ? error.message : String(error),
        });
        return null;
      }),
      getCategoryPromotions(locale),
    ]);
    user = currentUser;
    legalIdentity = identity;
    statutory = statutoryIdentityState(legalBundle);
    const parsedCurrency = StoreCurrencySchema.safeParse(currencyProfile?.currency);
    if (parsedCurrency.success) {
      storeCurrency = parsedCurrency.data;
      shippingPolicy = configuredShippingPolicy(currencyProfile, parsedCurrency.data);
    }
    footerCategories = categories;
    footerProvider = shoppingInfo(
      legalBundle,
      shippingPolicy ? storeCurrency : null,
    ).checkoutProvider;
  }
  let initialCart: CartResponseSnapshot | null = null;
  let initialCartErrorCode: string | null = null;
  const initialCartLoaded = !statusRoute;
  if (!statusRoute) {
    const guestSessionId = cookieStore.get("commerce_guest_session")?.value;
    if (guestSessionId) {
      try {
        const cartId = await cartService.getOrCreateGuestCart(guestSessionId);
        const cart = await cartService.getCart(cartId);
        initialCart = cart ? toCartResponse(cart) : null;
      } catch (error) {
        initialCartErrorCode = error instanceof DomainError ? error.code : "cart_sync_failed";
        logger.warn(
          "Cart snapshot unavailable; client will keep checkout blocked until reconciliation",
          {
            code: initialCartErrorCode,
          },
        );
      }
    }
  }

  const tLegal = await getTranslations({ locale, namespace: "Legal" });

  const HeaderFallback = (_props: NavbarSlotProps) => <Header user={user} />;
  const FooterFallback = (props: FooterSlotProps) => (
    <Footer
      legalIdentity={legalIdentity}
      categories={props.categories}
      checkoutProvider={props.checkoutProvider}
    />
  );

  return (
    <html
      lang={locale}
      data-theme={themeSettings.themeId}
      data-mode={themeSettings.mode}
      data-density={themeSettings.density}
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col bg-surface-page text-fg-default font-sans">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            defaultThemeId={themeSettings.themeId}
            themeLocked={deploymentTheme.locked}
            defaultMode={themeSettings.mode}
            defaultDensity={themeSettings.density}
          >
            <CookieConsentProvider>
              <CartProvider
                storeCurrency={storeCurrency}
                shippingPolicy={shippingPolicy}
                initialCart={initialCart}
                initialCartErrorCode={initialCartErrorCode}
                initialCartLoaded={initialCartLoaded}
                enabled={!statusRoute}
              >
                <StoreSlot
                  name="PromoBar"
                  fallback={PromoBar}
                  slotProps={{ currency: storeCurrency, shippingPolicy }}
                />
                <StoreSlot
                  name="Header"
                  fallback={HeaderFallback}
                  slotProps={{
                    brandName: brandConfig.name,
                    cartCount: 0,
                    currentLocale: locale,
                  }}
                />
                {/* Connection state is a shell concern: it must appear on every
                    route, and no route should have to remember it (state 5). */}
                <OfflineNotice />
                <main className="flex-1">{children}</main>
                <StoreSlot
                  name="Footer"
                  fallback={FooterFallback}
                  slotProps={{
                    brandName: brandConfig.name,
                    currentYear: new Date().getFullYear(),
                    policyLinks: navigationConfig.footerLegalLinks,
                    legalIdentity,
                    categories: footerCategories,
                    checkoutProvider: footerProvider,
                  }}
                />
                {statutory.visible && (
                  <StatutoryIdentity
                    identity={statutory.unavailable ? statutory.identity : legalIdentity}
                    label={
                      statutory.unavailable
                        ? tLegal("identityUnavailableTitle")
                        : tLegal("statutoryIdentity")
                    }
                    pending={tLegal("identityPending")}
                    unavailableNotice={
                      statutory.unavailable ? tLegal("identityUnavailable") : undefined
                    }
                  />
                )}
                <StoreSlot name="CartDrawer" fallback={CartDrawer} slotProps={{}} />
                <CookieBanner />
                <CookiePreferencesModal />
              </CartProvider>
            </CookieConsentProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
