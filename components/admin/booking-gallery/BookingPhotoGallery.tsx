import { Camera } from "lucide-react";
import { getBookingPhotos } from "@/lib/booking-photos/get-booking-photos";

interface Props {
  bookingId: string;
  customerId: string;
}

export default async function BookingPhotoGallery({
  bookingId,
}: Props) {
  const photos = await getBookingPhotos(bookingId);

  return (
    <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-7">

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-2xl bg-[#c8a97e]/10 p-3 text-[#c8a97e]">
            <Camera size={20} />
          </div>

          <div>
            <p className="text-sm text-white/40">
              Galerie
            </p>

            <h2 className="text-lg font-semibold text-white">
              Photos avant / après
            </h2>
          </div>

        </div>

        <button
          className="rounded-xl bg-[#c8a97e] px-4 py-2 text-sm font-semibold text-black hover:opacity-90"
        >
          Ajouter une photo
        </button>

      </div>

      {photos.length === 0 ? (

        <div className="mt-8 rounded-2xl border border-dashed border-white/15 p-12 text-center">

          <Camera
            size={42}
            className="mx-auto text-white/20"
          />

          <h3 className="mt-5 text-lg font-semibold text-white">
            Aucune photo
          </h3>

          <p className="mt-2 text-sm text-white/45">
            Ajoutez les photos avant et après la prestation.
          </p>

        </div>

      ) : (

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          {photos.map((photo) => (

            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#101010]"
            >

              <img
                src={photo.image_url ?? ""}
                alt={photo.title ?? ""}
                className="aspect-square w-full object-cover"
              />

              <div className="p-3">

                <span className="rounded-full bg-[#c8a97e]/10 px-3 py-1 text-xs text-[#dec29c]">
                  {photo.type}
                </span>

              </div>

            </div>

          ))}

        </div>

      )}

    </section>
  );
}