"use client";

import { useState } from "react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";

import Pricing, {
  type BookingSelection,
} from "@/components/sections/Pricing";

import Lookbook from "@/components/sections/Lookbook";
import ShareResults from "@/components/sections/ShareResults";
import Testimonials from "@/components/sections/Testimonials";
import FAQ from "@/components/sections/FAQ";

import BookingModal from "@/components/modals/BookingModal";
import ContactModal from "@/components/modals/ContactModal";

import type {
  ServiceCategory,
} from "@/data/services";

import type {
  PublicSalonSettings,
} from "@/lib/salon/get-public-salon-settings";

interface HomePageClientProps {
  serviceCategories: ServiceCategory[];
  salonSettings: PublicSalonSettings;
}

export default function HomePageClient({
  serviceCategories,
  salonSettings,
}: HomePageClientProps) {
  const [
    bookingOpen,
    setBookingOpen,
  ] = useState(false);

  const [
    contactOpen,
    setContactOpen,
  ] = useState(false);

  const [
    selection,
    setSelection,
  ] =
    useState<BookingSelection | null>(
      null,
    );

  function openBooking(
    bookingSelection?: BookingSelection,
  ) {
    if (bookingSelection) {
      setSelection(
        bookingSelection,
      );
    } else {
      setSelection(null);
    }

    setBookingOpen(true);
  }

  return (
    <>
      <Header
        onBookingOpen={() =>
          openBooking()
        }
        onContactOpen={() =>
          setContactOpen(true)
        }
      />

      <main>
        <Hero
          onBookingOpen={() =>
            openBooking()
          }
        />

        <About />

        <Pricing
          categories={
            serviceCategories
          }
          onBookingOpen={
            openBooking
          }
        />

        <Lookbook />

        <ShareResults
          instagram={
            salonSettings.instagram
          }
          tiktok={
            salonSettings.tiktok
          }
          whatsapp={
            salonSettings.whatsapp
          }
        />

        <Testimonials />

        <FAQ
          onContactOpen={() =>
            setContactOpen(true)
          }
        />
      </main>

      <Footer
        onContactOpen={() =>
          setContactOpen(true)
        }
        salonSettings={
          salonSettings
        }
      />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() =>
          setBookingOpen(false)
        }
        initialSelection={
          selection
        }
      />

      <ContactModal
        isOpen={contactOpen}
        onClose={() =>
          setContactOpen(false)
        }
      />
    </>
  );
}