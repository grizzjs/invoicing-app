import type { CompletionReportDto } from "@/api/models";
import { formatDate } from "@/lib/format-date";
import { both, indexBy, isNotEmpty, isNotNil, prop } from "ramda";

type StateTimeline = {
  id: number;
  dateTime: string;
  date: string;
  title: string;
  meta?: { [k: string]: string | number };
  completed: boolean;
};

const build = (
  completionReport: CompletionReportDto,
): [number, [StateTimeline, StateTimeline, StateTimeline]] => {
  const keyByStatus = indexBy(prop("status"), completionReport.states);
  const statesTimeline: [StateTimeline, StateTimeline, StateTimeline] = [
    {
      id: 1,
      dateTime: keyByStatus.New?.date,
      date: formatDate(keyByStatus.New?.date),
      title: "New",
      meta: {
        jo: completionReport.jobOrder.id,
        si: completionReport.invoice?.id,
      },
      completed: true,
    },
    {
      id: 2,
      dateTime: keyByStatus.Completed?.date ?? "9999-01-02",
      date: formatDate(keyByStatus.Completed?.date),
      title: "Completed",
      completed: both(isNotEmpty, isNotNil)(keyByStatus.Completed),
    },
    {
      id: 3,
      dateTime: keyByStatus.Paid?.date ?? "9999-01-03",
      date: formatDate(keyByStatus.Paid?.date),
      title: "Paid",
      completed: both(isNotEmpty, isNotNil)(keyByStatus.Paid),
    },
  ];

  const maxDate = statesTimeline
    .map(prop("dateTime"))
    .filter((date) => !date.includes("9999"))
    .reduce((a, b) => (a > b ? a : b), "");

  const index = statesTimeline.findLastIndex(
    (state) => state.dateTime === maxDate,
  );

  return [index, statesTimeline];
};

export default build;
