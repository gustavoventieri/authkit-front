"use client";

import { Fragment, useId, useState } from "react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { FieldDescription, FieldLabel } from "@/components/ui/field";

/**
 * Escolha múltipla no estilo dos topics do GitHub: as escolhidas viram etiquetas dentro do campo,
 * digitar filtra a lista, Enter ou clique adiciona, × ou Backspace remove.
 */
export function TagPicker({
  label,
  description,
  placeholder,
  emptyText,
  loading,
  options,
  value,
  onChange,
}: {
  label: string;
  description: string;
  placeholder: string;
  emptyText: string;
  loading: boolean;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const anchor = useComboboxAnchor();
  const [open, setOpen] = useState(false);
  const inputId = useId();
  const descriptionId = useId();
  // Um valor salvo que não existe mais continua aparecendo para poder ser removido
  const items = [...new Set([...options, ...value])];

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <Combobox
        multiple
        autoHighlight
        items={items}
        value={value}
        onValueChange={(next) => onChange(next as string[])}
        open={open}
        onOpenChange={setOpen}
      >
        <ComboboxChips ref={anchor} className="min-h-10 w-full">
          <ComboboxValue>
            {(selected: string[]) => (
              <Fragment>
                {selected.map((item) => (
                  <ComboboxChip key={item} className="font-mono">
                    {item}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={inputId}
                  aria-describedby={descriptionId}
                  placeholder={selected.length === 0 ? (loading ? "Loading…" : placeholder) : ""}
                  disabled={loading}
                  onKeyDown={(event) => {
                    // Com a lista fechada, o Esc do Base UI apagaria todas as escolhas: aqui ele só fecha o modal
                    if (event.key === "Escape" && !open) event.preventBaseUIHandler();
                  }}
                />
              </Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{items.length === 0 ? emptyText : "No match."}</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item} className="font-mono">
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription id={descriptionId}>{description}</FieldDescription>
    </div>
  );
}
