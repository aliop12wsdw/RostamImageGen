// Rostam.js — Yellow Glassmorphic UI + Timer
const API_KEY = "94edc3b93a86304a03a8ba3dd51d6b4b360e71375d942398ae96e7cbd0f458345b159c790c192e8dbc82df2d6790941c";
const ENDPOINT = "https://clipdrop-api.co/text-to-image/v1";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("gen-form");
  const promptInput = document.getElementById("prompt");
  const status = document.getElementById("status");
  const creditsSpan = document.getElementById("credits");
  const lastError = document.getElementById("last-error");
  const gallery = document.getElementById("gallery");
  const clearBtn = document.getElementById("clear");

  function addCard(dataUrl, meta){
    const card = document.createElement("div");
    card.className="card";
    const img = document.createElement("img");
    img.src=dataUrl;
    const metaRow=document.createElement("div");
    metaRow.className="meta-row";
    const info=document.createElement("div");
    info.innerHTML=`توضیح: ${escapeHtml(meta.prompt)} — زمان: <strong>${meta.timeMs}ms</strong>`;
    const actions=document.createElement("div");
    actions.className="actions";
    const dl=document.createElement("button");
    dl.className="action-btn"; dl.textContent="دانلود";
    dl.onclick=()=>{const a=document.createElement("a"); a.href=dataUrl; a.download=`rostam_${Date.now()}.png`; a.click();}
    const open=document.createElement("button");
    open.className="action-btn"; open.textContent="باز کردن";
    open.onclick=()=>window.open(dataUrl,"_blank");
    actions.appendChild(dl); actions.appendChild(open);
    metaRow.appendChild(info); metaRow.appendChild(actions);
    card.appendChild(img); card.appendChild(metaRow);
    gallery.prepend(card);
  }

  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));}
  function blobToDataURL(blob){return new Promise(res=>{const r=new FileReader(); r.onload=()=>res(r.result); r.readAsDataURL(blob);});}

  form.addEventListener("submit", async e=>{
    e.preventDefault();
    const prompt = promptInput.value.trim();
    if(!prompt){alert("لطفاً یک توضیح وارد کنید."); return;}
    status.textContent="در حال ایجاد تصویر...";
    lastError.textContent="—";

    const formData=new FormData();
    formData.append("prompt",prompt);

    try{
      const t0 = performance.now();
      const res = await fetch(ENDPOINT,{method:"POST",headers:{"x-api-key":API_KEY},body:formData});
      const t1 = performance.now();
      if(!res.ok){let errText=await res.text().catch(()=>null); try{errText=JSON.parse(errText);}catch{} lastError.textContent=errText?.error||`کد ${res.status}`; status.textContent="خطا در تولید تصویر"; return;}
      const blob=await res.blob();
      const remaining=res.headers.get("x-remaining-credits");
      if(remaining!==null) creditsSpan.textContent=remaining;
      const dataUrl=await blobToDataURL(blob);
      const t2=performance.now();
      addCard(dataUrl,{prompt:prompt,timeMs:Math.round(t2-t0)});
      status.textContent=`ساخته شد — زمان کل: ${Math.round(t2-t0)}ms`;
    }catch(err){console.error(err); lastError.textContent=err.message||String(err); status.textContent="خطا در شبکه یا پردازش.";}
  });

  clearBtn.addEventListener("click",()=>{gallery.innerHTML=""; status.textContent="پیش‌نمایش‌ها پاک شدند."});
});
