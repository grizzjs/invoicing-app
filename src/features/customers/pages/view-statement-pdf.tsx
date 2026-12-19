import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewStatementPDF = () => {
  const params = useParams({
    from: "/customers_/$customerId/statements/$period",
  });

  return (
    <PdfViewer
      url={`/customers/${params.customerId}/statements/${params.period}/pdf`}
      title={`Statement of Account - ${params.customerId}`}
      filename={`statement-${params.customerId}-${params.period}.pdf`}
    />
  );
};

export default ViewStatementPDF;
