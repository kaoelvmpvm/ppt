/* 八節課網頁簡報共用控制：按鍵、投影筆、講者備忘、總覽及返回選單 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const slides=Array.from(document.querySelectorAll("#frame .slide"));
const notes=Array.from(document.querySelectorAll('script[type="application/json"][data-notes]')).map(s=>JSON.parse(s.textContent))[0]||[];
let index=0;
function resize(){document.documentElement.style.setProperty("--scale",Math.min(window.innerWidth/1600,window.innerHeight/900))}
function go(target){
 index=Math.min(slides.length-1,Math.max(0,target));
 slides.forEach((slide,i)=>{slide.classList.toggle("active",i===index);slide.setAttribute("aria-hidden",String(i!==index))});
 $("counter").textContent=(index+1)+" / "+slides.length;
 $("prev").disabled=index===0;$("next").disabled=index===slides.length-1;
 $("progress").style.width=((index+1)/slides.length*100)+"%";
 $("notesText").textContent=notes[index]||"";
 try{history.replaceState(null,"","#"+(index+1))}catch(e){}
 document.title=(index+1)+"/"+slides.length+"｜"+document.body.dataset.title;
}
slides.forEach((slide,i)=>{
 const footer=document.createElement("footer");footer.className="slide-footer";
 const a=document.createElement("span");a.textContent="一片衛生棉的校園旅行｜板橋國中";
 const b=document.createElement("strong");b.textContent=String(i+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
 footer.append(a,b);slide.append(footer);
 const btn=document.createElement("button");
 btn.type="button";btn.textContent=String(i+1).padStart(2,"0")+"　"+(slide.dataset.title||"投影片");
 btn.addEventListener("click",()=>{go(i);$("overview").close()});
 $("overviewList").append(btn);
});
$("prev").addEventListener("click",()=>go(index-1));
$("next").addEventListener("click",()=>go(index+1));
$("fullscreen").addEventListener("click",()=>{
 if(document.fullscreenElement){document.exitFullscreen?.()}else{document.documentElement.requestFullscreen?.().catch(()=>{})}
});
function menuClose(){$("moreMenu").hidden=true;$("moreBtn").setAttribute("aria-expanded","false")}
$("moreBtn").addEventListener("click",e=>{e.stopPropagation();const open=$("moreMenu").hidden;$("moreMenu").hidden=!open;$("moreBtn").setAttribute("aria-expanded",String(open))});
document.addEventListener("pointerdown",e=>{if(!$("controls").contains(e.target))menuClose()});
$("overviewBtn").addEventListener("click",()=>{menuClose();$("overview").showModal()});
$("overviewClose").addEventListener("click",()=>$("overview").close());
$("notesBtn").addEventListener("click",()=>{menuClose();$("notes").hidden=!$("notes").hidden});
$("printBtn").addEventListener("click",()=>{menuClose();window.print()});
window.addEventListener("keydown",e=>{
 if(e.key==="Escape"){menuClose();return}
 if(document.querySelector("dialog[open]")||e.target.closest("input,textarea,select"))return;
 if(e.target.closest("button,a")&&["Enter"," "].includes(e.key))return;
 const k=e.key.toLowerCase();
 if(["arrowright","arrowdown","pagedown"," ","enter"].includes(k)){e.preventDefault();go(index+1)}
 else if(["arrowleft","arrowup","pageup","backspace"].includes(k)){e.preventDefault();go(index-1)}
 else if(k==="home")go(0);
 else if(k==="end")go(slides.length-1);
 else if(k==="f")$("fullscreen").click();
 else if(k==="n")$("notes").hidden=!$("notes").hidden;
 else if(k==="o")$("overview").showModal();
});
window.addEventListener("resize",resize);
resize();go((Number(location.hash.slice(1))||1)-1);
})();