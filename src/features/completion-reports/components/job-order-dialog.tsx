import { useGetJobOrders } from "@/api/endpoints/job-orders/job-orders";
import type { JobOrderDto, JobOrderLineItemDto } from "@/api/models";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup, FieldLabel } from "@/components/ui/field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppForm } from "@/features/common/hooks/form";
import { formOptions } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { useState } from "react";
import z from "zod";

const schema = z.object({
  jobOrderId: z.number().positive(),
  customerId: z.number().positive(),
  ids: z.number().array().min(1),
});

type JobOrderFormValues = z.infer<typeof schema>;

const blankValues: JobOrderFormValues = {
  jobOrderId: 0,
  customerId: 0,
  ids: [],
};

const registerFormOpts = formOptions({
  defaultValues: blankValues,
});

const remainingQuantity = (item: JobOrderLineItemDto) =>
  item.quantity -
  item.completions.reduce((res, current) => res + current.quantity, 0);

interface JobOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // When set, this job order is preselected and cannot be changed.
  jobOrder?: JobOrderDto;
}

export default function JobOrderDialog({
  open,
  onOpenChange,
  jobOrder,
}: JobOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Create Completion Report
          </DialogTitle>
        </DialogHeader>
        {/* Rendered inside DialogContent so the form remounts on every open,
            which re-runs onMount validation with fresh values. */}
        <JobOrderForm jobOrder={jobOrder} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function JobOrderForm({
  jobOrder,
  onClose,
}: {
  jobOrder?: JobOrderDto;
  onClose: () => void;
}) {
  const { data: jobOrders, isLoading } = useGetJobOrders(undefined, {
    query: { enabled: !jobOrder },
  });

  const navigate = useNavigate();
  const form = useAppForm({
    ...registerFormOpts,
    defaultValues: jobOrder
      ? {
          ...blankValues,
          jobOrderId: jobOrder.id,
          customerId: jobOrder.customer.id,
        }
      : blankValues,
    onSubmit: ({ value }) => {
      const processed = schema.parse(value);
      navigate({ to: "/completion-reports/new", state: processed });
    },
    validators: {
      onMount: schema,
      onChange: schema,
    },
  });

  const [selectedJobOrder, setSelectedJobOrder] = useState<string>(
    jobOrder?.id.toString() ?? "",
  );

  if (isLoading) return <div>Loading...</div>;

  const selectableJobOrders = jobOrder
    ? [jobOrder]
    : jobOrders.filter(
        (jo) =>
          ["Approved", "Pending"].includes(jo.status) &&
          // Hide orders whose items have all been completed already.
          jo.lineItems.some((item) => remainingQuantity(item) > 0),
      );

  const items = (
    selectedJobOrder
      ? (selectableJobOrders.find((jo) => {
          return jo.id.toString() == selectedJobOrder;
        }).lineItems ?? [])
      : []
  ).filter((item) => remainingQuantity(item) > 0);

  return (
    <div className="flex flex-col gap-4 py-2">
      <form.AppForm>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="mb-6">
            <form.AppField name="jobOrderId">
              {(field) => {
                return (
                  <field.SelectJobOrder
                    id="jobOrderId"
                    label="Job Order Number"
                    jobOrders={selectableJobOrders}
                    disabled={!!jobOrder}
                    onChange={(value) => {
                      setSelectedJobOrder(value.id);
                      form.setFieldValue("customerId", value.customer.id);
                      form.resetField("ids");
                    }}
                  />
                );
              }}
            </form.AppField>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <form.AppField name={`ids`}>
                  {(field) => (
                    <>
                      <FieldLabel className="text-base font-medium text-right shrink-0">
                        Job Order Items
                      </FieldLabel>
                      {selectedJobOrder && (
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.preventDefault();
                            field.form.setFieldValue(
                              "ids",
                              items.map((i) => i.id),
                            );
                          }}
                        >
                          Select All
                        </Button>
                      )}
                    </>
                  )}
                </form.AppField>
              </div>

              {!selectedJobOrder ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/40 py-10">
                  <Package className="h-7 w-7 text-muted-foreground" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No Order Items
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Please select Job Order Number
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-72">
                  <div className="flex flex-col gap-1.5 pr-2">
                    <div>
                      {items.map((item, i) => {
                        return (
                          <form.AppField
                            name={`ids[${i}]`}
                            key={i}
                            // Toggling an item only changes ids[i], so re-run
                            // mount validation to clear the "ids" error left
                            // over from mounting with a preselected order.
                            listeners={{
                              onChange: () => form.validate("mount"),
                            }}
                          >
                            {(field) => {
                              return (
                                <field.CheckBox
                                  id={item.id}
                                  label={item.name}
                                  getLabel={() => item.name}
                                  description={`${remainingQuantity(
                                    item,
                                  )} units remaining`}
                                />
                              );
                            }}
                          </form.AppField>
                        );
                      })}
                    </div>
                  </div>
                </ScrollArea>
              )}
            </div>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button
                onClick={onClose}
                className="text-base font-medium"
                variant="outline"
              >
                Close
              </Button>
            </DialogClose>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" disabled={!canSubmit}>
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </form.AppForm>
    </div>
  );
}
