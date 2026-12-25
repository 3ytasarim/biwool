import { PageHeader } from "@/components/admin/ui";
import { getKnownTags } from "../data";
import { PostForm } from "../PostForm";

export const metadata = { title: "Yeni yazı" };

export default async function NewPostPage() {
  const knownTags = await getKnownTags();
  return (
    <div>
      <PageHeader title="Yeni yazı" back={{ label: "Blog", href: "/admin/blog" }} />
      <PostForm knownTags={knownTags} />
    </div>
  );
}
