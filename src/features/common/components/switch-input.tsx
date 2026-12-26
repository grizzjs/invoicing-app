import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useFieldContext } from "@/features/common/hooks/form-context";
import { getFieldError } from "@/features/common/lib/field-error";

interface SwitchInputProps {
  label: string;
  id: string;
  description?: string;
  className?: string;
}

export default function SwitchInput({
  label,
  description,
  id,
  className = "",
}: SwitchInputProps) {
  const field = useFieldContext<boolean>();
  const { isInvalid, message: errorMessage } = getFieldError(field.state.meta);
  return (
    <Field
      orientation="horizontal"
      className={className}
      data-invalid={isInvalid}
    >
      <Switch
        id={id}
        checked={field.state.value}
        onCheckedChange={(checked) => field.handleChange(checked)}
        onBlur={field.handleBlur}
        aria-invalid={isInvalid}
      />
      <div className="flex flex-col gap-1">
        <FieldLabel htmlFor={id} className="text-base font-medium">
          {label}
        </FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
        {isInvalid && <FieldError>{errorMessage}</FieldError>}
      </div>
    </Field>
  );
}
