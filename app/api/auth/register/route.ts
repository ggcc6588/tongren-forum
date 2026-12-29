import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    const name = typeof username === "string" ? username.trim() : "";
    if (!/^[\p{L}\p{N}_-]{2,20}$/u.test(name)) {
      return NextResponse.json({ error: "昵称需为 2 至 20 位中文、字母、数字、下划线或短横线。" }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 6 || password.length > 72) {
      return NextResponse.json({ error: "密码长度需为 6 至 72 位。" }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      return NextResponse.json({ error: "服务器尚未配置账号创建密钥，请联系管理员。" }, { status: 500 });
    }

    const admin = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    const existing = await admin.from("profiles").select("id").ilike("username", name).maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data) {
      return NextResponse.json({ error: "这个昵称已被使用，请换一个昵称。" }, { status: 409 });
    }

    const digest = createHash("sha256").update(name.toLowerCase(), "utf8").digest("hex");
    const internalEmail = "member-" + digest + "@tongren-forum.com";
    const { data, error } = await admin.auth.admin.createUser({
      email: internalEmail,
      password,
      email_confirm: true,
      user_metadata: { username: name, display_name: name }
    });
    if (error) {
      if (/already|registered|duplicate/i.test(error.message)) {
        return NextResponse.json({ error: "这个昵称已被使用，请换一个昵称。" }, { status: 409 });
      }
      throw error;
    }
    return NextResponse.json({ ok: true, userId: data.user.id });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "创建账号失败，请稍后重试。" }, { status: 500 });
  }
}
