import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewDeliveryPDF = () => {
  const params = useParams({ from: "/deliveries_/$deliveryId/pdf" });

  return (
    <PdfViewer
      url={`/delivery-receipts/${params.deliveryId}/pdf`}
      title={`Delivery Receipt #${params.deliveryId}`}
      filename={`delivery-receipt-${params.deliveryId}.pdf`}
    />
  );
};

export default ViewDeliveryPDF;
