INSTALLATION

1. Installer le package :
   npm install @supabase/ssr

2. Copier les fichiers dans les mêmes emplacements du projet.

3. Ajouter dans .env.local :
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx

   ou conserver l'ancienne clé :
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

   ADMIN_EMAIL=ton-vrai-email@example.com

4. Dans Supabase :
   Authentication > Users > Add user
   Créer l'utilisateur avec exactement la même adresse que ADMIN_EMAIL.
   Cocher la confirmation automatique de l'e-mail si l'option est proposée.

5. Protéger chaque page admin serveur :
   import { requireAdmin } from "@/lib/auth/require-admin";

   Puis, au début de la fonction de page :
   await requireAdmin();

   À ajouter dans :
   app/admin/page.tsx
   app/admin/reservations/page.tsx
   app/admin/disponibilites/page.tsx

6. Protéger également la route PATCH :
   Dans app/api/admin/bookings/[id]/route.ts,
   importer requireAdmin puis appeler await requireAdmin()
   au début de PATCH.

7. Pour afficher le compte dans app/admin/layout.tsx :
   import AdminAccount from "./AdminAccount";

   Puis placer :
   <AdminAccount />

   dans l'en-tête.

8. Redémarrer :
   rm -rf .next
   npm run dev

9. Ouvrir :
   http://localhost:3000/admin/login
