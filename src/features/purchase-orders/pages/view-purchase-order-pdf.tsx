import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewPurchaseOrderPDF = () => {
  const params = useParams({ from: "/purchase-orders_/$purchaseOrderId/pdf" });

  return (
    <PdfViewer
      url={`/purchase-orders/${params.purchaseOrderId}/pdf`}
      title={`Purchase Order #${params.purchaseOrderId}`}
      filename={`purchase-order-${params.purchaseOrderId}.pdf`}
    />
  );
};

export default ViewPurchaseOrderPDF;
