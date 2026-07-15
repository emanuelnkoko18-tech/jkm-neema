import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, service, date } = body;

    const formattedDate = new Date(date).toLocaleString('fr-FR', {
      dateStyle: 'long',
      timeStyle: 'short',
    });

    // 1. NOTIFICATION PAR MAIL POUR TOI (NEEMA)
    await resend.emails.send({
      from: 'JKM Neema rdv@resend.dev',
      to: 'votre-email-personnel@gmail.com', // Remplace par ton adresse mail de gestion
      subject: `⏳ [En Attente] Nouveau RDV - ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #b0936b; border-bottom: 2px solid #b0936b; padding-bottom: 10px;">Demande de réservation JKM NEEMA</h2>
          <p style="font-size: 15px;">Une cliente souhaite bloquer un créneau. Vérifie ton agenda avant de lui valider :</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555; width: 140px;">Cliente :</td><td>${name}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Prestation :</td><td style="text-transform: capitalize;">${service}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Date et Heure :</td><td style="font-weight: bold; color: #b0936b;">${formattedDate}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Téléphone :</td><td><a href="tel:${phone}">${phone}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Email :</td><td>${email}</td></tr>
          </table>
          <p style="margin-top: 30px; font-size: 13px; color: #444; background: #fdf2e9; padding: 10px; border-left: 4px solid #e67e22;">
            💡 <strong>Action requise :</strong> Contacte la cliente par SMS ou e-mail pour confirmer la disponibilité définitive et lui transmettre l'adresse.
          </p>
        </div>
      `,
    });

    // 2. MAIL AUTOMATIQUE DE SUIVI POUR LA CLIENTE
    await resend.emails.send({
      from: 'JKM Neema rdv@resend.dev',
      to: email,
      subject: `⏳ JKM NEEMA - Demande de réservation en cours`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #b0936b; margin-bottom: 5px;">Merci pour votre demande, ${name} ✨</h2>
            <p style="color: #666; font-size: 14px; margin-top: 0;">Votre demande de créneau a bien été enregistrée.</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 6px; border: 1px solid #eef; margin-bottom: 20px;">
            <h3 style="color: #333; margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 8px;">Récapitulatif de votre demande</h3>
            <p><strong>Prestation demandée :</strong> <span style="text-transform: capitalize;">${service}</span></p>
            <p><strong>Date et Heure souhaitées :</strong> ${formattedDate}</p>
          </div>

          <div style="background: #f4f4f5; padding: 15px; border-radius: 6px; text-align: center; font-size: 14px; color: #333;">
            <strong>💬 Quelle est la prochaine étape ?</strong><br />
            Neema consulte ses disponibilités. Si le créneau est disponible, vous recevrez très vite un message de validation définitive contenant <strong>l'adresse exacte de notre studio privé</strong>.
          </div>

          <p style="margin-top: 30px; font-size: 11px; color: #aaa; text-align: center;">
            À très bientôt,<br /><strong>JKM NEEMA</strong>
          </p>
        </div>
      `,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Erreur d'envoi" }, { status: 500 });
  }
}