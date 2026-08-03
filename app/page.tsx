import HomePageClient from "@/components/HomePageClient";

import {
  getPublicServices,
} from "@/lib/services/get-public-services";

import {
  getPublicSalonSettings,
} from "@/lib/salon/get-public-salon-settings";

import {
  getPublicReviews,
} from "@/lib/reviews/get-public-reviews";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [
  serviceCategories,
  salonSettings,
  reviews,
] = await Promise.all([
  getPublicServices(),
  getPublicSalonSettings(),
  getPublicReviews(),
]);

  return (
  <HomePageClient
    serviceCategories={
      serviceCategories
    }
    salonSettings={
      salonSettings
    }
    reviews={reviews}
  />
);
}