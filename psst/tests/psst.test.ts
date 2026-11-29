import { describe, expect, it } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";
import { clipSchema, codeSchema, newCode, SECRET_ID, secretSchema } from "@/lib/rules";
import { allow } from "@/server/limits";

describe("chiffrement de bout en bout", () => {
  it("chiffre et déchiffre, et refuse une mauvaise clé", async () => {
    const msg = "Mot de passe Wi-Fi : Café-Été 2026 ☕";
    const e = await encrypt(msg);
    expect(e.ciphertext).not.toContain("Café");
    expect(e.iv).toHaveLength(16);
    expect(await decrypt(e)).toBe(msg);
    const other = await encrypt("x");
    await expect(decrypt({ ...e, key: other.key })).rejects.toThrow();
    expect(secretSchema.safeParse({ ciphertext: e.ciphertext, iv: e.iv }).success).toBe(true);
  });

  it("valide les entrées", () => {
    expect(secretSchema.safeParse({ ciphertext: "abc", iv: "x" }).success).toBe(false);
    expect(secretSchema.safeParse({ ciphertext: "a".repeat(20), iv: "b".repeat(16), ttl: "30j" }).success).toBe(false);
    expect(clipSchema.safeParse({ text: "" }).success).toBe(false);
    expect(codeSchema.safeParse({ code: "12345" }).success).toBe(false);
    expect(codeSchema.safeParse({ code: "012345" }).success).toBe(true);
    expect(SECRET_ID.test("AbCdEfGhIjKlMnOpQrStUv")).toBe(true);
    expect(SECRET_ID.test("../../etc/passwd")).toBe(false);
  });

  it("crée des codes à 6 chiffres", () => {
    expect(newCode(() => 42)).toBe("000042");
    expect(newCode(() => 999_999)).toBe("999999");
  });

  it("limite les tentatives par adresse", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(allow("9.9.9.9", "test", 3, 60, t)).toBe(true);
    expect(allow("9.9.9.9", "test", 3, 60, t)).toBe(false);
    expect(allow("8.8.8.8", "test", 3, 60, t)).toBe(true);
    expect(allow("9.9.9.9", "test", 3, 60, t + 61_000)).toBe(true);
  });
});
