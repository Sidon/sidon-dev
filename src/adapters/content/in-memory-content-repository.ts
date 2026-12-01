/** Implementação em memória da porta, para testes de serviços e páginas. */
import type { Post } from '../../core/domain/blog';
import type { Locale } from '../../core/domain/locale';
import type {
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  Publication,
} from '../../core/domain/resume';
import type { ContentRepository } from '../../core/ports/content-repository';

export interface InMemoryContent {
  profiles: Profile[];
  experiences?: Experience[];
  projects?: Project[];
  education?: Education[];
  publications?: Publication[];
  certifications?: Certification[];
  posts?: Post[];
}

export class InMemoryContentRepository implements ContentRepository {
  constructor(private readonly content: InMemoryContent) {}

  async profile(locale: Locale): Promise<Profile> {
    const profile = this.content.profiles.find((p) => p.locale === locale);
    if (!profile) throw new Error(`Perfil não encontrado: ${locale}`);
    return profile;
  }

  async experiences(locale: Locale) {
    return (this.content.experiences ?? []).filter((e) => e.locale === locale);
  }

  async projects(locale: Locale) {
    return (this.content.projects ?? []).filter((p) => p.locale === locale);
  }

  async education(locale: Locale) {
    return (this.content.education ?? []).filter((e) => e.locale === locale);
  }

  async publications(locale: Locale) {
    return (this.content.publications ?? []).filter((p) => p.locale === locale);
  }

  async certifications() {
    return this.content.certifications ?? [];
  }

  async posts(locale: Locale) {
    return (this.content.posts ?? []).filter((p) => p.locale === locale);
  }
}
