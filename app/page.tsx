 "use client";
import { useEffect, useMemo, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

type Post = { id: number; title: string; body: string; category: string; image_url?: string | null; created_at: string; user_id: string };
type Comment = { id: number; post_id: number; body: string; created_at: string; user_id: string };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
let supabase: SupabaseClient | null = null;
if (url && key) supabase = createClient(url, key);

export default function Home() {
  const [theme,setTheme] = useState("light");
  const [user,setUser] = useState<any>(null);
  const [posts,setPosts] = useState<Post[]>([]);
  const [comments,setComments] = useState<Comment[]>([]);
  const [commentDrafts,setCommentDrafts] = useState<Record<number,string>>({});
  const [category,setCategory] = useState("全部");
  const [search,setSearch] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [authMode,setAuthMode] = useState("login");
  const [title,setTitle] = useState("");
  const [body,setBody] = useState("");
  const [newCategory,setNewCategory] = useState("同人创作");
  const [image,setImage] = useState<File|null>(null);
  const [publishing,setPublishing] = useState(false);
  const [message,setMessage] = useState("");
  const [showEditor,setShowEditor] = useState(false);
  const categories = ["全部","同人创作","作品讨论","角色交流","图片分享","闲聊"];
  async function loadPosts() {
    if (!supabase) return;
    const {data,error} = await supabase.from("posts").select("*").order("created_at",{ascending:false});
    if (error) setMessage(error.message); else setPosts((data||[]) as Post[]);
    const result = await supabase.from("comments").select("*").order("created_at",{ascending:true});
    if (!result.error) setComments((result.data||[]) as Comment[]);
  }
  async function addComment(postId:number) {
    const content = (commentDrafts[postId]||"").trim();
    if (!supabase || !user) return setMessage("请先登录后发表评论。");
    if (!content) return setMessage("评论内容不能为空。");
    const {error} = await supabase.from("comments").insert({post_id:postId,body:content,user_id:user.id});
    if (error) setMessage("评论失败："+error.message);
    else { setCommentDrafts(v=>({...v,[postId]:""})); setMessage("评论成功！"); loadPosts(); }
  }
  useEffect(()=>{
    const saved = localStorage.getItem("tongren-theme");
    if(saved) setTheme(saved);
    if(!supabase) return;
    supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null));
    loadPosts(); return ()=>subscription.unsubscribe();
  },[]);
  function changeTheme(t:string){setTheme(t);localStorage.setItem("tongren-theme",t);}
  async function auth(){
    if(!supabase) return setMessage("网站后台还未连接：请先配置 Supabase。");
    const result = authMode==="login"
      ? await supabase.auth.signInWithPassword({email,password})
      : await supabase.auth.signUp({email,password});
    setMessage(result.error?.message || (authMode==="login"?"登录成功":"注册成功，请查看邮箱确认邮件"));
    if(result.data.user) setUser(result.data.user);
  }
  async function publish(){
    if(publishing) return;
    if(!supabase) return setMessage("论坛后台尚未连接，请检查 Netlify 环境变量。");
    if(!user) { setAuthMode("login"); setMessage("请先在页面下方登录账号，登录后即可发布帖子。"); return; }
    if(!title.trim() || !body.trim()) return setMessage("请填写帖子标题和正文后再发布。");
    if(image && !image.type.startsWith("image/")) return setMessage("请选择图片文件。");
    if(image && image.size > 5 * 1024 * 1024) return setMessage("图片不能超过 5MB，请压缩后再上传。");
    setPublishing(true);
    try {
      let image_url: string | null = null;
      if(image){
        const safeName = image.name.replace(/[^a-zA-Z0-9._-]/g,"_");
        const path = `${user.id}/${Date.now()}-${safeName}`;
        const up = await supabase.storage.from("post-images").upload(path,image,{upsert:false, contentType:image.type || undefined});
        if(up.error) throw new Error("图片上传失败："+up.error.message);
        image_url = supabase.storage.from("post-images").getPublicUrl(path).data.publicUrl;
      }
      const {error} = await supabase.from("posts").insert({title:title.trim(),body:body.trim(),category:newCategory,image_url,user_id:user.id});
      if(error) throw new Error("帖子发布失败："+error.message);
      setTitle("");setBody("");setImage(null);setShowEditor(false);setMessage("发布成功！");
      await loadPosts();
    } catch(err) {
      setMessage(err instanceof Error ? err.message : "发布时发生未知错误，请稍后重试。");
    } finally {
      setPublishing(false);
    }
  }
  const visible = useMemo(()=>posts.filter(p=>(category==="全部"||p.category===category)&&(`${p.title} ${p.body}`).toLowerCase().includes(search.toLowerCase())),[posts,category,search]);
  return <main data-theme={theme}>
    <header className="top"><div className="brand"><span className="mark">同</span><div><b>同人论坛</b><small>和喜欢同一部作品的人相遇</small></div></div>
      <div className="tools"><select aria-label="主题" value={theme} onChange={e=>changeTheme(e.target.value)}><option value="light">浅色模式</option><option value="blue">蓝色模式</option><option value="dark">夜间模式</option></select>{user?<button className="plain" onClick={()=>supabase?.auth.signOut()}>退出登录</button>:<span className="muted">未登录</span>}</div>
    </header>
    <section className="intro"><h1>同好相聚，分享热爱。</h1><p>分享创作、讨论角色、发现新的同好。</p></section>
    <section className="toolbar"><input placeholder="搜索帖子、作品或角色…" value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={()=>setShowEditor(!showEditor)}>＋ 发布新帖</button></section>
    <nav className="cats">{categories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</nav>
    {!supabase && <div className="notice">网站页面已经准备好，账号和帖子功能需要连接在线数据库后才能启用。</div>}
    {showEditor && <section className="panel editor"><h2>发布新帖</h2><input placeholder="帖子标题" value={title} onChange={e=>setTitle(e.target.value)}/><select value={newCategory} onChange={e=>setNewCategory(e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select><textarea placeholder="写下你想分享的内容…" value={body} onChange={e=>setBody(e.target.value)}/><label className="file">添加图片 <input type="file" accept="image/*" onChange={e=>setImage(e.target.files?.[0]||null)}/></label><button onClick={publish} disabled={publishing}>{publishing?"正在发布…":"确认发布"}</button><small>{user?"登录状态正常，可以发布。":"请先登录账号再发布。"}{image?` 已选择图片：${image.name}`:""}</small></section>}
    <section className="feed"><div className="feedhead"><h2>最新帖子</h2><span>{visible.length} 篇内容</span></div>
      {visible.length===0?<div className="empty">{supabase?"暂时还没有帖子，来发布第一篇吧。":"论坛首页预览：连接数据库后，这里会显示大家发布的帖子。"}</div>:visible.map(p=><article className="post" key={p.id}><div className="meta">{p.category} · {new Date(p.created_at).toLocaleString()}</div><h3>{p.title}</h3><p>{p.body}</p>{p.image_url&&<img className="postimg" src={p.image_url} alt="帖子图片"/>}<div className="meta">作者 ID：{p.user_id.slice(0,8)}</div><div className="comments"><b>评论（{comments.filter(x=>x.post_id===p.id).length}）</b>{comments.filter(x=>x.post_id===p.id).map(x=><div className="comment" key={x.id}><p>{x.body}</p><small>{new Date(x.created_at).toLocaleString()}</small></div>)}<div className="commentform"><input placeholder="写下你的评论…" value={commentDrafts[p.id]||""} onChange={e=>setCommentDrafts(v=>({...v,[p.id]:e.target.value}))}/><button onClick={()=>addComment(p.id)}>评论</button></div></div></article>)}
    </section>
    <section className="panel account"><h2>{user?"已登录":"登录 / 注册"}</h2>{!user&&<><div className="switch"><button onClick={()=>setAuthMode("login")}>登录</button><button onClick={()=>setAuthMode("signup")}>注册</button></div><input type="email" placeholder="邮箱地址" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" placeholder="密码" value={password} onChange={e=>setPassword(e.target.value)}/><button onClick={auth}>{authMode==="login"?"登录":"创建账号"}</button></>}</section>
    {message&&<div className="message" onClick={()=>setMessage("")}>{message}　×</div>}
    <footer>同人论坛 · 分享喜欢的作品，遇见志同道合的人。</footer>
  </main>;
}
