import "server-only";
import { cache } from "react";
import { departments as baseDepartments, doctors as baseDoctors, packages as basePackages, type Department, type Doctor } from "./clinic";
import { getRepo } from "./repository";

/** Clinic content merged with admin edits (publish flags, bios, qualifications, prices…). */
export const getDoctors = cache(async (opts: { includeHidden?: boolean } = {}) => {
  const o = await (await getRepo()).getDoctorOverrides();
  return baseDoctors
    .map((d) => ({ ...d, ...o[d.slug], published: o[d.slug]?.published ?? true } as Doctor & { published: boolean }))
    .filter((d) => opts.includeHidden || d.published);
});

export const getDepartments = cache(async (opts: { includeHidden?: boolean } = {}) => {
  const o = await (await getRepo()).getDepartmentOverrides();
  return baseDepartments
    .map((d) => ({ ...d, ...o[d.slug], published: o[d.slug]?.published ?? true } as Department & { published: boolean }))
    .filter((d) => opts.includeHidden || d.published);
});

export const getSiteContent = cache(async () => (await getRepo()).getContent());

export const getPackages = cache(async () => {
  const c = await getSiteContent();
  return basePackages.map((p) => ({ ...p, price: c.packagePrices[p.slug] ?? p.price }));
});
