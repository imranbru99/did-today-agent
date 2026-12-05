import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function didEnabled() {
  return (await getSetting("didEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Did Today"),
    getSetting("supportEmail", "desk@didtoday.test"),
    getSetting("deskName", "Apricot desk"),
  ]);
  return { companyName, supportEmail, deskName };
}
