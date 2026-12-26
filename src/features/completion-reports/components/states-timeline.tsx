import type { CompletionReportDto } from "@/api/models";
import { Key } from "@/components/ui/key-pair/key";
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineDot,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import build from "../lib/state-builder";

type StatesTimelineProps = {
  completionReport: CompletionReportDto;
};

export default function StatesTimeline({
  completionReport,
}: StatesTimelineProps) {
  const [currentState, states] = build(completionReport);

  return (
    <Timeline activeIndex={currentState} className="[--timeline-dot-size:2rem]">
      {states.map((item) => (
        <TimelineItem key={item.id}>
          <TimelineDot>
            {item.completed ? <Check className="size-3.5" /> : null}
          </TimelineDot>
          <TimelineConnector />
          <TimelineContent>
            <TimelineHeader>
              <TimelineTime dateTime={item.dateTime}>{item.date}</TimelineTime>
              <TimelineTitle>
                <Key>{item.title}</Key>
              </TimelineTitle>
            </TimelineHeader>
            <TimelineDescription>
              {item.meta?.jo && (
                <div>
                  <span>Job Order: </span>
                  <Link to={`/job-orders/${item.meta.jo}`}>{item.meta.jo}</Link>
                </div>
              )}
              {item.meta?.si && (
                <div>
                  <span>Invoice: </span>
                  <Link to={`/invoices/${item.meta.si}`}> {item.meta.si}</Link>
                </div>
              )}
            </TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
