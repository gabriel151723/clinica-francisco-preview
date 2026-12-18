import type { ProcedureCategoryId, ProcedureItem } from '../config/clinic';

/**
 * Normaliza texto em português para busca tolerante a acentos, cedilha e maiúsculas.
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Filtra o catálogo de procedimentos por categoria e/ou termo buscado
 * (título, benefício, indicações, o que esperar e sinônimos populares).
 */
export function filterProcedures(
  procedures: ProcedureItem[],
  activeCategory: ProcedureCategoryId,
  rawQuery: string
): ProcedureItem[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  const tokens = normalizedQuery ? normalizedQuery.split(' ') : [];

  return procedures.filter((procedure) => {
    const categoryMatches =
      activeCategory === 'todos' || procedure.category === activeCategory;

    if (!categoryMatches) {
      return false;
    }

    if (tokens.length === 0) {
      return true;
    }

    const haystack = normalizeSearchText(
      [
        procedure.title,
        procedure.categoryLabel,
        procedure.shortBenefit,
        procedure.whatToExpect,
        ...procedure.indications,
        ...(procedure.searchKeywords ?? []),
      ].join(' ')
    );

    return tokens.every((token) => haystack.includes(token));
  });
}
