import EnglishWorkbenchPage from "../page";
import { VIEW_SEGMENTS } from "@/lib/english-workbench-url";

/** 静态导出需要为每个视图子路由预生成 index.html，刷新才不会 404 */
export function generateStaticParams() {
  return VIEW_SEGMENTS.map((view) => ({ view }));
}

export default async function WorkbenchViewPage({
  params,
}: {
  params: Promise<{ view: string }>;
}) {
  const { view } = await params;
  return <EnglishWorkbenchPage segment={view} />;
}
