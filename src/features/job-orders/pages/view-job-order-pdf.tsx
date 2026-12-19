import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewJobOrderPDF = () => {
  const params = useParams({ from: "/job-orders_/$jobOrderId/pdf" });

  return (
    <PdfViewer
      url={`/job-orders/${params.jobOrderId}/pdf`}
      title={`Job Order #${params.jobOrderId}`}
      filename={`job-order-${params.jobOrderId}.pdf`}
    />
  );
};

export default ViewJobOrderPDF;
