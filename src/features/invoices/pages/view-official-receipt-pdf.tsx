import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewOfficialReceiptPDF = () => {
  const params = useParams({ from: "/invoices_/$invoiceId/official-receipt" });

  return (
    <PdfViewer
      url={`/invoices/${params.invoiceId}/official-receipt/pdf`}
      title={`Official Receipt - Invoice #${params.invoiceId}`}
      filename={`official-receipt-${params.invoiceId}.pdf`}
    />
  );
};

export default ViewOfficialReceiptPDF;
