"use server";

import { randomUUID } from "crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

const LOOKBOOK_BUCKET = "lookbook";

function getExtension(file: File) {
  const extension =
    file.name.split(".").pop()?.toLowerCase();

  if (
    extension === "jpg" ||
    extension === "jpeg" ||
    extension === "png" ||
    extension === "webp"
  ) {
    return extension;
  }

  return null;
}

function isAllowedImage(file: File) {
  return [
    "image/jpeg",
    "image/png",
    "image/webp",
  ].includes(file.type);
}

export async function createLookbookImage(
  formData: FormData,
) {
  await requireAdmin();

  const file = formData.get("image");

  const title =
    String(formData.get("title") ?? "").trim();

  const altText =
    String(formData.get("altText") ?? "").trim() ||
    "Coiffure réalisée par JKM Neema";

  const objectPosition =
    String(
      formData.get("objectPosition") ??
        "object-center",
    ).trim() || "object-center";

  if (!(file instanceof File) || file.size === 0) {
    redirect(
      "/admin/lookbook?error=missing-image",
    );
  }

  if (!isAllowedImage(file)) {
    redirect(
      "/admin/lookbook?error=invalid-image",
    );
  }

  if (file.size > 8 * 1024 * 1024) {
    redirect(
      "/admin/lookbook?error=image-too-large",
    );
  }

  const extension = getExtension(file);

  if (!extension) {
    redirect(
      "/admin/lookbook?error=invalid-image",
    );
  }

  const {
    data: lastImage,
  } = await supabaseAdmin
    .from("lookbook_images")
    .select("position")
    .order("position", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  const nextPosition =
    Number(lastImage?.position ?? -1) + 1;

  const imagePath = `${randomUUID()}.${extension}`;

  const buffer = Buffer.from(
    await file.arrayBuffer(),
  );

  const {
    error: uploadError,
  } = await supabaseAdmin.storage
    .from(LOOKBOOK_BUCKET)
    .upload(imagePath, buffer, {
      contentType: file.type,
      upsert: false,
      cacheControl: "3600",
    });

  if (uploadError) {
    console.error(
      "Erreur upload Lookbook :",
      uploadError,
    );

    redirect(
      "/admin/lookbook?error=upload-failed",
    );
  }

  const {
    data: publicUrlData,
  } = supabaseAdmin.storage
    .from(LOOKBOOK_BUCKET)
    .getPublicUrl(imagePath);

  const {
    error: insertError,
  } = await supabaseAdmin
    .from("lookbook_images")
    .insert({
      title: title || null,
      alt_text: altText,
      image_url:
        publicUrlData.publicUrl,
      image_path: imagePath,
      object_position: objectPosition,
      position: nextPosition,
      is_active: true,
    });

  if (insertError) {
    console.error(
      "Erreur création Lookbook :",
      insertError,
    );

    await supabaseAdmin.storage
      .from(LOOKBOOK_BUCKET)
      .remove([imagePath]);

    redirect(
      "/admin/lookbook?error=create-failed",
    );
  }

  revalidatePath("/admin/lookbook");
  revalidatePath("/");

  redirect(
    "/admin/lookbook?success=created",
  );
}

export async function toggleLookbookImage(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    String(formData.get("id") ?? "").trim();

  const currentValue =
    String(
      formData.get("isActive") ?? "",
    ) === "true";

  if (!id) {
    redirect(
      "/admin/lookbook?error=missing-id",
    );
  }

  const {
    error,
  } = await supabaseAdmin
    .from("lookbook_images")
    .update({
      is_active: !currentValue,
      updated_at:
        new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error(
      "Erreur visibilité Lookbook :",
      error,
    );

    redirect(
      "/admin/lookbook?error=update-failed",
    );
  }

  revalidatePath("/admin/lookbook");
  revalidatePath("/");

  redirect(
    "/admin/lookbook?success=updated",
  );
}

export async function deleteLookbookImage(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect(
      "/admin/lookbook?error=missing-id",
    );
  }

  const {
    data: image,
    error: imageError,
  } = await supabaseAdmin
    .from("lookbook_images")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();

  if (imageError) {
    console.error(
      "Erreur récupération image :",
      imageError,
    );

    redirect(
      "/admin/lookbook?error=delete-failed",
    );
  }

  const {
    error: deleteError,
  } = await supabaseAdmin
    .from("lookbook_images")
    .delete()
    .eq("id", id);

  if (deleteError) {
    console.error(
      "Erreur suppression Lookbook :",
      deleteError,
    );

    redirect(
      "/admin/lookbook?error=delete-failed",
    );
  }

  if (image?.image_path) {
    const {
      error: storageError,
    } = await supabaseAdmin.storage
      .from(LOOKBOOK_BUCKET)
      .remove([image.image_path]);

    if (storageError) {
      console.error(
        "Erreur suppression Storage :",
        storageError,
      );
    }
  }

  revalidatePath("/admin/lookbook");
  revalidatePath("/");

  redirect(
    "/admin/lookbook?success=deleted",
  );
}

export async function moveLookbookImage(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    String(formData.get("id") ?? "").trim();

  const direction =
    String(
      formData.get("direction") ?? "",
    ).trim();

  if (
    !id ||
    !["up", "down"].includes(direction)
  ) {
    redirect(
      "/admin/lookbook?error=update-failed",
    );
  }

  const {
    data: images,
    error,
  } = await supabaseAdmin
    .from("lookbook_images")
    .select("id, position")
    .order("position", {
      ascending: true,
    })
    .order("created_at", {
      ascending: true,
    });

  if (error || !images) {
    console.error(
      "Erreur ordre Lookbook :",
      error,
    );

    redirect(
      "/admin/lookbook?error=update-failed",
    );
  }

  const currentIndex =
    images.findIndex(
      (image) => image.id === id,
    );

  if (currentIndex < 0) {
    redirect(
      "/admin/lookbook?error=update-failed",
    );
  }

  const targetIndex =
    direction === "up"
      ? currentIndex - 1
      : currentIndex + 1;

  if (
    targetIndex < 0 ||
    targetIndex >= images.length
  ) {
    redirect("/admin/lookbook");
  }

  const currentImage =
    images[currentIndex];

  const targetImage =
    images[targetIndex];

  const currentPosition =
    currentImage.position;

  const targetPosition =
    targetImage.position;

  const [
    currentUpdate,
    targetUpdate,
  ] = await Promise.all([
    supabaseAdmin
      .from("lookbook_images")
      .update({
        position: targetPosition,
        updated_at:
          new Date().toISOString(),
      })
      .eq(
        "id",
        currentImage.id,
      ),

    supabaseAdmin
      .from("lookbook_images")
      .update({
        position: currentPosition,
        updated_at:
          new Date().toISOString(),
      })
      .eq(
        "id",
        targetImage.id,
      ),
  ]);

  if (
    currentUpdate.error ||
    targetUpdate.error
  ) {
    console.error(
      "Erreur déplacement Lookbook :",
      {
        current:
          currentUpdate.error,
        target:
          targetUpdate.error,
      },
    );

    redirect(
      "/admin/lookbook?error=update-failed",
    );
  }

  revalidatePath("/admin/lookbook");
  revalidatePath("/");

  redirect(
    "/admin/lookbook?success=updated",
  );
}