import Page from "@/views/NewsletterCreator";
import ProtectedRoute from "@/components/ProtectedRoute";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/admin/newsletter");

export default function Route() {
  return (
    <>
      <JsonLd path="/admin/newsletter" />
      <ProtectedRoute><Page /></ProtectedRoute>
    </>
  );
}
