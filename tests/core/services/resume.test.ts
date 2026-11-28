import { describe, expect, it } from 'vitest';

import {
  orphanProjects,
  projectsOf,
  skillsDocument,
  sortCertifications,
  sortExperiences,
  sortProjects,
} from '../../../src/core/services/resume';
import { experience, profile, project } from '../fixtures';

const experiences = [
  experience('antiga', '2010-01', '2015-01'),
  experience('atual', '2025-01'),
  experience('meio', '2016-01', '2020-01'),
];

describe('sortExperiences', () => {
  it('da mais recente para a mais antiga', () => {
    expect(sortExperiences(experiences).map((e) => e.slug)).toEqual(['atual', 'meio', 'antiga']);
  });

  it('não altera a lista original', () => {
    const copy = [...experiences];
    sortExperiences(experiences);
    expect(experiences).toEqual(copy);
  });
});

describe('sortProjects', () => {
  it('agrupa pela ordem das experiências e depois pelo campo order', () => {
    const projects = [
      project('m1', 'meio', 1),
      project('a2', 'atual', 2),
      project('a1', 'atual', 1),
    ];
    expect(sortProjects(projects, experiences).map((p) => p.slug)).toEqual(['a1', 'a2', 'm1']);
  });
});

describe('projectsOf e orphanProjects', () => {
  const projects = [project('a2', 'atual', 2), project('a1', 'atual', 1), project('x', 'nada', 1)];

  it('projetos de uma experiência, em ordem', () => {
    expect(projectsOf('atual', projects).map((p) => p.slug)).toEqual(['a1', 'a2']);
  });

  it('acha projetos que apontam para experiência inexistente', () => {
    expect(orphanProjects(projects, experiences).map((p) => p.slug)).toEqual(['x']);
  });
});

describe('sortCertifications', () => {
  it('da emissão mais recente para a mais antiga', () => {
    const sorted = sortCertifications([
      { name: 'a', issuer: 'i', issued: '2016-10' },
      { name: 'b', issuer: 'i', issued: '2026-04' },
    ]);
    expect(sorted.map((c) => c.name)).toEqual(['b', 'a']);
  });
});

describe('skillsDocument', () => {
  it('idiomas viram um objeto nome → nível', () => {
    expect(skillsDocument(profile)).toEqual({
      name: 'Fulano',
      location: 'SP',
      topSkills: ['Python'],
      skills: ['Docker'],
      languages: { Português: 'Nativo' },
    });
  });
});
