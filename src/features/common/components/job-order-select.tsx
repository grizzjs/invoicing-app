import type { JobOrderDto } from "@/api/models";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { useFieldContext } from "@/features/common/hooks/form-context";
import { getFieldError } from "@/features/common/lib/field-error";
import { useState } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../../../components/ui/field";

export default function JobOrderSelect({
  label,
  id,
  description,
  jobOrders,
  orientation = "vertical",
  className = "",
  hideLabel = false,
  disabled = false,
  onChange = () => {},
}: {
  label: string;
  id: string;
  description?: string;
  jobOrders: JobOrderDto[];
  orientation?: "horizontal" | "vertical";
  className?: string;
  hideLabel?: boolean;
  disabled?: boolean;
  onChange?: (value) => void;
}) {
  const field = useFieldContext<number>();
  const { isInvalid, message: errorMessage } = getFieldError(field.state.meta);

  const [search, setSearch] = useState("");

  return (
    <Field orientation={orientation} className={className}>
      {!hideLabel && (
        <FieldLabel
          htmlFor={id}
          className="text-base font-medium w-24 text-right shrink-0"
        >
          {label}
        </FieldLabel>
      )}
      <Combobox
        disabled={disabled}
        filter={null}
        items={jobOrders
          .filter(
            (jobOrder) =>
              jobOrder.id.toString().includes(search) ||
              (jobOrder.notes ?? "")
                .toLowerCase()
                .includes(search.toLowerCase()),
          )
          .slice(0, 5)}
        itemToStringLabel={(jobOrder) => String(jobOrder.id)}
        itemToStringValue={(jobOrder) => String(jobOrder.id)}
        onValueChange={(value) => {
          if (!value) return;
          field.handleChange(value.id);
          field.handleBlur();

          onChange(value);
        }}
        value={jobOrders.find((jo) => jo.id === field.state.value) ?? null}
      >
        <ComboboxInput
          placeholder="Search job order..."
          onBlur={field.handleBlur}
          // value={search}
          onChange={(e) => setSearch(e.target.value)}
          disabled={disabled}
          className="w-full"
        />
        <ComboboxContent>
          <ComboboxList>
            {(jo: JobOrderDto) => (
              <ComboboxItem key={jo.id} value={jo}>
                <Item size="xs" className="p-0">
                  <ItemContent>
                    <ItemTitle className="whitespace-nowrap">{jo.id}</ItemTitle>
                    <ItemDescription>{jo.customer.name}</ItemDescription>
                  </ItemContent>
                </Item>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError>{errorMessage}</FieldError>}
    </Field>
  );
}
