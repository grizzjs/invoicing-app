const Status = {
  Draft: "Draft",
  Finalized: "Finalized",
  Approved: "Approved",
  Cancelled: "Cancelled",
  Pending: "Pending",
  AwaitingPayment: "Awaiting Payment",
  Completed: "Completed",
} as const;

export default Status;
