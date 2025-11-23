import { NextResponse } from "next/server";

const MYMEMORY_ENDPOINT = "https://api.mymemory.translated.net/get";
const MAX_TEXT_LENGTH = 500;

type MyMemoryResponse = {
  responseData?: {
    translatedText?: string;
  };
};

export async function POST(request: Request) {
  try {
    const { text } = (await request.json()) as { text?: string };
    const trimmed = text?.trim();

    if (!trimmed) {
      return NextResponse.json(
        { error: "Le texte à traduire est requis." },
        { status: 400 },
      );
    }

    if (trimmed.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        {
          error: `Le texte est trop long. Limite de ${MAX_TEXT_LENGTH} caractères.`,
        },
        { status: 400 },
      );
    }

    const params = new URLSearchParams({
      q: trimmed,
      langpair: "fr|ar",
    });

    const externalResponse = await fetch(
      `${MYMEMORY_ENDPOINT}?${params.toString()}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "agentic-45e8a442/1.0",
        },
        cache: "no-store",
      },
    );

    if (!externalResponse.ok) {
      return NextResponse.json(
        { error: "Le service de traduction est indisponible." },
        { status: 502 },
      );
    }

    const data = (await externalResponse.json()) as MyMemoryResponse;
    const translatedText = data?.responseData?.translatedText?.trim();

    if (!translatedText) {
      return NextResponse.json(
        { error: "La traduction n'a pas pu être obtenue." },
        { status: 502 },
      );
    }

    return NextResponse.json({ translation: translatedText });
  } catch {
    return NextResponse.json(
      { error: "Une erreur inattendue est survenue." },
      { status: 500 },
    );
  }
}
