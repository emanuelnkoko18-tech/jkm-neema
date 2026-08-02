import HomePageClient from "@/components/HomePageClient";

import {
  getPublicServices,
} from "@/lib/services/get-public-services";

import {
  getPublicSalonSettings,
} from "@/lib/salon/get-public-salon-settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [
    serviceCategories,
    salonSettings,
  ] = await Promise.all([
    getPublicServices(),
    getPublicSalonSettings(),
  ]);

  return (
    <HomePageClient
      serviceCategories={
        serviceCategories
      }
      salonSettings={
        salonSettings
      }
    />
  );
}