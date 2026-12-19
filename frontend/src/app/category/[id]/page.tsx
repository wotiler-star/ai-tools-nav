import { notFound } from "next/navigation";
import { Suspense } from "react";
import { serverGet } from "@/lib/server-api";
import ToolExplorer from "@/components/ToolExplorer";

export const dynamic = "force-dynamic";

interface CatLite {
  id?: string | number;
  name?: string;
}

// 2026-12-19：此前是纯客户端组件，不存在的分类 id 返回 200 通用页（软 404，index,follow）。
// 改为服务端校验分类存在后再渲染，否则真 404。
export default async function CategoryPage({ params }: { params: { id: string } }) {
  const list = await serverGet<CatLite[]>("/category/list");
  const cat = list?.find((c) => String(c.id) === String(params.id));
  if (!cat) notFound();
  const id = Number(params.id) || 0;
  return (
    <Suspense fallback={null}>
      <ToolExplorer initialCategoryId={id} />
    </Suspense>
  );
}
