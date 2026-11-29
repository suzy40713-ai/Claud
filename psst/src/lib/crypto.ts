/**
 * Chiffrement de bout en bout (AES-GCM 256 bits) avec l'API Web Crypto, dans le navigateur.
 * La clé n'est jamais envoyée au serveur : elle voyage dans le fragment du lien (#…).
 */
const b64u = {
  enc(bytes: Uint8Array) {
    let s = "";
    bytes.forEach((b) => (s += String.fromCharCode(b)));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dec(s: string) {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  },
};

export async function encrypt(text: string) {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", key));
  return { ciphertext: b64u.enc(new Uint8Array(data)), iv: b64u.enc(iv), key: b64u.enc(raw) };
}

export async function decrypt(p: { ciphertext: string; iv: string; key: string }) {
  const key = await crypto.subtle.importKey("raw", b64u.dec(p.key), "AES-GCM", false, ["decrypt"]);
  const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64u.dec(p.iv) }, key, b64u.dec(p.ciphertext));
  return new TextDecoder().decode(data);
}
