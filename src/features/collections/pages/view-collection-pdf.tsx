import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewCollectionPDF = () => {
  const params = useParams({ from: "/collections_/$collectionId/pdf" });

  return (
    <PdfViewer
      url={`/collections/${params.collectionId}/pdf`}
      title={`Collection #${params.collectionId}`}
      filename={`collection-${params.collectionId}.pdf`}
    />
  );
};

export default ViewCollectionPDF;
