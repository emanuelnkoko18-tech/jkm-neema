import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    // ENVOI DE LA QUESTION À NEEMA
    await resend.emails.send({
      from: 'JKM Neema contact@resend.dev',
      to: 'votre-email-personnel@gmail.com', // Même adresse mail ici
      subject: `✉️ Message de ${name} - ${subject}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #b0936b; border-bottom: 2px solid #b0936b; padding-bottom: 10px;">Nouveau Message de Contact</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555; width: 120px;">Nom :</td><td>${name}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Email :</td><td><a href="mailto:${email}">${email}</a></td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Objet :</td><td style="font-weight: bold;">${subject}</td></tr>
          </table>
          <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-left: 4px solid #b0936b; border-radius: 4px; white-space: pre-line;">
            <p style="margin: 0; font-weight: bold; color: #333; margin-bottom: 10px;">Message :</p>
            ${message}
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Erreur d'envoi" }, { status: 500 });
  }
}