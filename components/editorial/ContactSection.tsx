import Script from "next/script";
import { contactMarkup } from "@/lib/home-markup";
import { consultationStart } from "@/app/home-content";

const blogIntro = `<h2 data-analytics-form-view="consultation">우리 회사 프로젝트,<br>어디서부터 시작할까요?</h2>
  <p class="cta-sub">기획서 없이도 30분 무료 상담에서<br>필요한 기능과 예상 개발 기간·비용을 함께 검토합니다.</p>`;

// Keep the same form IDs and handlers for validation, attribution and submission.
const blogContact = contactMarkup
  .replace(
    /<h2 data-analytics-form-view[\s\S]*?<form[^>]*>/,
    () => blogIntro + consultationStart,
  )
  .replace('id="agree" required checked', 'id="agree" required')
  .replace(
    "문의 사업영역, 프로젝트 설명",
    "문의 사업영역, 상담 관심사, 프로젝트 설명",
  )
  .replace(
    "어떤 프로젝트를 고민 중이신지 간략히 적어주세요.",
    "예) 거래처마다 다른 주문서를 ERP에 자동으로 입력할 수 있을까요?",
  )
  .replace("상담 신청하기", "30분 무료 상담 신청하기")
  .replace("영업일 1일 내 담당자가 연락드립니다.", "")
  .replace(/id="(company|name|position|email|phone)"/g, (_, key: string) => {
    const hints: Record<string, string> = {
      company: "organization",
      name: "name",
      position: "organization-title",
      email: "email",
      phone: "tel",
    };
    return `id="${key}" autocomplete="${hints[key]}" aria-describedby="err-${key}"`;
  });

export default function ContactSection({ blog = false }: { blog?: boolean }) {
  return (
    <>
      <link rel="stylesheet" href="/contact-form.css" />
      {blog && <link rel="stylesheet" href="/reading.css" />}
      <div
        className={
          blog ? "editorial-contact blog-contact" : "editorial-contact"
        }
        dangerouslySetInnerHTML={{ __html: blog ? blogContact : contactMarkup }}
      />
      <Script src="/contact-form.js" strategy="afterInteractive" />
    </>
  );
}
