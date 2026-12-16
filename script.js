(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const config=window.ICM_CONFIG||{};
const loader=$("#loader"),menu=$("#menu"),nav=$("#nav"),progress=$("#progress");
const hideLoader=()=>loader?.classList.add("hide");
window.addEventListener("load",()=>setTimeout(hideLoader,350),{once:true});
setTimeout(hideLoader,2600);
$("#year").textContent=new Date().getFullYear();
menu?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
$$("nav a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu?.setAttribute("aria-expanded","false");}));
let ticking=false;
const updateScroll=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform="scaleX("+(max>0?scrollY/max:0)+")";ticking=false;};
addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});
updateScroll();
if("IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}),{threshold:.09});$$(".reveal").forEach(el=>observer.observe(el));}else $$(".reveal").forEach(el=>el.classList.add("visible"));
$$("[data-tilt]").forEach(el=>{el.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty("--rx",(-y*3.5)+"deg");el.style.setProperty("--ry",(x*4)+"deg");});el.addEventListener("pointerleave",()=>{el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg");});});
$$(".filters button").forEach(button=>button.addEventListener("click",()=>{$$(".filters button").forEach(b=>b.classList.toggle("active",b===button));const f=button.dataset.filter;$$(".tile").forEach(tile=>{tile.hidden=f!=="all"&&tile.dataset.category!==f;});}));
const lightbox=$("#lightbox"),lightboxImg=$("#lightboxImg"),lightboxText=$("#lightboxText");
$$(".tile").forEach(tile=>tile.addEventListener("click",e=>{e.preventDefault();lightboxImg.src=tile.href;lightboxImg.alt=$("img",tile).alt;lightboxText.textContent=$("b",tile)?.textContent||"";lightbox.showModal();}));
$("#closeLightbox")?.addEventListener("click",()=>lightbox.close());lightbox?.addEventListener("click",e=>{if(e.target===lightbox)lightbox.close();});
const safeUrl=value=>{try{const u=new URL(value,location.href);return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}}
const social=$("#social");Object.entries(config.social||{}).forEach(([name,value])=>{const url=safeUrl(value);if(!url)return;const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=name[0].toUpperCase()+name.slice(1);social.append(a);});
const drive=safeUrl(config.googleDriveFolderUrl);if(drive){const a=$("#driveLink");a.href=drive;a.hidden=false;}\nconst videoDialog=$("#videoDialog"),videoFrame=$("#videoFrame");const closeVideo=()=>{videoDialog?.close();videoFrame?.replaceChildren();};$("#playFilm")?.addEventListener("click",()=>{const url=safeUrl(config.businessVideoUrl);if(!url){location.href="https://wa.me/"+(config.whatsappNumber||"94778123458")+"?text="+encodeURIComponent("Hello ICM Studio, please share your studio introduction film.");return;}const video=document.createElement("video");video.src=url;video.controls=true;video.autoplay=true;video.playsInline=true;video.preload="metadata";videoFrame.replaceChildren(video);videoDialog.showModal();});$("#closeVideo")?.addEventListener("click",closeVideo);videoDialog?.addEventListener("click",e=>{if(e.target===videoDialog)closeVideo();});videoDialog?.addEventListener("close",()=>videoFrame?.replaceChildren());
$("#enquiry")?.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(e.currentTarget),text=["Hello ICM Studio, I'd like to make an enquiry.","Name: "+d.get("name"),"Contact: "+d.get("phone"),"Service: "+d.get("service"),"Details: "+d.get("message")].join("\n");location.href="https://wa.me/"+(config.whatsappNumber||"94778123458")+"?text="+encodeURIComponent(text);});
})();