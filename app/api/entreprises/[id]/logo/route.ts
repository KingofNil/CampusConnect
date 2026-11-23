import {
  ErreurApi,
  exigerPersonnelApi,
  exigerSessionApi,
  lireId,
  repondre,
} from "@/lib/serveur/api";
import { definirLogo, lireFichierLogo, lireLogo } from "@/lib/serveur/entreprises";
import { reponseImage } from "@/lib/serveur/image";

type Ctx = RouteContext<"/api/entreprises/[id]/logo">;

// GET : l'image. L'URL contient ?v=… qui change à chaque nouveau logo, d'où le cache long.
export async function GET(_request: Request, ctx: Ctx) {
  try {
    await exigerSessionApi();
    const logo = await lireLogo(lireId((await ctx.params).id));
    return reponseImage(logo.octets, logo.type, "private, max-age=31536000, immutable");
  } catch (err) {
    return repondre(async () => {
      throw err;
    });
  }
}

// PUT (multipart, champ « logo ») : école et admin. Une entreprise passe par /api/modifications.
export async function PUT(request: Request, ctx: Ctx) {
  return repondre(async () => {
    await exigerPersonnelApi();
    const logo = await lireFichierLogo(await request.formData());
    if (!logo) throw new ErreurApi(400, "Aucun fichier reçu.", { logo: "Choisis une image." });
    return definirLogo(lireId((await ctx.params).id), logo);
  });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    await exigerPersonnelApi();
    return definirLogo(lireId((await ctx.params).id), null);
  });
}
