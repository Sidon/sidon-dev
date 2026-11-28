/** Regras de ordenação e agrupamento do currículo. */
import { byMostRecent, compareDates } from '../domain/dates';
import type {
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  Publication,
} from '../domain/resume';

/** Experiências da mais recente para a mais antiga. */
export function sortExperiences(experiences: readonly Experience[]): Experience[] {
  return [...experiences].sort(byMostRecent);
}

export function sortEducation(education: readonly Education[]): Education[] {
  return [...education].sort(byMostRecent);
}

export function sortPublications(publications: readonly Publication[]): Publication[] {
  return [...publications].sort((a, b) => compareDates(b.date, a.date));
}

export function sortCertifications(certifications: readonly Certification[]): Certification[] {
  return [...certifications].sort((a, b) => compareDates(b.issued, a.issued));
}

/**
 * Projetos na ordem das experiências a que pertencem (a mais recente primeiro)
 * e, dentro de cada experiência, pelo campo `order`.
 */
export function sortProjects(
  projects: readonly Project[],
  experiences: readonly Experience[],
): Project[] {
  const rank = new Map(sortExperiences(experiences).map((e, i) => [e.slug, i]));
  const of = (p: Project) => rank.get(p.experience) ?? Number.MAX_SAFE_INTEGER;
  return [...projects].sort((a, b) => of(a) - of(b) || a.order - b.order);
}

export function projectsOf(experienceSlug: string, projects: readonly Project[]): Project[] {
  return projects.filter((p) => p.experience === experienceSlug).sort((a, b) => a.order - b.order);
}

/** Projetos que apontam para uma experiência que não existe (erro de conteúdo). */
export function orphanProjects(
  projects: readonly Project[],
  experiences: readonly Experience[],
): Project[] {
  const slugs = new Set(experiences.map((e) => e.slug));
  return projects.filter((p) => !slugs.has(p.experience));
}

/** O conteúdo de `skills.json`: o perfil técnico como um objeto JSON. */
export function skillsDocument(profile: Profile) {
  return {
    name: profile.name,
    location: profile.location,
    topSkills: profile.topSkills,
    skills: profile.skills,
    languages: Object.fromEntries(profile.languages.map((l) => [l.name, l.level])),
  };
}
