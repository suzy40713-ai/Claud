/**
 * Annonce avec récompense (Google Ad Manager, format officiel « rewarded » pour le web).
 * Sans identifiant de bloc configuré, aucune annonce : le service est directement accessible.
 * Si aucune annonce n'est disponible (pas de remplissage, bloqueur), le service est accordé quand même.
 */
type Googletag = {
  cmd: Array<() => void>;
  defineOutOfPageSlot: (unit: string, format: unknown) => Slot | null;
  enums: { OutOfPageFormat: { REWARDED: unknown } };
  pubads: () => {
    addEventListener: (name: string, cb: (e: { slot: Slot; isEmpty?: boolean; makeRewardedVisible?: () => void }) => void) => void;
  };
  enableServices: () => void;
  display: (slot: Slot) => void;
  destroySlots: (slots: Slot[]) => void;
};
type Slot = { addService: (s: unknown) => Slot };

declare global {
  interface Window {
    googletag?: Googletag;
  }
}

export const REWARDED_UNIT = process.env.NEXT_PUBLIC_GAM_REWARDED_UNIT ?? "";

function loadGpt() {
  return new Promise<void>((resolve, reject) => {
    if (window.googletag?.defineOutOfPageSlot) return resolve();
    const s = document.createElement("script");
    s.src = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("gpt"));
    document.head.appendChild(s);
  });
}

/** Résout true quand l'utilisateur a droit au service. */
export async function watchRewardedAd(): Promise<boolean> {
  if (!REWARDED_UNIT) return true;
  try {
    await loadGpt();
  } catch {
    return true;
  }
  return new Promise<boolean>((resolve) => {
    const gt = window.googletag!;
    let granted = false;
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      resolve(ok);
    };
    const timer = setTimeout(() => finish(true), 8000); // rien ne s'affiche : on n'empêche pas l'accès
    gt.cmd.push(() => {
      const slot = gt.defineOutOfPageSlot(REWARDED_UNIT, gt.enums.OutOfPageFormat.REWARDED);
      if (!slot) return finish(true);
      slot.addService(gt.pubads());
      gt.pubads().addEventListener("rewardedSlotReady", (e) => {
        if (e.slot !== slot) return;
        clearTimeout(timer);
        e.makeRewardedVisible?.();
      });
      gt.pubads().addEventListener("rewardedSlotGranted", (e) => {
        if (e.slot === slot) granted = true;
      });
      gt.pubads().addEventListener("rewardedSlotClosed", (e) => {
        if (e.slot !== slot) return;
        gt.destroySlots([slot]);
        finish(granted);
      });
      gt.pubads().addEventListener("slotRenderEnded", (e) => {
        if (e.slot === slot && e.isEmpty) {
          clearTimeout(timer);
          finish(true);
        }
      });
      gt.enableServices();
      gt.display(slot);
    });
  });
}
