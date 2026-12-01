
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RECIPIENT = 'corybesson0514@gmail.com';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactPayload = {
  name: string;
  email: string;
  message: string;
  company: string;
};

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Le formulaire reçu est invalide.' },
      { status: 400 }
    );
  }

  if (!isRecord(payload)) {
    return NextResponse.json(
      { error: 'Le formulaire reçu est invalide.' },
      { status: 400 }
    );
  }

  const contact: ContactPayload = {
    name:
      typeof payload.name === 'string'
        ? payload.name.trim()
        : '',

    email:
      typeof payload.email === 'string'
        ? payload.email.trim()
        : '',

    message:
      typeof payload.message === 'string'
        ? payload.message.trim()
        : '',

    company:
      typeof payload.company === 'string'
        ? payload.company.trim()
        : '',
  };

  // Protection antispam

  if (contact.company) {
    return NextResponse.json(
      { error: 'Le formulaire n’a pas pu être envoyé.' },
      { status: 400 }
    );
  }

  // Validation des données

  if (
    contact.name.length < 1 ||
    contact.name.length > 100 ||
    contact.email.length > 254 ||
    !EMAIL_PATTERN.test(contact.email) ||
    contact.message.length < 10 ||
    contact.message.length > 5000
  ) {
    return NextResponse.json(
      {
        error:
          'Vérifiez votre nom, votre e-mail et votre message.',
      },
      { status: 400 }
    );
  }

  // Variables d'environnement

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !from) {
    console.error('[contact] Missing environment variables', {
      hasApiKey: Boolean(apiKey),
      hasFromEmail: Boolean(from),
    });

    return NextResponse.json(
      {
        error:
          'Le formulaire de contact n’est pas encore configuré.',
      },
      { status: 503 }
    );
  }

  // Vérification basique du format de la clé

  if (!apiKey.startsWith('re_') || apiKey.includes('...')) {
    console.error('[contact] Invalid API key format');

    return NextResponse.json(
      { error: 'Configuration du service e-mail invalide.' },
      { status: 503 }
    );
  }

  // Envoi via Resend

  try {
    const response = await fetch(
      'https://api.resend.com/emails',
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          from,
          to: [RECIPIENT],
          reply_to: contact.email,

          subject: `Message du site BSN — ${contact.name}`,

          text: [
            `Nom : ${contact.name}`,
            `E-mail : ${contact.email}`,
            '',
            contact.message,
          ].join('\n'),
        }),

        cache: 'no-store',
      }
    );

    if (!response.ok) {
      const details = await response.text();

      console.error(
        '[contact] Resend rejected the email:',
        response.status,
        details
      );

      return NextResponse.json(
        {
          error:
            'L’envoi a échoué. Réessayez dans quelques instants.',
        },
        { status: 502 }
      );
    }

    console.log('[contact] Email successfully sent');

    return NextResponse.json({
      message: 'Merci, votre message a bien été envoyé.',
    });

  } catch (error) {
    console.error('[contact] Resend request failed:', error);

    return NextResponse.json(
      {
        error:
          'Le service d’envoi est momentanément indisponible.',
      },
      { status: 502 }
    );
  }
}
