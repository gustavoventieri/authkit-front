"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

/** Itens por página nas listas de administração. */
export const ADMIN_PAGE_SIZE = 5;

export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
}) {
  return (
    <div className="relative w-full min-w-0 sm:w-80">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        className="pl-9"
        value={value}
        maxLength={100}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

export type PagerProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  loading?: boolean;
};

/** Itens por página, "11–20 of 57" e as setas. */
export function Pager({ page, pageSize, total, onPageChange, onPageSizeChange, loading = false }: PagerProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);

  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm whitespace-nowrap text-muted-foreground">
      {/* No celular fica só o intervalo e as setas */}
      <div className="hidden items-center gap-2 sm:flex">
        <span id="rows-per-page">Rows per page</span>
        <Select value={String(pageSize)} onValueChange={(value) => value && onPageSizeChange(Number(value))}>
          <SelectTrigger aria-labelledby="rows-per-page" size="sm" className="w-16 tabular-nums">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((size) => (
              <SelectItem key={size} value={String(size)} className="tabular-nums">
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        {loading && <Spinner aria-hidden="true" className="size-4" />}
        <span aria-live="polite" className="tabular-nums">
          {from}–{to} of {total}
        </span>
        <Button variant="outline" size="icon-sm" className="bg-card dark:bg-card" aria-label="Previous page" disabled={page === 0} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="bg-card dark:bg-card"
          aria-label="Next page"
          disabled={page + 1 >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

/** Busca à esquerda e paginação do outro lado, na mesma linha (no celular a paginação desce). */
export function ListToolbar({
  search,
  onSearchChange,
  searchLabel,
  searchPlaceholder,
  pager,
  action,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  pager: PagerProps;
  /** Botão de criar: no celular fica ao lado da busca (no desktop ele está no cabeçalho). */
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex w-full items-center gap-2 sm:w-auto">
        <SearchInput value={search} onChange={onSearchChange} label={searchLabel} placeholder={searchPlaceholder} />
        {action && <div className="shrink-0 sm:hidden">{action}</div>}
      </div>
      <Pager {...pager} />
    </div>
  );
}

/**
 * Busca e paginação no navegador, para as listas que a API devolve inteiras (links, papéis, permissões).
 * A busca ignora maiúsculas e acentos; mudar a busca volta para a primeira página.
 */
export function useClientList<T>(items: T[] | undefined, text: (item: T) => string) {
  const [search, setSearchValue] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSizeValue] = useState<number>(ADMIN_PAGE_SIZE);

  const needle = normalize(search.trim());
  const filtered = (items ?? []).filter((item) => !needle || normalize(text(item)).includes(needle));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  // Se a lista encolheu (ex.: excluiu o último item da página), fica na última página que existe
  const current = Math.min(page, pages - 1);

  return {
    search,
    setSearch: (value: string) => {
      setSearchValue(value);
      setPage(0);
    },
    total: filtered.length,
    pager: {
      page: current,
      pageSize,
      total: filtered.length,
      onPageChange: setPage,
      onPageSizeChange: (size: number) => {
        setPageSizeValue(size);
        setPage(0);
      },
    } satisfies PagerProps,
    pageItems: filtered.slice(current * pageSize, (current + 1) * pageSize),
    hasQuery: needle !== "",
  };
}

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
