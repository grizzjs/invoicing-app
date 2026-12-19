import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewInvoicePDF = () => {
  const params = useParams({ from: "/invoices_/$invoiceId/pdf" });

  return (
    <PdfViewer
      url={`/invoices/${params.invoiceId}/pdf`}
      title={`Invoice #${params.invoiceId}`}
      filename={`invoice-${params.invoiceId}.pdf`}
    />
  );
};

export default ViewInvoicePDF;
