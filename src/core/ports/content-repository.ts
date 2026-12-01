import type { Post } from '../domain/blog';
import type { Locale } from '../domain/locale';
import type {
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  Publication,
} from '../domain/resume';

/**
 * Porta de leitura do conteúdo do site. As listas vêm em qualquer ordem;
 * quem decide a ordem de exibição são os serviços do core.
 * Implementações: `AstroContentRepository` (Content Collections) e
 * `InMemoryContentRepository` (testes).
 */
export interface ContentRepository {
  profile(locale: Locale): Promise<Profile>;
  experiences(locale: Locale): Promise<Experience[]>;
  projects(locale: Locale): Promise<Project[]>;
  education(locale: Locale): Promise<Education[]>;
  publications(locale: Locale): Promise<Publication[]>;
  certifications(): Promise<Certification[]>;
  /** Todos os posts do idioma, rascunhos incluídos; quem filtra é o serviço do blog. */
  posts(locale: Locale): Promise<Post[]>;
}
