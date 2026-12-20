import type { Metadata } from "next";
import { PostsView } from "../../_components/PostsView";

export const metadata: Metadata = { title: "My Posts" };

export default function Page() {
  return <PostsView />;
}
