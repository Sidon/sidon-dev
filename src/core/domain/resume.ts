/**
 * Tipos do currículo. Cada entrada existe uma vez por idioma; entradas
 * equivalentes nos dois idiomas compartilham o mesmo `slug`.
 */
import type { PartialDate, Period } from './dates';
import type { Locale } from './locale';

export interface Profile {
  locale: Locale;
  name: string;
  headline: string;
  location: string;
  topSkills: string[];
  skills: string[];
  languages: { name: string; level: string }[];
}

export interface Experience {
  slug: string;
  locale: Locale;
  role: string;
  /** Onde o trabalho foi feito (o cliente, numa alocação de consultoria). */
  company: string;
  /** Empregador, quando é diferente de `company` (consultoria). */
  employer?: string;
  employment: string;
  period: Period;
  location: string;
  skills: string[];
}

export interface Project {
  slug: string;
  locale: Locale;
  title: string;
  /** `slug` da experiência a que o projeto pertence. */
  experience: string;
  stack: string[];
  /** Ordem dentro da experiência (menor primeiro). */
  order: number;
}

export interface Education {
  slug: string;
  locale: Locale;
  institution: string;
  degree: string;
  field?: string;
  period: Period;
}

export interface Publication {
  slug: string;
  locale: Locale;
  title: string;
  originalTitle?: string;
  venue: string;
  date: PartialDate;
}

/** Certificações têm nomes oficiais em inglês; não são traduzidas. */
export interface Certification {
  name: string;
  issuer: string;
  issued: PartialDate;
}
