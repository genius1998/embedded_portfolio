"use client";

import { useEffect, useState } from "react";
import { setVisitLogOff, visitLogOff } from "@/lib/visit-log";

export function VisitNotice({ email }: { email?: string }) {
  const [off, setOff] = useState(false);
  useEffect(() => setOff(visitLogOff()), []);
  const toggle = () => { setVisitLogOff(!off); setOff(!off); };
  return <section className="text-page"><p className="eyebrow">PRIVACY</p><h2>방문 기록 안내</h2>
    <p className="page-intro">어떤 내용이 읽히는지 알고 포트폴리오를 고치기 위해 방문 기록을 남깁니다.</p>
    <dl className="visit-notice">
      <div><dt>남기는 것</dt><dd>IP 주소와 그로 추정한 지역·통신사, 접속 시각, 브라우저 종류, 들어온 경로, 본 화면과 머문 시간, 누른 링크와 버튼</dd></div>
      <div><dt>쓰는 곳</dt><dd>포트폴리오 개선과 방문 통계 확인에만 쓰고, 운영자 본인만 봅니다.</dd></div>
      <div><dt>보관</dt><dd>Cloudflare의 서버(해외 포함)에 저장하고 90일이 지나면 자동으로 지웁니다.</dd></div>
      {email && <div><dt>삭제 요청</dt><dd><a href={`mailto:${email}`}>{email}</a>로 알려 주시면 지웁니다.</dd></div>}
    </dl>
    <p><button type="button" className="visit-toggle" data-visit-log-off aria-pressed={off} onClick={toggle}>{off ? "이 브라우저의 기록 다시 켜기" : "이 브라우저에서 기록 끄기"}</button></p>
    <p role="status">{off ? "이 브라우저에서는 방문 기록을 남기지 않습니다." : ""}</p>
  </section>;
}
