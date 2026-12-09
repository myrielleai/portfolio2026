// Where the glowing "galaxy" sits in the hero: the spot in the hero photo (HERO_PHOTO) where the two heads meet,
// as fractions of the photo's width / height measured from the top-left. Shared by the hero
// (SculptureViewer) and the preloader, whose light grows on the same spot and hands over to it.
export const HEAD_U = 0.64;
export const HEAD_V = 0.345;
export const PHOTO_ASPECT = 1600 / 1004;
// A new name whenever the photo changes, so browsers holding the old one (images are cached for a week) fetch it fresh
export const HERO_PHOTO = "/hero-glow.webp";

/** Where the galaxy lands on a W×H screen, in CSS pixels from the top-left. Mirrors the hero shader's cover fit. */
export function heroGlowPoint(W: number, H: number, pa = PHOTO_ASPECT) {
  const sa = W / H;
  const scx = sa > pa ? 1 : sa / pa, scy = sa > pa ? pa / sa : 1;
  // on narrow screens only a slice of the photo's width shows, so the crop slides toward the head
  const slack = Math.max(0, 0.5 - (scx * 0.96) / 2);
  const offX = Math.max(-slack, Math.min(slack, HEAD_U - 0.5));
  const ux = (HEAD_U - 0.5 - offX) / (scx * 0.96) + 0.5;
  const uy = Math.min(0.88, (1 - HEAD_V - 0.5) / (scy * 0.96) + 0.5); // keep it clear of the navbar on very wide screens
  return { x: W * Math.min(0.9, Math.max(0.1, ux)), y: H * (1 - uy), offX };
}
