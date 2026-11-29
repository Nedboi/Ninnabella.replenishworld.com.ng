"use client";

import React from "react";
import i18n from "@/lib/i18n";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import SettingsProvider from "@/context/settings/settings";
import { Country, Currency, Language } from "@/types/global";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { getCookie, hasCookie } from "cookies-next";

interface ProviderProps extends React.PropsWithChildren {
  defaultCurrency?: Currency;
  defaultLanguage?: Language;
  settings?: Record<string, string>;
  languages?: Language[];
  currencies?: Currency[];
  defaultCountry?: Country;
}

const Providers = ({
  children,
  defaultCurrency,
  defaultLanguage,
  settings,
  languages,
  currencies,
  defaultCountry,
}: ProviderProps) => {
  const [client] = React.useState(() => queryClient);
  const selectedLang = defaultLanguage?.locale || (getCookie("lang") as string) || "en";

  if (!hasCookie("lang")) {
    i18n.changeLanguage(selectedLang);
  }

  return (
    <QueryClientProvider client={client}>
      <SettingsProvider
        languages={languages}
        currencies={currencies}
        defaultLanguage={defaultLanguage}
        defaultCurrency={defaultCurrency}
        settings={settings}
        defaultCountry={defaultCountry}
      >
        {children}
      </SettingsProvider>
      <ReactQueryDevtools />
    </QueryClientProvider>
  );
};

export default Providers;
