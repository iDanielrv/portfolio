/** Contatos usados pela home em inglês (/) e em português (/pt). */
export const EMAIL = "danielrippervitorino@gmail.com";
export const PHONE_TEXT = "+55 (19) 98341-3233";
export const GITHUB = "https://github.com/iDanielrv";
export const LINKEDIN = "https://www.linkedin.com/in/daniel-ripperv";
export const INSTAGRAM = "https://instagram.com/dnripper";

export function whatsappLink(message: string) {
  return `https://wa.me/5519983413233?text=${encodeURIComponent(message)}`;
}
