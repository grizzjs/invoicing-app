export function classifyStatus(status) {
  let variant: "info" | "error" | "warning" | "success" = "info";
  switch (status) {
    case "New":
      variant = "info";
      break;
    case "Completed":
      variant = "success";
      break;
    case "Paid":
      variant = "success";
      break;
  }
  return variant;
}
