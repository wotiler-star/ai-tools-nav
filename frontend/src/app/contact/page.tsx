import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "联系我们",
  description: `${SITE.name} 联系方式：商务合作、内容纠错、侵权投诉与隐私相关事宜。`,
  alternates: { canonical: "/contact" }
};

export default function ContactPage() {
  return (
    <LegalPage
      title="联系我们"
      intro="我们重视每一条反馈。为便于快速处理，请按下述事由选择邮件标题，并附上具体页面链接与截图。"
      updated="2026-12-06"
      sections={[
        {
          heading: "一、联系邮箱",
          paragraphs: [
            "统一联系邮箱：bd@toolly.cc",
            "请在邮件标题中注明事由，例如「内容纠错」「侵权投诉」「商务合作」「账号与隐私」，我们会在 3 个工作日内回复。"
          ]
        },
        {
          heading: "二、内容纠错",
          bullets: [
            "工具信息有误（名称、官网地址、简介、分类标签等）；",
            "链接失效、页面报错或内容无法访问；",
            "希望补充或更新某个工具的功能、价格与适用场景。"
          ],
          paragraphs: ["请附上页面链接与需要更正的具体内容，我们会核对后更新。"]
        },
        {
          heading: "三、侵权与内容下架",
          paragraphs: [
            "若你认为本站展示的内容侵犯了你的合法权益，请提供：权利证明（如著作权登记、商标注册证或授权文件）、涉事页面链接、具体侵权说明，以及你的联系方式。",
            "我们在核实后会尽快删除、修改或补充来源标注。对恶意投诉，我们保留追究责任的权利。"
          ]
        },
        {
          heading: "四、商务合作",
          paragraphs: [
            "工具收录、栏目合作、内容共创等事宜请发送邮件至同一邮箱，标题注明「商务合作」，并简要说明合作形式、目标与时间安排。",
            "本站不接受与内容质量无关的付费排名；所有商业合作内容会明确标注。"
          ]
        },
        {
          heading: "五、账号与隐私",
          paragraphs: [
            "账号无法登录、需要注销账号，或希望查询、更正、删除个人信息，请使用注册邮箱发送邮件，标题注明「账号与隐私」。为保障账号安全，我们可能需要你完成身份核验。"
          ]
        }
      ]}
    />
  );
}
