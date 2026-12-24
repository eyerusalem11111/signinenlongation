const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./vendor-pdf-DK31jO2s.js","./vendor-react-s-SekfQE.js"])))=>i.map(i=>d[i]);
import{a9 as ue}from"./index-De9xynxp.js";import{n as te,f as ae}from"./AdminPortal-BqSurd3C.js";import{e as Re,a as De,b as Ce}from"./AdminPortal-BqSurd3C.js";import"./vendor-react-s-SekfQE.js";import"./vendor-icons-B3Ommkbt.js";import"./vendor-firebase-Onmki9-a.js";import"./DeskContextMenu-k0AzsZ0y.js";import"./adminMultilingualSections-w9IzFaUA.js";import"./qualificationUtils-CsTKzZx_.js";import"./contractAssetHelpers-CEtFXP7v.js";const x="Not specified",pe=w=>w.replace(/[^\w\s-]/g,"").trim().replace(/\s+/g,"-").slice(0,48)||"Record",D=w=>w.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),ee=w=>/[^\x00-\xFF]/.test(w),me=async(w,C,M,s)=>{if(typeof document>"u")return null;try{const t=document.createElement("canvas"),S=t.getContext("2d");if(!S)return null;const n='"Noto Sans Ethiopic", "Segoe UI", Arial, sans-serif';S.font=`${M?"700":"500"} ${C*2.5}px ${n}`;const P=Math.ceil(S.measureText(w).width)+8,f=Math.ceil(C*2.5*1.45);t.width=Math.max(20,P),t.height=Math.max(18,f),S.clearRect(0,0,t.width,t.height),S.font=`${M?"700":"500"} ${C*2.5}px ${n}`,S.fillStyle=s?"#FFFFFF":"#004AAD",S.textBaseline="middle",S.fillText(w,2,t.height/2);const i=t.toDataURL("image/png").split(",")[1],y=atob(i),E=new Uint8Array(y.length);for(let T=0;T<y.length;T++)E[T]=y.charCodeAt(T);return{bytes:E,widthPt:t.width/2.5,heightPt:t.height/2.5}}catch{return null}},$e=async(w,C)=>{const M=Array.isArray(w)?w:[w];if(M.length===0)return!1;const s=M.map((e,a)=>te(e,a)),{PDFDocument:O,StandardFonts:t,rgb:S}=await ue(async()=>{const{PDFDocument:e,StandardFonts:a,rgb:r}=await import("./vendor-pdf-DK31jO2s.js");return{PDFDocument:e,StandardFonts:a,rgb:r}},__vite__mapDeps([0,1]),import.meta.url),n=S(0/255,74/255,173/255),P=S(1,1,1),f=595.28,L=841.89,i=34,y=f-i*2,E=26,T=await O.create(),U=await T.embedFont(t.Helvetica),N=await T.embedFont(t.HelveticaBold),oe=ae(Date.now()),ie=new Date().toISOString().split("T")[0];T.setTitle(s.length===1?`Ador Parent Details - ${s[0].parentFullName}`:`Ador Parent Registration Roster (${s.length} Parents)`),T.setAuthor("Ador Tutorial Center"),T.setSubject("Parent Registration & Tutoring Request Summary");const H=(e,a,r)=>ee(e)?e.length*r*.56:a.widthOfTextAtSize(e,r),z=(e,a,r,l)=>{const h=((e||x).trim()||x).split(/\r?\n/),m=[];for(const u of h){const c=u.split(/\s+/).filter(Boolean);if(c.length===0)continue;let p="";for(const o of c){const d=p?`${p} ${o}`:o;if(H(d,a,r)<=l)p=d;else if(p&&m.push(p),H(o,a,r)>l){let g="";for(const R of o)H(g+R,a,r)<=l?g+=R:(g&&m.push(g),g=R);p=g}else p=o}p&&m.push(p)}return m.length>0?m:[x]},$=async(e,a,r,l,b,h,m=!1,u)=>{const c=String(a??x);if(!ee(c)){e.drawText(c,{x:r,y:l,size:b,font:h?N:U,color:m?P:n});return}const p=await me(c,b,h,m);if(p){const o=await T.embedPng(p.bytes),d=u&&p.widthPt>u?u/p.widthPt:1;e.drawImage(o,{x:r,y:l-2,width:p.widthPt*d,height:p.heightPt*d})}else{const o=c.replace(/[^\x20-\x7E]/g,"").trim()||x;e.drawText(o,{x:r,y:l,size:b,font:h?N:U,color:m?P:n})}},_=async(e,a)=>{const l=L-i,b=l-68;e.drawRectangle({x:i,y:b,width:y,height:68,color:n,borderColor:n,borderWidth:1}),await $(e,"ADOR TUTORIAL CENTER",i+14,l-24,15,!0,!0),await $(e,a,i+14,l-42,9.5,!0,!0),await $(e,"Parent Registration & Tutoring Request Summary",i+14,l-56,8.5,!1,!0);const h="+251912629431 | Info@adortutorial.com",m="www.adortutorial.com",u=`Exported: ${oe}`,c=H(h,N,8.5),p=H(m,U,8.5),o=H(u,U,8);return await $(e,h,f-i-14-c,l-22,8.5,!0,!0),await $(e,m,f-i-14-p,l-36,8.5,!1,!0),await $(e,u,f-i-14-o,l-52,8,!1,!0),b-12},re=async(e,a,r)=>(e.drawRectangle({x:i,y:a-22,width:y,height:22,color:n}),await $(e,r.toUpperCase(),i+10,a-15,9,!0,!0),a-22),Y=e=>{const r=y/2-20,l=y-20;let b=8,h=0;const m=(u,c)=>{if(u.badges&&u.badges.length>0){let o=0,d=1;for(const g of u.badges){const R=H(g,N,8)+14;o+R>c&&o>0&&(d++,o=0),o+=R+6}return 14+d*19+4}return 13+z(u.value,N,9,c).length*12+5};for(;h<e.length;){const u=e[h];if(u.fullWidth)b+=m(u,l)+4,h+=1;else{const c=h+1<e.length&&!e[h+1].fullWidth?e[h+1]:null,p=m(u,r),o=c?m(c,r):0;b+=Math.max(p,o)+4,h+=c?2:1}}return b},le=async(e,a,r,l)=>{const b=await re(e,a,r),h=Y(l),m=b-h;e.drawRectangle({x:i,y:m,width:y,height:h,color:P,borderColor:n,borderWidth:1});const u=10,c=y/2-u*2,p=y-u*2,o=i+y/2;let d=b-6,g=0;const R=async(A,F,v,k)=>{if(await $(e,A.label.toUpperCase(),F,v-9,7.5,!1,!1,k),A.badges&&A.badges.length>0){let W=F,V=v-26,Q=1;for(const X of A.badges){const q=H(X,N,8)+14;W+q>F+k&&W>F&&(Q++,W=F,V-=19),e.drawRectangle({x:W,y:V,width:q,height:15,color:n}),await $(e,X,W+7,V+4.5,8,!0,!0,q-10),W+=q+6}return 14+Q*19+4}const I=z(A.value,N,9,k);let j=v-21;for(const W of I)await $(e,W,F,j,9,!0,!1,k),j-=12;return 13+I.length*12+5};for(;g<l.length;){const A=l[g];if(A.fullWidth){const F=await R(A,i+u,d,p);d-=F,g+=1,g<l.length&&(e.drawLine({start:{x:i+8,y:d+1},end:{x:f-i-8,y:d+1},thickness:.5,color:n}),d-=4)}else{const F=g+1<l.length&&!l[g+1].fullWidth?l[g+1]:null,v=d,k=await R(A,i+u,v,c),I=F?await R(F,o+u,v,c):0,j=Math.max(k,I);F&&e.drawLine({start:{x:o,y:v},end:{x:o,y:v-j+4},thickness:.5,color:n}),d-=j,g+=F?2:1,g<l.length&&(e.drawLine({start:{x:i+8,y:d+1},end:{x:f-i-8,y:d+1},thickness:.5,color:n}),d-=4)}}return m-10},ne=async e=>{let a=T.addPage([f,L]),r=await _(a,`Parent Record: ${e.parentFullName} (${e.id})`);const l=44;a.drawRectangle({x:i,y:r-l,width:y,height:l,color:P,borderColor:n,borderWidth:1.5}),await $(a,e.parentFullName,i+12,r-18,12,!0,!1,310),await $(a,`ID: ${e.id}  |  Student: ${e.studentFullName}  |  Registered: ${e.registrationTimestamp}`,i+12,r-34,8,!1,!1,360);const b=Math.max(88,H(e.statusLabel,N,8)+18);a.drawRectangle({x:f-i-10-b,y:r-22,width:b,height:15,color:e.isApproved?n:P,borderColor:n,borderWidth:1}),await $(a,e.statusLabel,f-i-10-b+9,r-17,7.5,!0,e.isApproved);const h=e.deliveryMode,m=Math.min(180,Math.max(88,H(h,N,7.5)+14));a.drawRectangle({x:f-i-10-m,y:r-40,width:m,height:14,color:P,borderColor:n,borderWidth:.8}),await $(a,h,f-i-10-m+7,r-35.5,7.5,!0,!1,m-10),r-=l+10;const u=[{title:"1. Parent & Contact Information",items:[{label:"Parent Full Name",value:e.parentFullName},{label:"Registration ID",value:e.id},{label:"Primary Phone Number",value:e.phoneNumber1},{label:"Secondary Phone Number",value:e.phoneNumber2},{label:"Email Address",value:e.email},{label:"Telegram Username",value:e.telegramUsername},{label:"City & Sub-City",value:e.city!==x||e.subcity!==x?`${e.city}, ${e.subcity}`:x},{label:"Specific Area & Landmark",value:e.specificArea!==x||e.landmark!==x?`${e.specificArea}${e.landmark!==x?` (Near ${e.landmark})`:""}`:x},{label:"Registration Date & Time",value:e.registrationTimestamp},{label:"Current Status",value:e.statusLabel}]},{title:"2. Student & Academic Requirements",items:[{label:"Student Full Name(s)",value:e.studentFullName},{label:"Grade Level",value:e.gradeLevel},{label:"Current School",value:e.currentSchool},{label:"Tutoring Mode",value:e.deliveryMode},{label:"Requested Subjects",value:e.requestedSubjects,fullWidth:!0},{label:"Curriculum & Track Specifications",value:e.curriculumDetails,fullWidth:!0},{label:"Subscribed Programs / Services",value:e.programsSubscribed,fullWidth:!0},...e.specialNeeds!==x?[{label:"Special Needs & Accessibility Support",value:e.specialNeeds,fullWidth:!0}]:[],...e.customLanguageOrService!==x?[{label:"Custom Language / Unlisted Service Request",value:e.customLanguageOrService,fullWidth:!0}]:[]]},{title:"3. Schedule Time & Preferred Contact Methods",items:[{label:"Preferred Contact Methods",value:e.preferredContactMethodsDisplay,badges:e.preferredContactMethods.length>0?e.preferredContactMethods:void 0},{label:"Available Communication Time",value:e.availableCommunicationTime},{label:"Preferred Tutoring Days",value:e.preferredDays},{label:"Preferred Time Slots",value:e.preferredTimeSlots},{label:"Session Hours / Daily Duration",value:e.sessionHours},{label:"Preferred Start Date & Commitment",value:e.startDate!==x?`${e.startDate} (${e.yearlyCommitment})`:e.yearlyCommitment}]},{title:"4. Payment Verification & Additional Notes",items:[{label:"Payment Method",value:e.paymentMethod},{label:"Transaction Reference",value:e.transactionReference},{label:"Additional Notes",value:e.additionalNotes,fullWidth:!0}]}];for(const c of u){const p=22+Y(c.items)+12;r-p<E+18&&(a=T.addPage([f,L]),r=await _(a,`Parent Record (Cont.): ${e.parentFullName} (${e.id})`)),r=await le(a,r,c.title,c.items)}};if(s.length>1){let e=T.addPage([f,L]),a=await _(e,`Parent Registration Roster (${s.length} Records)`);const r=s.filter(o=>o.isApproved).length,l=s.filter(o=>o.isDeclined).length,b=s.length-r-l,h=30,m=y/4,u=[{label:"TOTAL REGISTERED",val:String(s.length),filled:!0},{label:"APPROVED",val:String(r),filled:!0},{label:"PENDING REVIEW",val:String(b),filled:!1},{label:"DECLINED",val:String(l),filled:!1}];for(let o=0;o<u.length;o++){const d=u[o],g=i+o*m;e.drawRectangle({x:g,y:a-h,width:m-(o<3?4:0),height:h,color:d.filled?n:P,borderColor:n,borderWidth:1}),await $(e,d.label,g+8,a-11,7,!0,d.filled),await $(e,d.val,g+8,a-24,11,!0,d.filled)}a-=h+10;const c=[{label:"ID",width:42},{label:"Parent & Student",width:105},{label:"Contact & Methods",width:112},{label:"Grade, Mode & Subjects",width:112},{label:"Schedule Time",width:92},{label:"Status",width:y-463}],p=async(o,d)=>{o.drawRectangle({x:i,y:d-22,width:y,height:22,color:n});let R=i;for(const A of c)await $(o,A.label,R+5,d-14.5,7.5,!0,!0,A.width-8),R+=A.width;return d-22};a=await p(e,a);for(const o of s){const g=[o.id,`${o.parentFullName}
Student: ${o.studentFullName}`,`${o.phoneNumber1}
Methods: ${o.preferredContactMethodsDisplay}`,`${o.gradeLevel} | ${o.deliveryMode}
${o.requestedSubjects}`,`${o.preferredDays}
${o.preferredTimeSlots} (${o.sessionHours})`,o.statusLabel].map((v,k)=>z(v,k===0?N:U,7.5,c[k].width-10)),R=Math.max(...g.map(v=>v.length)),A=Math.max(26,R*10+10);a-A<E+20&&(e=T.addPage([f,L]),a=await _(e,`Parent Registration Roster (Continued — ${s.length} Records)`),a=await p(e,a)),e.drawRectangle({x:i,y:a-A,width:y,height:A,color:P,borderColor:n,borderWidth:.75});let F=i;for(let v=0;v<c.length;v++){v>0&&e.drawLine({start:{x:F,y:a},end:{x:F,y:a-A},thickness:.5,color:n});let k=a-12;for(const I of g[v])await $(e,I,F+5,k,7.5,v===0||v===5,!1,c[v].width-10),k-=10;F+=c[v].width}a-=A}}for(const e of s)await ne(e);const K=T.getPages(),Z=K.length;for(let e=0;e<Z;e++){const a=K[e];a.drawLine({start:{x:i,y:E+12},end:{x:f-i,y:E+12},thickness:.8,color:n});const r="Ador Tutorial & Educational Support Portal  •  Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder",l=`Page ${e+1} of ${Z}`;a.drawText(r,{x:i,y:E,size:7.5,font:U,color:n});const b=N.widthOfTextAtSize(l,8);a.drawText(l,{x:f-i-b,y:E,size:8,font:N,color:n})}const se=await T.save(),de=s.length===1?`Ador-Parent-Details-${pe(s[0].parentFullName)}.pdf`:`Ador-Parent-Details-Roster-${ie}.pdf`,G=((C==null?void 0:C.fileName)||de).replace(/[^a-zA-Z0-9._-]/g,"-"),ce=new Blob([new Uint8Array(se)],{type:"application/pdf"}),J=URL.createObjectURL(ce),B=document.createElement("a");return B.href=J,B.download=G.toLowerCase().endsWith(".pdf")?G:`${G}.pdf`,document.body.appendChild(B),B.click(),document.body.removeChild(B),setTimeout(()=>URL.revokeObjectURL(J),6e4),!0},he=w=>{const M=(Array.isArray(w)?w:[w]).map((t,S)=>te(t,S)),s=ae(Date.now());return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Ador Tutorial Center — Parent Registration &amp; Tutoring Request Summary</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 12px;
    background: #FFFFFF;
    color: #004AAD;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .parent-record-card {
    max-width: 780px;
    margin: 0 auto 24px auto;
    border: 2px solid #004AAD;
    background: #FFFFFF;
    padding: 16px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .doc-header {
    background: #004AAD;
    color: #FFFFFF;
    padding: 14px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
  }
  .brand-name { font-size: 16px; font-weight: 900; letter-spacing: 0.4px; }
  .report-title { font-size: 11px; font-weight: 700; margin-top: 2px; }
  .header-meta { text-align: right; font-size: 10px; line-height: 1.45; }
  .identity-strip {
    border: 1.5px solid #004AAD;
    padding: 10px 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }
  .identity-name { font-size: 14px; font-weight: 900; }
  .identity-sub { font-size: 11px; margin-top: 3px; }
  .identity-badges { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
  .badge {
    display: inline-block;
    padding: 3px 9px;
    font-size: 10px;
    font-weight: 800;
    border: 1px solid #004AAD;
    border-radius: 4px;
  }
  .badge-filled { background: #004AAD; color: #FFFFFF; }
  .badge-outline { background: #FFFFFF; color: #004AAD; }
  .badges-wrap { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
  .sec-bar {
    background: #004AAD;
    color: #FFFFFF;
    padding: 6px 10px;
    font-size: 10.5px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 10px;
  }
  .sec-box { border: 1px solid #004AAD; border-top: none; }
  .kv-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-bottom: 1px solid #004AAD;
  }
  .kv-grid:last-child, .kv-full:last-child { border-bottom: none; }
  .kv-cell { padding: 8px 10px; }
  .kv-cell:first-child { border-right: 1px solid #004AAD; }
  .kv-full { padding: 8px 10px; border-bottom: 1px solid #004AAD; }
  .kv-label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
  .kv-val { font-size: 11px; font-weight: 800; margin-top: 3px; word-break: break-word; }
  .doc-footer {
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid #004AAD;
    font-size: 9.5px;
    font-weight: 700;
    text-align: center;
  }
</style>
</head>
<body>${M.map(t=>{const S=t.preferredContactMethods.length>0?t.preferredContactMethods.map(f=>`<span class="badge badge-filled">${D(f)}</span>`).join(" "):`<span class="val-muted">${x}</span>`,n=(f,L,i,y)=>`
        <div class="kv-grid">
          <div class="kv-cell"><div class="kv-label">${D(f)}</div><div class="kv-val">${D(L)}</div></div>
          <div class="kv-cell"><div class="kv-label">${D(i)}</div><div class="kv-val">${D(y)}</div></div>
        </div>`,P=(f,L)=>`
        <div class="kv-full"><div class="kv-label">${D(f)}</div><div class="kv-val">${D(L)}</div></div>`;return`
      <section class="parent-record-card">
        <header class="doc-header">
          <div>
            <div class="brand-name">ADOR TUTORIAL CENTER</div>
            <div class="report-title">Parent Registration &amp; Tutoring Request Summary</div>
          </div>
          <div class="header-meta">
            <div><strong>+251912629431</strong> &bull; Info@adortutorial.com</div>
            <div>www.adortutorial.com</div>
            <div>Exported: ${D(s)}</div>
          </div>
        </header>

        <div class="identity-strip">
          <div>
            <div class="identity-name">${D(t.parentFullName)} <span class="badge badge-filled">${D(t.id)}</span></div>
            <div class="identity-sub">Student: <strong>${D(t.studentFullName)}</strong> &bull; Registered: ${D(t.registrationTimestamp)}</div>
          </div>
          <div class="identity-badges">
            <span class="badge ${t.isApproved?"badge-filled":"badge-outline"}">${D(t.statusLabel)}</span>
            <span class="badge badge-outline">${D(t.deliveryMode)}</span>
          </div>
        </div>

        <div class="sec-bar">1. Parent &amp; Contact Information</div>
        <div class="sec-box">
          ${n("Parent Full Name",t.parentFullName,"Registration ID",t.id)}
          ${n("Primary Phone",t.phoneNumber1,"Secondary Phone",t.phoneNumber2)}
          ${n("Email Address",t.email,"Telegram Username",t.telegramUsername)}
          ${n("City & Sub-City",`${t.city}, ${t.subcity}`,"Specific Area & Landmark",`${t.specificArea}${t.landmark!==x?` (Near ${t.landmark})`:""}`)}
          ${n("Registration Date & Time",t.registrationTimestamp,"Current Status",t.statusLabel)}
        </div>

        <div class="sec-bar">2. Student &amp; Academic Requirements</div>
        <div class="sec-box">
          ${n("Student Full Name(s)",t.studentFullName,"Grade Level",t.gradeLevel)}
          ${n("Current School",t.currentSchool,"Tutoring Mode",t.deliveryMode)}
          ${P("Requested Subjects",t.requestedSubjects)}
          ${P("Curriculum & Track Specifications",t.curriculumDetails)}
          ${P("Subscribed Programs / Services",t.programsSubscribed)}
          ${t.specialNeeds!==x?P("Special Needs & Accessibility Support",t.specialNeeds):""}
          ${t.customLanguageOrService!==x?P("Custom Language / Unlisted Service",t.customLanguageOrService):""}
        </div>

        <div class="sec-bar">3. Schedule Time &amp; Preferred Contact Methods</div>
        <div class="sec-box">
          <div class="kv-grid">
            <div class="kv-cell">
              <div class="kv-label">Preferred Contact Methods</div>
              <div class="badges-wrap">${S}</div>
            </div>
            <div class="kv-cell">
              <div class="kv-label">Available Communication Time</div>
              <div class="kv-val">${D(t.availableCommunicationTime)}</div>
            </div>
          </div>
          ${n("Preferred Tutoring Days",t.preferredDays,"Preferred Time Slots",t.preferredTimeSlots)}
          ${n("Session Hours / Daily Duration",t.sessionHours,"Preferred Start Date & Commitment",t.startDate!==x?`${t.startDate} (${t.yearlyCommitment})`:t.yearlyCommitment)}
        </div>

        <div class="sec-bar">4. Payment Verification &amp; Additional Notes</div>
        <div class="sec-box">
          ${n("Payment Method",t.paymentMethod,"Transaction Reference",t.transactionReference)}
          ${P("Additional Notes",t.additionalNotes)}
        </div>

        <footer class="doc-footer">
          Ador Tutorial &amp; Educational Support Portal &bull; Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder
        </footer>
      </section>`}).join("")}</body>
</html>`},Fe=w=>{if(typeof document>"u")return!1;const C=Array.isArray(w)?w:[w];if(C.length===0)return!1;const M=he(C),s=document.createElement("iframe");s.style.position="fixed",s.style.right="0",s.style.bottom="0",s.style.width="0",s.style.height="0",s.style.border="0",s.setAttribute("aria-hidden","true"),document.body.appendChild(s);const O=()=>{setTimeout(()=>{s.parentNode&&s.parentNode.removeChild(s)},1500)};return s.onload=()=>{var t,S;try{(t=s.contentWindow)==null||t.focus(),(S=s.contentWindow)==null||S.print()}catch{}O()},s.srcdoc=M,!0};export{he as buildParentDetailsPrintableHtml,$e as downloadParentDetailsPdf,D as escapeHtml,Re as extractPreferredContactMethods,De as formatReadableDeliveryMode,Ce as formatReadableStatus,ae as formatReadableTimestamp,te as normalizeParentExportRecord,Fe as printParentDetailsReport};
