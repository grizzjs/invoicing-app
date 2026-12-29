import { classifyStatus, enrichStatus } from "./classify-status";

const entityToBadge = (entity: {
  status: string;
  invoice?: { id: number } | null;
}) => {
  const status = enrichStatus(entity.status, entity.invoice);
  return {
    status,
    variant: classifyStatus(status),
  };
};

export default entityToBadge;
