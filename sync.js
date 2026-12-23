(function(){
const K="dieukhac_banthan_v3",M="dk_sync",cfg=window.FB_CONFIG||{};
const raw=Storage.prototype.setItem,put=(k,v)=>raw.call(localStorage,k,v);
const hash=t=>{let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return t.length+":"+h};
const meta=()=>{try{return JSON.parse(localStorage.getItem(M))||{}}catch(e){return{}}};
const start=localStorage.getItem(K);/* đọc trước khi game chạy */
let ref=null,ready=false,frozen=false,timer=0,first=true,bar;
function say(t){if(bar)bar.querySelector("span").textContent=t}
function push(){const v=localStorage.getItem(K);if(!ref||!ready||!v)return;const u=ref.parent.parent.id;
 if(meta().uid===u&&meta().h===hash(v))return;const at=Date.now();say("Đang lưu…");
 ref.set({data:v,at}).then(()=>{put(M,JSON.stringify({uid:u,at,h:hash(v)}));say("Đã đồng bộ ✓")}).catch(e=>say("Chưa lưu được: "+e.code))}
Storage.prototype.setItem=function(k,v){if(frozen&&k===K)return;raw.call(this,k,v);if(k===K){clearTimeout(timer);timer=setTimeout(push,1500)}};
function pull(r,u){frozen=true;put(K,r.data);put(M,JSON.stringify({uid:u,at:r.at,h:hash(r.data)}));location.reload()}
function listen(u){const slow=setTimeout(()=>{if(!ready&&!frozen)say("Chưa tới được máy chủ sau 20 giây. Thử đổi Wi-Fi/4G rồi mở lại.")},20000);
 ref=firebase.firestore().doc("users/"+u+"/save/main");
 ref.onSnapshot({includeMetadataChanges:true},s=>{if(s.metadata.hasPendingWrites||s.metadata.fromCache||frozen)return;
  clearTimeout(slow);const r=s.data(),m=meta(),local=first?start:localStorage.getItem(K);first=false;
  if(r&&!(m.uid===u&&m.at===r.at)){
   const dirty=local&&(m.uid!==u||m.h!==hash(local));
   if(dirty&&local!==r.data&&!confirm("Máy này và tài khoản có hai tiến trình khác nhau.\nOK: lấy bản trên tài khoản.\nHủy: giữ bản trên máy này và ghi đè tài khoản.")){ready=true;push();return}
   return pull(r,u)}
  ready=true;say("Đã đồng bộ ✓");push()},e=>{clearTimeout(slow);say("Lỗi đồng bộ: "+e.code)})}
addEventListener("DOMContentLoaded",()=>{
 bar=document.createElement("div");bar.style.cssText="position:fixed;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:99999;background:#14241c;color:#e8eee9;border:1px solid #5a7a62;border-radius:12px;padding:8px 10px;font:13px sans-serif;display:flex;gap:8px;align-items:center;max-width:92vw;flex-wrap:wrap";
 bar.innerHTML="<span>Đang kết nối…</span>";document.body.append(bar);
 if(!cfg.apiKey||!window.firebase){bar.innerHTML="<span>Chưa bật đồng bộ (thiếu cấu hình hoặc mạng)</span>";return}
 firebase.initializeApp(cfg);const auth=firebase.auth();
 auth.onAuthStateChanged(user=>{
  if(user){bar.innerHTML='<span>Đang đồng bộ…</span><small></small><button>Đổi tài khoản</button>';bar.querySelector("small").textContent=user.email;bar.querySelector("button").onclick=()=>auth.signOut().then(()=>location.reload());listen(user.uid);return}
  bar.innerHTML='<span>Đăng nhập để đồng bộ</span><input type="email" placeholder="Email"><input type="password" placeholder="Mật khẩu (từ 6 ký tự)"><button>Đăng nhập</button><button>Tạo tài khoản</button>';
  const [i,p]=bar.querySelectorAll("input"),[a,b]=bar.querySelectorAll("button");
  const go=f=>auth[f](i.value.trim(),p.value).catch(e=>say("Không được: "+e.code));
  a.onclick=()=>go("signInWithEmailAndPassword");b.onclick=()=>go("createUserWithEmailAndPassword")})});
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js");
})();
