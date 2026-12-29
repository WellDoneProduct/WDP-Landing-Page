import { SiteHeader } from '@/components/editorial/SiteChrome';
import { pageMetadata } from '@/lib/seo';
import styles from './privacy.module.css';

export const metadata = pageMetadata('개인정보처리방침 | 웰던프로덕트', '웰던프로덕트의 개인정보 처리 및 웹사이트 이용 분석 설정을 안내합니다.', '/privacy');

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.policy}>
        <h1>개인정보처리방침</h1>
        <p>주식회사 웰던프로덕트의 공개 웹사이트에서 상담 신청과 뉴스레터를 이용할 때 처리하는 정보 및 분석 설정을 안내합니다.</p>
        <section>
          <h2>프로젝트 상담</h2>
          <p>상담 신청 접수, 견적 안내 및 문의 응대를 위해 회사명, 이름, 직함, 이메일, 연락처를 수집합니다. 문의 사업영역, 프로젝트 설명, 희망 기간과 견적은 선택 입력 항목입니다.</p>
          <p>상담 경로와 콘텐츠별 문의 현황을 파악하기 위해 분석이 켜져 있으면 현재 방문의 유입 채널과 처음 및 마지막으로 열어 본 블로그 글의 경로를 상담 정보와 함께 1년간 보관합니다. 아래에서 분석 수집을 거부하면 이후 신청 시 이 정보가 저장되지 않으며 상담 신청에는 영향이 없습니다.</p>
          <p>상담 정보는 수집·이용 동의일부터 1년간 보유합니다. 관계 법령에 따라 보관이 필요한 정보는 해당 기간에 한해 보관합니다. 필수 정보 수집에 동의하지 않으면 상담 신청이 제한될 수 있습니다.</p>
        </section>
        <section>
          <h2>뉴스레터 및 마케팅 정보</h2>
          <p>뉴스레터는 신청한 이메일 주소로 발송합니다. 상담 신청 시 마케팅 활용에 동의하면 담당자명, 회사명, 이메일을 뉴스레터, 서비스 소식 및 이벤트 안내에 활용합니다. 상담에서 받은 마케팅 동의는 동의일부터 2년 또는 수신 동의 철회 시까지 적용합니다.</p>
          <p>마케팅 동의는 선택 사항입니다. 이메일의 수신거부 링크 또는 문의처를 통해 철회할 수 있습니다.</p>
        </section>
        <section>
          <h2>웹사이트 이용 분석</h2>
          <p>분석 기능이 켜진 경우 Google Analytics와 Mixpanel에서 공개 페이지 조회, 유입 채널과 등록된 캠페인, 상담 진행 단계 및 임시 방문 식별값을 집계합니다. 이름, 이메일, 전화번호, 문의 내용, 회원 식별번호 및 상담 접수번호는 분석 도구에 전송하지 않습니다.</p>
          <div className={styles.controls} data-analytics-privacy>
            <h3>분석 수집 설정</h3>
            <p role="status" aria-live="polite">현재 분석 수집 상태를 확인하고 있습니다.</p>
            <button type="button" disabled>분석 수집 거부</button>
            <p>선택은 이 브라우저와 사이트에 적용됩니다. 브라우저 저장 정보를 삭제하거나 다른 브라우저·기기를 이용하면 다시 설정해야 할 수 있습니다. 거부해도 상담 신청과 기본 사이트 이용에 영향이 없습니다.</p>
          </div>
        </section>
        <section>
          <h2>개인정보 관련 문의</h2>
          <p>개인정보 열람, 정정, 삭제, 처리정지나 수신 동의 철회는 <a href="mailto:garry@welldoneproduct.com">garry@welldoneproduct.com</a>으로 요청하실 수 있습니다.</p>
        </section>
      </main>
    </>
  );
}
