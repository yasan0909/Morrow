window.__morrowAppLoaded=true;
const cfg=window.MORROW_CONFIG||{};
let db=null,clientInit=null;
async function initClient(){
 if(clientInit)return clientInit;
 clientInit=(async()=>{
  if(!cfg.supabaseUrl?.startsWith("https://")||!cfg.supabaseAnonKey||cfg.supabaseUrl.includes("YOUR_"))throw new Error("Supabase settings are missing.");
  let mod;
  try{mod=await import("https://esm.sh/@supabase/supabase-js@2");}
  catch(first){try{mod=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");}
   catch(second){throw new Error("کتابخانه اتصال بارگذاری نشد. اینترنت یا دسترسی به CDN را بررسی کن.");}}
  db=mod.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  return db;
 })();
 return clientInit;
}
function withTimeout(promise,label,ms=12000){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+" timed out. Check your connection and try again.")),ms)})]).finally(()=>clearTimeout(timer))}
function setBootStage(label){const p=$("#app .boot p");if(p)p.textContent=label}
function bootError(err){
 console.error("Morrow startup error:",err);
 const msg=String(err?.message||err||"Unknown startup error");
 const app=$("#app");if(!app)return;
 app.innerHTML='<main class="boot-error"><div class="boot-error-card"><b class="mark">M</b><h2>Morrow could not start</h2><p>'+esc(msg)+'</p><button id="retry-boot" class="primary">Try again</button><small>اگر مشکل ادامه داشت، اتصال اینترنت یا وضعیت Supabase را بررسی کن.</small></div></main>';
 $("#retry-boot").onclick=()=>{clientInit=null;db=null;app.innerHTML='<section class="boot"><div class="brand-mark">M</div><div class="loader"></div><p>Preparing your space</p></section>';boot().catch(bootError)};
}
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={session:null,me:null,room:null,messages:[],people:[],channel:null};
const check='<svg class="verified" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.7 14.5 3l2.8-.1 1.1 2.6 2.4 1.4-.5 2.8 1 2.6-1.9 2.1-.5 2.8-2.7.7-2 2-2.7-.9-2.7.9-2-2-2.7-.7-.5-2.8-1.9-2.1 1-2.6-.5-2.8 2.4-1.4 1.1-2.6 2.8.1L12 1.7Z"/><path d="m7.7 12.1 2.8 2.7 5.9-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const crown='<svg class="crown" viewBox="0 0 24 24"><path fill="currentColor" d="m3 18-2-11 6 4 5-8 5 8 6-4-2 11H3Zm1 2h16v2H4z"/></svg>';
function badges(p){const vip=p?.vip_until&&new Date(p.vip_until)>new Date();return (p?.role==="admin"?'<span class="owner">OWNER</span>':"")+(p?.is_verified?check:"")+(vip?'<span class="vip">'+crown+' VIP</span>':"")}
function avatar(p){return '<div class="avatar" '+(p?.avatar_url?'style="background-image:url('+esc(p.avatar_url)+')"':'')+'>'+(p?.avatar_url?'':esc((p?.username||"?").slice(0,2).toUpperCase()))+'</div>'}
function toast(t){let el=$("#toast");if(!el){el=document.createElement("div");el.id="toast";document.body.append(el)}el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200)}
function authView(){ $("#app").innerHTML='<main class="auth"><div class="auth-card"><div class="brand"><b class="mark">M</b><div><strong>MORROW</strong><small>YOUR SPACE. YOUR PEOPLE.</small></div></div><p class="eyebrow">A BETTER PLACE TO CONNECT</p><h1 id="heading">Welcome back.</h1><p class="sub" id="sub">Sign in to return to your community.</p><form id="auth"><label>Username<input id="username" minlength="3" maxlength="24" autocomplete="username" required placeholder="yourname"></label><label>Password<input id="password" type="password" minlength="8" autocomplete="current-password" required placeholder="At least 8 characters"></label><button class="primary" id="submit">Sign in <span>→</span></button></form><p class="switch" id="switch">New to Morrow? <button>Create an account</button></p><p class="error" id="error"></p><small class="foot">PRIVATE BY DESIGN · MADE FOR COMMUNITY</small></div></main>';
 let signup=false;const toggle=()=>{signup=!signup;$("#heading").textContent=signup?"Create your account.":"Welcome back." ;$("#sub").textContent=signup?"Choose a username and make this space yours.":"Sign in to return to your community.";$("#submit").innerHTML=signup?'Create account <span>→</span>':'Sign in <span>→</span>';$("#switch").innerHTML=signup?'Already have an account? <button>Sign in</button>':'New to Morrow? <button>Create an account</button>';$("#switch button").onclick=toggle;$("#password").autocomplete=signup?"new-password":"current-password"};
 $("#switch button").onclick=toggle;
 $("#auth").onsubmit=async e=>{
  e.preventDefault();
  const u=$("#username").value.trim(),pw=$("#password").value,button=$("#submit"),error=$("#error");
  if(!/^[A-Za-z0-9_]{3,24}$/.test(u)){error.textContent="Use 3–24 letters, numbers or underscores.";return}
  if(pw.length<8){error.textContent="Password must contain at least 8 characters.";return}
  if(!db){error.textContent="Connection is not ready. Reload and try again.";return}
  button.disabled=true;error.textContent=signup?"Creating your account…":"Signing in…";
  try{
   const email=u.toLowerCase()+"@users.morrow.chat";
   const result=signup
    ?await db.auth.signUp({email,password:pw,options:{data:{username:u}}})
    :await db.auth.signInWithPassword({email,password:pw});
   if(result.error)throw result.error;
   if(signup&&!result.data.session){
    error.textContent="Account created, but email confirmation is still enabled. Disable it in Supabase Auth, then sign in.";
    return;
   }
   if(result.data.session)S.session=result.data.session;
   error.textContent="Preparing your space…";
   await boot(result.data.session||null);
  }catch(err){
   console.error("Morrow authentication failed:",err);
   error.textContent=String(err?.message||"Could not complete sign in. Please try again.");
   button.disabled=false;
  }finally{
   if(button.isConnected)button.disabled=false;
  }
 };
}
function shell(){const p=S.me;$("#app").innerHTML='<div class="layout"><aside class="rail"><div class="mark">M</div><i></i><div class="server">MC</div><button class="plus" id="invite" type="button" aria-label="Invite people">＋</button></aside><aside class="channels"><div class="workspace"><b>Morrow</b><small>COMMUNITY SPACE</small></div><p class="section">YOUR CHANNELS</p><div class="channel active"># &nbsp; general <i></i></div><p class="section online-title">ONLINE NOW <span id="online-count">0</span></p><div id="online-list"></div><div class="dock">'+avatar(p)+'<div><b>'+esc(p.username)+'</b><small>'+(p.role==="admin"?"Community owner":"Online")+'</small></div>'+badges(p)+'<button id="profile">⚙</button></div></aside><main class="main"><header><div><b><span>#</span> general</b><small>Where the community comes together</small></div><div class="head-actions"><button id="language-toggle" class="language-toggle" type="button">فارسی</button><button id="stars-open" class="treasury-open" type="button">✦ Stars & Gifts</button><span id="online-head">0 online</span><button id="profile-head" class="profile-head" type="button">My profile</button>'+(p.role==="admin"?'<button id="admin">⚡ Manage</button>':"")+'</div></header><section class="feed" id="feed"><div class="welcome"><div>✦</div><section><small>THE BEGINNING OF SOMETHING GOOD</small><h2>Welcome to Morrow.</h2><p>This is the start of <b>#general</b>. Say hello and make yourself at home.</p></section></div><div id="messages"></div></section><footer><form id="composer"><button type="button" class="add" id="add-menu" aria-label="More message options">＋</button><input id="body" maxlength="2000" placeholder="Message #general" autocomplete="off"><button class="send">➤</button></form><small>Be kind. Keep it Morrow.</small></footer></main><aside class="members" id="members"><b>MEMBERS <span id="member-count">0</span></b><div id="member-list"></div></aside><div id="modal"></div></div>';
 $("#composer").onsubmit=send;$("#stars-open").onclick=openTreasury;$("#profile").onclick=profileModal;$("#profile-head").onclick=profileModal;$("#invite").onclick=inviteModal;$("#add-menu").onclick=attachmentMenu;$("#admin")?.addEventListener("click",adminModal);installLanguageToggle()}
async function openTreasury(){
 try{
  const [bal,cat,owned,users]=await Promise.all([
   db.rpc("morrow_stars_balance"),
   db.from("gift_catalog").select("*").eq("active",true).order("sort_order"),
   db.from("user_gifts").select("id,owner_id,sender_id,acquired_at,gift_catalog(*)").eq("owner_id",S.session.user.id).order("acquired_at",{ascending:false}),
   db.from("profiles").select("id,username").neq("id",S.session.user.id).order("username").limit(300)
  ]);
  if(bal.error)throw bal.error;if(cat.error)throw cat.error;if(owned.error)throw owned.error;if(users.error)throw users.error;
  const owner=S.me.role==="admin",balance=owner?"∞":Number(bal.data||0).toLocaleString();
  const userOptions=(users.data||[]).map(u=>'<option value="'+u.id+'">'+esc(u.username)+'</option>').join("");
  const store=(cat.data||[]).map(g=>'<article class="gift-card '+esc(g.rarity)+'"><div class="gift-art">'+esc(g.icon)+'</div><span class="gift-rarity">'+esc(g.rarity)+'</span><h3>'+esc(g.name)+'</h3><p>'+esc(g.description)+'</p><div class="gift-buy-row"><b>✦ '+Number(g.price).toLocaleString()+'</b><button data-buy="'+esc(g.slug)+'">Collect</button></div></article>').join("");
  const collection=(owned.data||[]).map(x=>'<article class="owned-gift '+esc(x.gift_catalog.rarity)+'"><div class="owned-art">'+esc(x.gift_catalog.icon)+'</div><div class="owned-info"><b>'+esc(x.gift_catalog.name)+'</b><small>'+esc(x.gift_catalog.rarity)+' · '+new Date(x.acquired_at).toLocaleDateString()+'</small>'+(x.sender_id?'<small>Gifted by a member</small>':'')+'<div class="gift-send-row"><select data-recipient="'+x.id+'"><option value="">Send to…</option>'+userOptions+'</select><button data-send="'+x.id+'">Send</button></div></div></article>').join("")||'<p class="treasury-empty">Your collection is empty. Pick a gift from the shop.</p>';
  modal('<div class="treasury-head"><small class="eyebrow">MORROW TREASURY</small><h2>Stars & Gifts</h2><div class="star-balance"><span>✦</span><div><small>YOUR BALANCE</small><b>'+balance+' Stars</b></div><em>Virtual currency</em></div></div><div class="treasury-tabs"><button class="active" data-tab="shop">Gift shop</button><button data-tab="collection">My collection ('+(owned.data||[]).length+')</button><button data-tab="transfer">Send Stars</button></div><section id="treasury-shop" class="treasury-panel"><div class="gift-grid">'+store+'</div></section><section id="treasury-collection" class="treasury-panel" hidden><div class="owned-grid">'+collection+'</div></section><section id="treasury-transfer" class="treasury-panel" hidden><p class="muted">Send Stars directly to another Morrow member.</p><form id="stars-transfer-form"><label>Recipient<select id="stars-recipient" required><option value="">Choose member</option>'+userOptions+'</select></label><label>Amount<input id="stars-amount" type="number" min="1" max="10000" step="1" required placeholder="e.g. 25"></label><button class="primary">Send Stars</button></form></section>');
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".treasury-panel").forEach(x=>x.hidden=x.id!=="treasury-"+b.dataset.tab)});
  document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=async()=>{b.disabled=true;const {data,error}=await db.rpc("morrow_buy_gift",{p_slug:b.dataset.buy});if(error){toast(error.message);b.disabled=false}else{toast("Gift added to your collection.");openTreasury()}});
  document.querySelectorAll("[data-send]").forEach(b=>b.onclick=async()=>{const sel=document.querySelector('[data-recipient="'+b.dataset.send+'"]');if(!sel.value)return toast("Choose a member first.");b.disabled=true;const {error}=await db.rpc("morrow_send_gift",{p_gift_id:b.dataset.send,p_target_user:sel.value});if(error){toast(error.message);b.disabled=false}else{toast("Gift sent.");openTreasury()}});
  $("#stars-transfer-form").onsubmit=async e=>{e.preventDefault();const target=$("#stars-recipient").value,amount=Number($("#stars-amount").value);const {error}=await db.rpc("morrow_transfer_stars",{p_target_user:target,p_amount:amount});if(error)toast(error.message);else{toast("Stars sent.");openTreasury()}};
 }catch(e){toast("Stars & Gifts: "+(e.message||e));console.error(e)}
}
async function boot(sessionOverride=null){
 setBootStage("Connecting to Morrow…");
 await withTimeout(initClient(),"Supabase connection");
 let session=sessionOverride||null;
 if(!session){setBootStage("Checking your session…");const result=await withTimeout(db.auth.getSession(),"Session check");if(result.error)throw result.error;session=result.data.session;}
 S.session=session;
 if(!session){authView();return}
 setBootStage("Loading your profile…");
 let {data:p,error}=await withTimeout(db.from("profiles").select("*").eq("id",session.user.id).maybeSingle(),"Profile loading");
 if(error)throw error;
 if(!p){
  setBootStage("Repairing your account profile…");
  const recovery=await withTimeout(db.rpc("morrow_ensure_profile"),"Profile recovery");
  if(recovery.error)throw new Error("حساب وارد شده اما پروفایل ساخته نشده است: "+recovery.error.message);
  const retry=await withTimeout(db.from("profiles").select("*").eq("id",session.user.id).maybeSingle(),"Profile reload");
  if(retry.error||!retry.data)throw retry.error||new Error("Profile recovery did not return a profile.");
  p=retry.data;
 }
 S.me=p;
 setBootStage("Opening the community…");
 console.info("[Morrow boot] querying general room");
 const roomResult=await withTimeout(db.from("chat_rooms").select("id,name,slug,description,is_public").eq("slug","general").maybeSingle(),"Community query",10000);
 if(roomResult.error)throw new Error("Community query failed: "+roomResult.error.message+" (code: "+(roomResult.error.code||"unknown")+")");
 const r=roomResult.data;
 if(!r)throw new Error("Community room general is missing. Run the room seed from schema.sql in Supabase.");
 if(!r.is_public)throw new Error("Community room general exists but is not public.");
 S.room=r;shell();
 await loadMessages();await loadPeople();await heartbeat();
 db.channel("morrow-messages").on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"room_id=eq."+r.id},async()=>loadMessages()).subscribe();
 db.channel("morrow-profiles").on("postgres_changes",{event:"*",schema:"public",table:"profiles"},loadPeople).subscribe();
 db.channel("morrow-presence").on("postgres_changes",{event:"*",schema:"public",table:"online_presence"},loadPeople).subscribe();
 if(!window.__morrowHeartbeat){window.__morrowHeartbeat=setInterval(()=>heartbeat().catch(e=>console.warn(e)),30000);}
}
async function loadMessages(){const {data,error}=await db.from("messages").select("id,user_id,body,created_at,edited_at,deleted_at").eq("room_id",S.room.id).is("deleted_at",null).order("created_at").limit(200);if(error)return toast(error.message);const ids=[...new Set((data||[]).map(m=>m.user_id))];const people=ids.length?await db.from("profiles").select("id,username,role,is_verified,vip_until,avatar_url").in("id",ids):{data:[]};const map=Object.fromEntries((people.data||[]).map(p=>[p.id,p]));S.messages=(data||[]).map(m=>({...m,profile:map[m.user_id]}));const box=$("#messages");if(!box)return;box.innerHTML=S.messages.length?S.messages.map(m=>'<article class="message">'+avatar(m.profile)+'<div><div class="meta"><b>'+esc(m.profile?.username||"Member")+'</b>'+badges(m.profile)+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time>'+(m.edited_at?'<time>edited</time>':"")+'</div><p>'+esc(m.body)+'</p><div class="actions">'+(m.user_id===S.session.user.id?'<button data-edit="'+m.id+'">Edit</button>':"")+(S.me.role==="admin"?'<button data-delete="'+m.id+'">Delete</button>':"")+'</div></div></article>').join(""):'<p class="empty">No messages yet. Start the conversation.</p>';box.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editMessage(b.dataset.edit));box.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteMessage(b.dataset.delete));$("#feed").scrollTop=$("#feed").scrollHeight}
async function send(e){e.preventDefault();const input=$("#body"),body=input.value.trim();if(!body)return;const {error}=await db.from("messages").insert({room_id:S.room.id,user_id:S.session.user.id,body});if(error)toast(error.message);else input.value=""}
async function editMessage(id){const m=S.messages.find(x=>x.id===id),body=prompt("Edit message",m.body);if(body===null||!body.trim())return;const {error}=await db.from("messages").update({body:body.trim(),edited_at:new Date().toISOString()}).eq("id",id);if(error)toast(error.message);else loadMessages()}
async function deleteMessage(id){if(!confirm("Delete this message?"))return;const {error}=await db.rpc("admin_delete_message",{target_message:id});if(error)toast(error.message);else loadMessages()}
async function loadPeople(){const [{data:p},{data:o}]=await Promise.all([db.from("profiles").select("id,username,role,is_verified,vip_until,avatar_url").order("username").limit(300),db.from("online_presence").select("user_id").gte("last_seen",new Date(Date.now()-90000).toISOString())]);S.people=p||[];const ids=new Set((o||[]).map(x=>x.user_id));const count=ids.size;if($("#online-count"))$("#online-count").textContent=count;if($("#online-head"))$("#online-head").textContent=count+" online";if($("#member-count"))$("#member-count").textContent=S.people.length;if($("#online-list"))$("#online-list").innerHTML=S.people.filter(x=>ids.has(x.id)).map(x=>'<div class="person">'+avatar(x)+'<span>'+esc(x.username)+'</span>'+badges(x)+'</div>').join("");if($("#member-list"))$("#member-list").innerHTML=S.people.map(x=>'<div class="person">'+avatar(x)+'<span>'+esc(x.username)+'</span>'+badges(x)+'</div>').join("")}
async function heartbeat(){await db.from("online_presence").upsert({user_id:S.session.user.id,last_seen:new Date().toISOString()},{onConflict:"user_id"});await loadPeople()}
function modal(html){$("#modal").innerHTML='<div class="backdrop"><section class="modal"><button class="close">×</button>'+html+'</section></div>';$(".close").onclick=()=>$("#modal").innerHTML="";$(".backdrop").onclick=e=>{if(e.target.classList.contains("backdrop"))$("#modal").innerHTML=""}}
function inviteModal(){modal('<small class="eyebrow">GROW THE COMMUNITY</small><h2>Invite people to Morrow</h2><p class="muted">Share this link so others can join the community.</p><div class="invite-link"><input id="invite-url" readonly value="'+esc(location.href.split("#")[0])+'"><button id="copy-invite" class="primary">Copy invite link</button></div>');$("#copy-invite").onclick=async()=>{try{await navigator.clipboard.writeText($("#invite-url").value);toast("Invite link copied.");}catch(e){$("#invite-url").select();toast("Select and copy the link.");}}}
function attachmentMenu(){modal('<small class="eyebrow">MESSAGE TOOLS</small><h2>Quick insert</h2><p class="muted">Choose an emoji to add it to your message.</p><div class="emoji-grid">'+["😀","😂","❤️","🔥","✨","👋","🎮","👍","🎉","💜","😎","🤝"].map(x=>'<button type="button" class="emoji-choice">'+x+'</button>').join("")+'</div>');$(".emoji-grid").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("#body").value+=$("#body").value?" "+b.textContent:b.textContent;$("#modal").innerHTML="";$("#body").focus()})}
function profileModal(){modal('<small class="eyebrow">YOUR ACCOUNT</small><h2>Profile settings</h2><div class="profile-status">'+avatar(S.me)+'<div><b>'+esc(S.me.username)+'</b><div class="profile-badges">'+badges(S.me)+'</div><small>'+(S.me.role==="admin"?"Community owner":(S.me.is_verified?"Verified member":"Community member"))+(S.me.vip_until&&new Date(S.me.vip_until)>new Date()?" · VIP active":"")+'</small></div></div><p class="muted badge-note">Verified and VIP badges are granted by the Morrow owner. They cannot be enabled from your own profile.</p><form id="profile-form"><label>Avatar image URL<input id="avatar-url" type="url" value="'+esc(S.me.avatar_url||"")+'" placeholder="https://…"></label><label>Upload profile picture<input id="avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><label>About you<textarea id="bio" maxlength="160">'+esc(S.me.bio||"")+'</textarea></label><button class="primary">Save profile</button></form><button id="logout" class="plain">Sign out</button>');$("#profile-form").onsubmit=async e=>{e.preventDefault();let avatarUrl=$("#avatar-url").value.trim()||null;const file=$("#avatar-file").files[0];if(file){if(file.size>5*1024*1024)return toast("Image must be 5 MB or smaller.");const ext=(file.name.split(".").pop()||"jpg").toLowerCase();const path=S.session.user.id+"/"+Date.now()+"."+ext;const up=await db.storage.from("profile-avatars").upload(path,file,{upsert:true,contentType:file.type});if(up.error)return toast(up.error.message);avatarUrl=db.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl;}const {error}=await db.from("profiles").update({avatar_url:avatarUrl,bio:$("#bio").value.trim()}).eq("id",S.session.user.id);if(error)toast(error.message);else{await boot();$("#modal").innerHTML=""}};$("#logout").onclick=()=>db.auth.signOut().then(()=>{S.session=null;authView()})}
async function adminModal(){await loadPeople();modal('<small class="eyebrow">MORROW CONTROL CENTER</small><h2>Community management</h2><p class="muted">Manage verification and VIP access.</p><div class="admin-list">'+S.people.filter(p=>p.id!==S.me.id).map(p=>'<div class="admin-row" data-id="'+p.id+'">'+avatar(p)+'<b>'+esc(p.username)+'</b><button data-kind="verify">✓ Verified</button><button data-kind="vip">♛ VIP</button></div>').join("")+'</div>');$(".admin-list").querySelectorAll(".admin-row").forEach(row=>row.querySelectorAll("button").forEach(b=>b.onclick=async()=>{const p=S.people.find(x=>x.id===row.dataset.id),kind=b.dataset.kind;const {error}=await db.rpc("admin_set_badges",{target_user:p.id,verified:kind==="verify"?!p.is_verified:p.is_verified,vip_days:kind==="vip"?(p.vip_until&&new Date(p.vip_until)>new Date()?0:30):-1});if(error)toast(error.message);else{await loadPeople();adminModal()}}))}
boot().catch(bootError);

// Lightweight Persian localization. User choice is kept on this device.
const faText={
"Welcome back.":"خوش برگشتی.","Sign in to return to your community.":"برای ورود دوباره، وارد حسابت شو.",
"Create your account.":"حساب بساز.","Choose a username and make this space yours.":"یه نام کاربری انتخاب کن و فضای خودت رو بساز.",
"Sign in":"ورود","Create account":"ساخت حساب","New to Morrow?":"تازه به مورو اومدی؟","Already have an account?":"از قبل حساب داری؟",
"Username":"نام کاربری","Password":"رمز عبور","At least 8 characters":"حداقل ۸ کاراکتر","Use 3–24 letters, numbers or underscores.":"نام کاربری باید ۳ تا ۲۴ حرف، عدد یا زیرخط باشه.",
"Password must contain at least 8 characters.":"رمز عبور باید حداقل ۸ کاراکتر باشه.","Morrow":"مورو","COMMUNITY SPACE":"فضای جمعی",
"YOUR CHANNELS":"کانال‌های تو","ONLINE NOW":"آنلاین‌ها","My profile":"پروفایل من","Where the community comes together":"جایی برای گپ و گفت اعضا",
"THE BEGINNING OF SOMETHING GOOD":"شروع یه اتفاق خوب","Welcome to Morrow.":"به مورو خوش اومدی.",
"This is the start of #general. Say hello and make yourself at home.":"اینجا کانال عمومی موروئه؛ یه سلام بده و راحت باش.",
"Message #general":"پیام به کانال عمومی","Be kind. Keep it Morrow.":"هوای همدیگه رو داشته باشیم.",
"MEMBERS":"اعضا","YOUR ACCOUNT":"حساب تو","Profile settings":"تنظیمات پروفایل",
"Verified and VIP badges are granted by the Morrow owner. They cannot be enabled from your own profile.":"نشان تأیید و VIP رو مالک مورو می‌تونه به حسابت بده.",
"Avatar image URL":"لینک تصویر پروفایل","Upload profile picture":"آپلود عکس پروفایل","About you":"درباره من",
"Save profile":"ذخیره تغییرات","Sign out":"خروج از حساب","GROW THE COMMUNITY":"گسترش جمع مورو",
"Invite people to Morrow":"دعوت به مورو","Share this link so others can join the community.":"این لینک رو برای بقیه بفرست تا وارد جمع مورو بشن.",
"Copy invite link":"کپی لینک دعوت","MESSAGE TOOLS":"ابزار پیام","Quick insert":"درج سریع",
"Choose an emoji to add it to your message.":"یه ایموجی انتخاب کن تا به پیامت اضافه بشه.",
"MORROW CONTROL CENTER":"مدیریت مورو","Community management":"مدیریت اعضا",
"Manage verification and VIP access.":"نشان تأیید و دسترسی VIP اعضا رو مدیریت کن."
};
function applyLanguage(){
 const fa=localStorage.getItem("morrow-language")==="fa";
 document.documentElement.lang=fa?"fa":"en";
 document.documentElement.dir=fa?"rtl":"ltr";
 document.body.classList.toggle("fa-mode",fa);
 const walk=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const raw=n.nodeValue,trim=raw.trim();if(!trim)continue;if(fa&&faText[trim])n.nodeValue=raw.replace(trim,faText[trim]);else if(!fa){const en=Object.entries(faText).find(([,v])=>v===trim)?.[0];if(en)n.nodeValue=raw.replace(trim,en);}}};
 walk(document.body);
 const btn=document.querySelector("#language-toggle");if(btn){const label=fa?"English":"فارسی";if(btn.textContent!==label)btn.textContent=label;}
}
function installLanguageToggle(){
 const b=document.querySelector("#language-toggle");if(b&&!b.dataset.ready){b.dataset.ready="1";b.onclick=()=>{localStorage.setItem("morrow-language",localStorage.getItem("morrow-language")==="fa"?"en":"fa");location.reload()};}
 applyLanguage();
}
// Language setup runs explicitly after each view is rendered; no global DOM observer.
installLanguageToggle();
