import type { InvoiceDto } from "@/api/models";
import { InvoiceDtoStatus } from "@/api/models/invoiceDtoStatus";
import { parseDateFromISO } from "@/lib/parse-date";
import { DateTime } from "luxon";

export type StatementLineItem = {
  date: DateTime;
  description: string;
  charge?: number;
  credit?: number;
};

const dueDateOf = ({ createDate, dueInDays }: InvoiceDto) =>
  parseDateFromISO(createDate).plus({ days: dueInDays });

// When the invoice was paid, taken from its collection. Undefined for unpaid
// invoices, and for paid ones with no collection on record.
const paidAtOf = ({ status, collection }: InvoiceDto) =>
  status === InvoiceDtoStatus.Paid && collection
    ? parseDateFromISO(collection.createDate)
    : undefined;

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

/**
 * Statement of account for a rolling one-month window ending today (or `now`),
 * built only from the customer's own invoices. The window runs from the same
 * day last month through the end of today.
 *
 * - Previous Balance: the balance carried over from before the window, i.e.
 *   the Outstanding Balance as it stood when the window began. Charges that
 *   fell due before the window minus payments made before it.
 * - Credits: any payment made in the window.
 * - New Charges: invoices that fell due in the window.
 * - Outstanding Balance: Previous Balance + New Charges - Credits.
 *
 * `lineItems` lists the same figures row by row, so the table always adds up
 * to the totals.
 */
export function buildStatementOfAccount(
  invoices: InvoiceDto[],
  now: DateTime = DateTime.now(),
) {
  const periodEnd = now.endOf("day");
  const periodStart = now.minus({ months: 1 }).startOf("day");

  const isInPeriod = (date: DateTime) =>
    date >= periodStart && date <= periodEnd;

  const chargedBeforePeriod = sum(
    invoices
      .filter((invoice) => dueDateOf(invoice) < periodStart)
      .map((invoice) => invoice.amount),
  );
  const paidBeforePeriod = sum(
    invoices
      .filter((invoice) => {
        const paidAt = paidAtOf(invoice);
        return paidAt !== undefined && paidAt < periodStart;
      })
      .map((invoice) => invoice.amount),
  );
  const previousBalance = chargedBeforePeriod - paidBeforePeriod;

  const paidInPeriod = invoices.filter((invoice) => {
    const paidAt = paidAtOf(invoice);
    return paidAt !== undefined && isInPeriod(paidAt);
  });
  const credits = sum(paidInPeriod.map((invoice) => invoice.amount));

  const dueInPeriod = invoices.filter((invoice) =>
    isInPeriod(dueDateOf(invoice)),
  );
  const newCharges = sum(dueInPeriod.map((invoice) => invoice.amount));

  const lineItems: StatementLineItem[] = [
    {
      date: periodStart,
      description: "Previous Balance (forwarded)",
      charge: previousBalance,
    },
    ...[
      ...dueInPeriod.map((invoice) => ({
        date: dueDateOf(invoice),
        description: `Invoice #${invoice.id}`,
        charge: invoice.amount,
      })),
      ...paidInPeriod.map((invoice) => ({
        date: paidAtOf(invoice),
        description: `Payment for Invoice #${invoice.id}`,
        credit: invoice.amount,
      })),
    ].sort((a, b) => a.date.toMillis() - b.date.toMillis()),
  ];

  return {
    previousBalance,
    credits,
    newCharges,
    outstandingBalance: previousBalance + newCharges - credits,
    lineItems,
  };
}
