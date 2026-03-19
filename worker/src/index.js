const CORS_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
  const allow = allowed.includes(origin) ? origin : allowed[0] || "*";
  return { ...CORS_HEADERS, "Access-Control-Allow-Origin": allow };
}

function json(data, status = 200, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(request, env),
    },
  });
}

// In-memory auth code store (short-lived, per-isolate)
const authCodes = new Map();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(request, env),
      });
    }

    try {
      if (path === "/api/consult" && request.method === "POST") {
        return handleConsult(request, env);
      }
      if (path === "/api/admin-auth" && request.method === "POST") {
        return handleAdminAuth(request, env);
      }
      if (path === "/api/admin-verify" && request.method === "POST") {
        return handleAdminVerify(request, env);
      }
      if (path === "/api/leads" && request.method === "GET") {
        return handleGetLeads(request, env);
      }
      if (path === "/api/health") {
        return json(
          { status: "ok", timestamp: new Date().toISOString() },
          200,
          request,
          env,
        );
      }
      return json({ error: "Not Found" }, 404, request, env);
    } catch (err) {
      return json({ error: err.message }, 500, request, env);
    }
  },
};

// POST /api/consult - 위자드폼 접수
async function handleConsult(request, env) {
  const body = await request.json();
  const {
    companyName,
    bizNumber,
    industry,
    foundedYear,
    fundAmount,
    fundType,
    ceoName,
    phone,
    email,
    availableTime,
    message,
  } = body;

  if (!companyName || !phone || !ceoName) {
    return json(
      { error: "필수 항목을 입력해주세요 (기업명, 대표자명, 연락처)" },
      400,
      request,
      env,
    );
  }

  const now = new Date().toISOString();

  // Save to Airtable
  const airtableRes = await fetch(
    `https://api.airtable.com/v0/${env.AIRTABLE_BASE_ID}/${env.AIRTABLE_TABLE_ID}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.AIRTABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        records: [
          {
            fields: {
              기업명: companyName,
              사업자번호: bizNumber || "",
              업종: industry || "",
              설립연도: foundedYear || "",
              자금규모: fundAmount || "",
              자금종류: fundType || "",
              대표자명: ceoName,
              연락처: phone,
              이메일: email || "",
              통화가능시간: availableTime || "",
              문의사항: message || "",
              접수일시: now,
              상태: "신규",
            },
          },
        ],
      }),
    },
  );

  if (!airtableRes.ok) {
    const err = await airtableRes.text();
    console.error("Airtable error:", err);
    return json({ error: "접수 중 오류가 발생했습니다" }, 500, request, env);
  }

  // Send Telegram notification
  const telegramMsg = [
    "📋 새 상담 접수",
    `기업명: ${companyName}`,
    `대표자: ${ceoName}`,
    `연락처: ${phone}`,
    `업종: ${industry || "-"}`,
    `자금규모: ${fundAmount || "-"}`,
    `자금종류: ${fundType || "-"}`,
    `접수시각: ${now}`,
  ].join("\n");

  await sendTelegram(
    env.TELEGRAM_BOT_TOKEN,
    env.TELEGRAM_ADMIN_CHAT_ID,
    telegramMsg,
  );

  return json(
    { success: true, message: "상담 신청이 접수되었습니다" },
    200,
    request,
    env,
  );
}

// POST /api/admin-auth - 인증번호 요청
async function handleAdminAuth(request, env) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expires = Date.now() + 5 * 60 * 1000; // 5분

  authCodes.set(code, { expires });

  // 오래된 코드 정리
  for (const [k, v] of authCodes) {
    if (v.expires < Date.now()) authCodes.delete(k);
  }

  const msg = `🔐 관리자 인증번호: ${code}\n5분 내에 입력해주세요.`;
  await sendTelegram(env.TELEGRAM_BOT_TOKEN, env.TELEGRAM_ADMIN_CHAT_ID, msg);

  return json(
    { success: true, message: "인증번호가 발송되었습니다" },
    200,
    request,
    env,
  );
}

// POST /api/admin-verify - 인증번호 검증
async function handleAdminVerify(request, env) {
  const { code } = await request.json();

  if (!code) {
    return json({ error: "인증번호를 입력해주세요" }, 400, request, env);
  }

  const entry = authCodes.get(code);
  if (!entry || entry.expires < Date.now()) {
    authCodes.delete(code);
    return json(
      { error: "유효하지 않거나 만료된 인증번호입니다" },
      401,
      request,
      env,
    );
  }

  authCodes.delete(code);

  // Simple JWT-like token (base64 encoded, not cryptographically secure - for admin dashboard only)
  const payload = {
    role: "admin",
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const token = btoa(JSON.stringify(payload));

  return json({ success: true, token }, 200, request, env);
}

// GET /api/leads - 리드 조회
async function handleGetLeads(request, env) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return json({ error: "인증이 필요합니다" }, 401, request, env);
  }

  try {
    const token = authHeader.split(" ")[1];
    const payload = JSON.parse(atob(token));
    if (payload.exp < Date.now()) {
      return json({ error: "토큰이 만료되었습니다" }, 401, request, env);
    }
  } catch {
    return json({ error: "유효하지 않은 토큰입니다" }, 401, request, env);
  }

  const url = new URL(request.url);
  const pageSize = 20;
  const offset = url.searchParams.get("offset") || "";

  let airtableUrl = `https://api.airtable.com/v0/${env.AIRTABLE_BASE_ID}/${env.AIRTABLE_TABLE_ID}?pageSize=${pageSize}&sort[0][field]=접수일시&sort[0][direction]=desc`;
  if (offset) airtableUrl += `&offset=${offset}`;

  const res = await fetch(airtableUrl, {
    headers: { Authorization: `Bearer ${env.AIRTABLE_API_KEY}` },
  });

  if (!res.ok) {
    return json({ error: "Airtable 조회 실패" }, 500, request, env);
  }

  const data = await res.json();
  const leads = data.records.map((r) => ({ id: r.id, ...r.fields }));

  return json({ leads, offset: data.offset || null }, 200, request, env);
}

// Telegram helper
async function sendTelegram(token, chatId, text) {
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
  } catch (err) {
    console.error("Telegram send error:", err);
  }
}
