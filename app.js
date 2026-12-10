const SUPABASE_URL = "https://ewurltsiqdvxldskzikt.supabase.co/";
const SUPABASE_ANON_KEY = "sb_publishable_5Ce9CEXYUk1BneQF_txTyQ_ft1Dz-px";

// 관리자 이메일 목록 (소문자로 입력)
const ADMIN_EMAILS = [
  "hltlymanyt@gmail.com"
];

// 성인 커뮤니티 열람에 필요한 최소 포인트
const GAME_REQUIRED_POINTS = 10;
const POST_REWARD_POINTS = 0;
const COMMENT_REWARD_POINTS = 0;

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const authGate = document.getElementById("authGate");
const communityMain = document.getElementById("communityMain");
const navPointBadge = document.getElementById("navPointBadge");
const navUserBadge = document.getElementById("navUserBadge");
const navAdminBtn = document.getElementById("navAdminBtn");
const logoutBtn = document.getElementById("logoutBtn");
const usernameInput = document.getElementById("usernameInput");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const authStatus = document.getElementById("authStatus");

const logoHomeLink = document.getElementById("logoHomeLink");
const navHomeLink = document.getElementById("navHomeLink");
const navGalleryLink = document.getElementById("navGalleryLink");
const navBoardLink = document.getElementById("navBoardLink");

const boardListSection = document.getElementById("boardListSection");
const postDetailSection = document.getElementById("postDetailSection");
const adminSection = document.getElementById("adminSection");
const backToListBtn = document.getElementById("backToListBtn");
const adminBackToBoardBtn = document.getElementById("adminBackToBoardBtn");
const refreshAdminBtn = document.getElementById("refreshAdminBtn");
const refreshPointsBtn = document.getElementById("refreshPointsBtn");

const tabGeneralBtn = document.getElementById("tabGeneralBtn");
const tabGameBtn = document.getElementById("tabGameBtn");
const boardSectionTitle = document.getElementById("boardSectionTitle");
const currentBoardLabel = document.getElementById("currentBoardLabel");
const formPointText = document.getElementById("formPointText");

const gamePointLockBox = document.getElementById("gamePointLockBox");
const gameLockMessage = document.getElementById("gameLockMessage");
const lockCurrentPoints = document.getElementById("lockCurrentPoints");
const goGeneralFromLockBtn = document.getElementById("goGeneralFromLockBtn");
const boardContentArea = document.getElementById("boardContentArea");

const detailActions = document.getElementById("detailActions");
const detailPostCard = document.getElementById("detailPostCard");

const commentForm = document.getElementById("commentForm");
const commentInput = document.getElementById("commentInput");
const submitCommentBtn = document.getElementById("submitCommentBtn");
const commentStatus = document.getElementById("commentStatus");
const commentCount = document.getElementById("commentCount");
const commentList = document.getElementById("commentList");

const boardForm = document.getElementById("boardForm");
const currentAuthorName = document.getElementById("currentAuthorName");
const titleInput = document.getElementById("titleInput");
const contentInput = document.getElementById("contentInput");
const imageInput = document.getElementById("imageInput");
const selectedFilesInfo = document.getElementById("selectedFilesInfo");
const submitPostBtn = document.getElementById("submitPostBtn");
const statusText = document.getElementById("statusText");
const boardList = document.getElementById("boardList");

const adminPostCount = document.getElementById("adminPostCount");
const adminCommentCount = document.getElementById("adminCommentCount");
const adminMediaCount = document.getElementById("adminMediaCount");
const adminPointStatus = document.getElementById("adminPointStatus");
const adminPointList = document.getElementById("adminPointList");
const adminStatus = document.getElementById("adminStatus");
const adminPostList = document.getElementById("adminPostList");
const adminCommentList = document.getElementById("adminCommentList");

let currentUser = null;
let currentPostId = null;
let currentView = "list"; // "list" | "detail" | "admin"
let currentBoardType = "general"; // "general" | "game"
let currentUserPoints = 0;

function getBoardLabel(type) {
  return type === "game" ? "성인 커뮤니티" : "일반 커뮤니티";
}

function isAdminUser(user = currentUser) {
  const email = (user?.email || "").trim().toLowerCase();
  return Boolean(email && ADMIN_EMAILS.includes(email));
}

function canViewGameCommunity() {
  return isAdminUser() || currentUserPoints >= GAME_REQUIRED_POINTS;
}

function updatePointUI() {
  const label = isAdminUser() ? `${currentUserPoints} P (무제한 열람)` : `${currentUserPoints} P`;
  navPointBadge.textContent = label;
  formPointText.textContent = label;
  lockCurrentPoints.textContent = `${currentUserPoints} P`;
  gameLockMessage.innerHTML = `성인 커뮤니티 열람에는 <strong>${GAME_REQUIRED_POINTS} 포인트</strong>가 필요합니다. 현재 보유 포인트: <strong>${currentUserPoints} P</strong>`;
  tabGameBtn.textContent = canViewGameCommunity() ? "성인 커뮤니티" : `성인 커뮤니티 🔒 (${GAME_REQUIRED_POINTS}P)`;
}

async function ensureAndLoadUserPoints(user) {
  if (!user) {
    currentUserPoints = 0;
    updatePointUI();
    return;
  }

  const { data, error } = await sb
    .from("user_points")
    .select("points")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!error && data) {
    currentUserPoints = Number(data.points) || 0;
    updatePointUI();
    return;
  }

  // 최초 로그인 시 0포인트 행 생성
  const { data: inserted } = await sb
    .from("user_points")
    .upsert({
      user_id: user.id,
      username: getDisplayName(user),
      points: 0,
      updated_at: new Date().toISOString()
    })
    .select("points")
    .single();

  currentUserPoints = Number(inserted?.points) || 0;
  updatePointUI();
}

async function addPointsToUser(userId, username, delta) {
  if (!userId || !delta) return;

  const { data: existing } = await sb
    .from("user_points")
    .select("points")
    .eq("user_id", userId)
    .maybeSingle();

  const nextPoints = Math.max(0, (Number(existing?.points) || 0) + delta);

  const { error } = await sb
    .from("user_points")
    .upsert({
      user_id: userId,
      username: username || "유저",
      points: nextPoints,
      updated_at: new Date().toISOString()
    });

  if (error) throw error;

  if (currentUser && currentUser.id === userId) {
    currentUserPoints = nextPoints;
    updatePointUI();
  }
}

function setActiveBoardTab(type) {
  currentBoardType = type;
  const isGame = type === "game";

  tabGeneralBtn.classList.toggle("active", !isGame);
  tabGameBtn.classList.toggle("active", isGame);
  boardSectionTitle.textContent = getBoardLabel(type);
  currentBoardLabel.textContent = getBoardLabel(type);

  if (isGame && !canViewGameCommunity()) {
    gamePointLockBox.classList.remove("hidden");
    boardContentArea.classList.add("hidden");
    return;
  }

  gamePointLockBox.classList.add("hidden");
  boardContentArea.classList.remove("hidden");
  loadPosts();
}

tabGeneralBtn.addEventListener("click", () => {
  setActiveBoardTab("general");
});

tabGameBtn.addEventListener("click", () => {
  setActiveBoardTab("game");
});

goGeneralFromLockBtn.addEventListener("click", () => {
  setActiveBoardTab("general");
});

imageInput.addEventListener("change", () => {
  const count = imageInput.files ? imageInput.files.length : 0;
  selectedFilesInfo.textContent = count > 0
    ? `선택된 파일 ${count}개`
    : "사진 또는 동영상을 여러 개 동시에 선택할 수 있습니다.";
});

function getDisplayName(user) {
  if (!user) return "";
  return (
    user.user_metadata?.username ||
    user.email?.split("@")[0] ||
    "유저"
  );
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isVideoUrl(url, file) {
  if (file && file.type && file.type.startsWith("video/")) return true;
  if (!url) return false;
  const cleanUrl = url.split("?")[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v|ogg|ogv)$/.test(cleanUrl);
}

// 단일 URL 문자열과 JSON 배열 문자열(["url1", "url2"]) 모두 배열로 변환
function parseMediaUrls(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  const str = String(raw).trim();
  if (!str) return [];
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch (_e) {
      // JSON 파싱 실패 시 단일 문자열로 처리
    }
  }
  return [str];
}

function showBoardListView() {
  currentView = "list";
  currentPostId = null;
  postDetailSection.classList.add("hidden");
  adminSection.classList.add("hidden");
  boardListSection.classList.remove("hidden");
  setActiveBoardTab(currentBoardType);
}

window.openAdminPage = async function () {
  if (!currentUser || !isAdminUser()) {
    alert("관리자 계정만 접근할 수 있습니다.");
    return;
  }
  currentView = "admin";
  currentPostId = null;
  boardListSection.classList.add("hidden");
  postDetailSection.classList.add("hidden");
  adminSection.classList.remove("hidden");
  document.getElementById("board").scrollIntoView({ behavior: "smooth" });
  await Promise.all([loadAdminDashboard(), loadAdminPoints()]);
};

navAdminBtn.addEventListener("click", () => {
  window.openAdminPage();
});

adminBackToBoardBtn.addEventListener("click", () => {
  showBoardListView();
  document.getElementById("board").scrollIntoView({ behavior: "smooth" });
});

refreshAdminBtn.addEventListener("click", () => {
  if (isAdminUser()) {
    loadAdminDashboard();
  }
});

refreshPointsBtn.addEventListener("click", () => {
  if (isAdminUser()) {
    loadAdminPoints();
  }
});

[logoHomeLink, navHomeLink, navGalleryLink, navBoardLink].forEach((el) => {
  if (!el) return;
  el.addEventListener("click", () => {
    if (currentView !== "list") {
      showBoardListView();
    }
  });
});

backToListBtn.addEventListener("click", () => {
  showBoardListView();
  document.getElementById("board").scrollIntoView({ behavior: "smooth" });
});

async function updateAuthUI(user) {
  currentUser = user;
  if (user) {
    const name = getDisplayName(user);
    const admin = isAdminUser(user);
    navUserBadge.textContent = admin ? `${name} (관리자)` : `${name}님`;
    currentAuthorName.textContent = name;
    navAdminBtn.classList.toggle("hidden", !admin);
    authGate.classList.add("hidden");
    communityMain.classList.remove("hidden");

    await ensureAndLoadUserPoints(user);

    if (currentView === "admin" && admin) {
      window.openAdminPage();
    } else if (currentView === "detail" && currentPostId) {
      openPostDetail(currentPostId);
    } else {
      showBoardListView();
    }
  } else {
    currentPostId = null;
    currentView = "list";
    currentBoardType = "general";
    currentUserPoints = 0;
    updatePointUI();
    navAdminBtn.classList.add("hidden");
    navUserBadge.textContent = "유저";
    currentAuthorName.textContent = "";
    communityMain.classList.add("hidden");
    authGate.classList.remove("hidden");
    boardList.innerHTML = "";
    commentList.innerHTML = "";
    adminPostList.innerHTML = "";
    adminCommentList.innerHTML = "";
    adminPointList.innerHTML = "";
  }
}

async function initAuth() {
  const { data: { session } } = await sb.auth.getSession();
  await updateAuthUI(session?.user || null);

  sb.auth.onAuthStateChange(async (_event, session) => {
    await updateAuthUI(session?.user || null);
  });
}

signupBtn.addEventListener("click", async () => {
  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username) {
    authStatus.textContent = "회원가입 시 사용할 유저 이름을 입력해 주세요.";
    return;
  }
  if (!email || password.length < 6) {
    authStatus.textContent = "이메일과 6자 이상의 비밀번호를 입력해 주세요.";
    return;
  }

  authStatus.textContent = "회원가입 처리 중...";
  const { error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { username }
    }
  });

  if (error) {
    authStatus.textContent = "가입 오류: " + error.message;
  } else {
    authStatus.textContent = "가입 완료! 로그인 버튼을 눌러 커뮤니티에 입장하세요.";
  }
});

loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    authStatus.textContent = "이메일과 비밀번호를 입력해 주세요.";
    return;
  }

  authStatus.textContent = "로그인 중...";
  const { error } = await sb.auth.signInWithPassword({ email, password });

  if (error) {
    authStatus.textContent = "로그인 실패: " + error.message;
  } else {
    authStatus.textContent = "";
    usernameInput.value = "";
    emailInput.value = "";
    passwordInput.value = "";
  }
});

logoutBtn.addEventListener("click", async () => {
  await sb.auth.signOut();
});

async function uploadMedia(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const fallbackExt = file.type.startsWith("video/") ? "mp4" : "jpg";
  const safeExt = ext || fallbackExt;
  const filePath = `${currentUser.id}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await sb.storage
    .from("post-images")
    .upload(filePath, file, {
      contentType: file.type || undefined
    });

  if (error) throw error;

  const { data } = sb.storage
    .from("post-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

async function uploadMultipleMedia(files) {
  const urls = [];
  for (let i = 0; i < files.length; i += 1) {
    statusText.textContent = `미디어 업로드 중... (${i + 1}/${files.length})`;
    const url = await uploadMedia(files[i]);
    urls.push(url);
  }
  return urls;
}

async function loadPosts() {
  if (!currentUser) return;
  if (currentBoardType === "game" && !canViewGameCommunity()) {
    gamePointLockBox.classList.remove("hidden");
    boardContentArea.classList.add("hidden");
    return;
  }

  const { data: posts, error } = await sb
    .from("posts")
    .select("*")
    .eq("board_type", currentBoardType)
    .order("created_at", { ascending: false });

  if (error) {
    boardList.innerHTML = `<div class="post-row-card">불러오기 실패: ${escapeHtml(error.message)}</div>`;
    return;
  }

  if (!posts || posts.length === 0) {
    boardList.innerHTML = `<div class="post-row-card" style="color:#8b949e; justify-content:center;">아직 올라온 글이 없습니다.</div>`;
    return;
  }

  boardList.innerHTML = posts
    .map((post) => {
      const dateStr = new Date(post.created_at).toLocaleString("ko-KR");
      const mediaUrls = parseMediaUrls(post.image_url);
      let mediaPreview = "";

      if (mediaUrls.length > 0) {
        const firstImage = mediaUrls.find((u) => !isVideoUrl(u));
        const extraLabel = mediaUrls.length > 1 ? `+${mediaUrls.length - 1}` : "";

        if (firstImage) {
          mediaPreview = `
            <div class="post-row-media">
              <img class="post-row-thumb" src="${escapeHtml(firstImage)}" alt="${escapeHtml(post.title)}" />
              ${extraLabel ? `<span class="post-row-count">${extraLabel}</span>` : ""}
            </div>
          `;
        } else {
          const videoText = mediaUrls.length > 1 ? `▶ 동영상 ${mediaUrls.length}개` : "▶ 동영상";
          mediaPreview = `<span class="post-row-badge">${videoText}</span>`;
        }
      }

      return `
        <article class="post-row-card" onclick="openPostDetail('${post.id}')">
          <div class="post-row-main">
            <h3 class="post-row-title">${escapeHtml(post.title)}</h3>
            <div class="post-row-meta">작성자: <strong>${escapeHtml(post.author)}</strong> · ${escapeHtml(dateStr)}</div>
          </div>
          ${mediaPreview}
        </article>
      `;
    })
    .join("");
}

window.openPostDetail = async function (postId) {
  if (!currentUser) return;

  const { data: post, error } = await sb
    .from("posts")
    .select("*")
    .eq("id", postId)
    .single();

  if (error || !post) {
    alert("게시물을 찾을 수 없습니다.");
    return;
  }

  if ((post.board_type || "general") === "game" && !canViewGameCommunity()) {
    alert(`성인 커뮤니티 게시글 열람에는 ${GAME_REQUIRED_POINTS} 포인트가 필요합니다.`);
    setActiveBoardTab("game");
    return;
  }

  currentView = "detail";
  currentPostId = postId;

  boardListSection.classList.add("hidden");
  adminSection.classList.add("hidden");
  postDetailSection.classList.remove("hidden");
  detailActions.innerHTML = "";
  commentList.innerHTML = "";
  commentStatus.textContent = "";

  const dateStr = new Date(post.created_at).toLocaleString("ko-KR");
  const canDelete = currentUser && (currentUser.id === post.user_id || isAdminUser());
  const boardBadge = getBoardLabel(post.board_type || "general");
  const mediaUrls = parseMediaUrls(post.image_url);

  let mediaHtml = "";
  if (mediaUrls.length > 0) {
    const itemsHtml = mediaUrls
      .map((url) =>
        isVideoUrl(url)
          ? `<video class="detail-video" src="${escapeHtml(url)}" controls playsinline preload="metadata"></video>`
          : `<img class="detail-img" src="${escapeHtml(url)}" alt="${escapeHtml(post.title)}" />`
      )
      .join("");
    mediaHtml = `<div class="detail-media-list">${itemsHtml}</div>`;
  }

  detailActions.innerHTML = canDelete
    ? `<button type="button" class="del-btn" onclick="deletePost('${post.id}')">게시글 삭제</button>`
    : "";

  detailPostCard.innerHTML = `
    <h2>${escapeHtml(post.title)}</h2>
    <div class="post-meta">${escapeHtml(boardBadge)} · 작성자: <strong>${escapeHtml(post.author)}</strong> · ${escapeHtml(dateStr)}</div>
    ${mediaHtml}
    <p class="post-content">${escapeHtml(post.content)}</p>
  `;

  document.getElementById("board").scrollIntoView({ behavior: "smooth" });
  await loadComments(postId);
};

window.deletePost = async function (id) {
  if (!confirm("이 게시글을 삭제할까요?")) return;
  const { error } = await sb.from("posts").delete().eq("id", id);
  if (error) {
    alert("삭제 실패: " + error.message);
    return;
  }
  if (currentView === "admin") {
    await loadAdminDashboard();
  } else {
    showBoardListView();
  }
};

async function loadComments(postId) {
  const { data: comments, error } = await sb
    .from("comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) {
    commentStatus.textContent = "댓글 불러오기 실패: " + error.message;
    return;
  }

  const list = comments || [];
  commentCount.textContent = String(list.length);

  if (list.length === 0) {
    commentList.innerHTML = `<p class="status-text">아직 댓글이 없습니다. 첫 댓글을 남겨보세요!</p>`;
    return;
  }

  commentList.innerHTML = list
    .map((c) => {
      const dateStr = new Date(c.created_at).toLocaleString("ko-KR");
      const canDelete = currentUser && (currentUser.id === c.user_id || isAdminUser());

      return `
        <div class="comment-item">
          <div class="comment-top">
            <div>
              <span class="comment-author">${escapeHtml(c.author)}</span>
              <span class="comment-date">${escapeHtml(dateStr)}</span>
            </div>
            ${canDelete ? `<button type="button" class="del-btn" onclick="deleteComment('${c.id}')">삭제</button>` : ""}
          </div>
          <p class="comment-body">${escapeHtml(c.content)}</p>
        </div>
      `;
    })
    .join("");
}

window.deleteComment = async function (commentId) {
  if (!confirm("댓글을 삭제할까요?")) return;
  const { error } = await sb.from("comments").delete().eq("id", commentId);
  if (error) {
    alert("댓글 삭제 실패: " + error.message);
    return;
  }
  if (currentView === "admin") {
    await loadAdminDashboard();
  } else if (currentPostId) {
    await loadComments(currentPostId);
  }
};

async function loadAdminPoints() {
  if (!currentUser || !isAdminUser()) return;
  adminPointStatus.textContent = "회원 포인트 목록을 불러오는 중...";

  const { data, error } = await sb
    .from("user_points")
    .select("*")
    .order("points", { ascending: false });

  if (error) {
    adminPointStatus.textContent = "포인트 목록 불러오기 실패: " + error.message;
    return;
  }

  adminPointStatus.textContent = "";
  const rows = data || [];

  if (rows.length === 0) {
    adminPointList.innerHTML = `<p class="status-text">등록된 포인트 데이터가 없습니다.</p>`;
    return;
  }

  adminPointList.innerHTML = rows
    .map((row) => `
      <div class="admin-row">
        <div class="admin-row-info">
          <div class="admin-row-title">${escapeHtml(row.username || row.user_id)} · <strong>${Number(row.points) || 0} P</strong></div>
          <div class="admin-row-sub">ID: ${escapeHtml(row.user_id)}</div>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn-sub" onclick="adjustUserPoints('${row.user_id}', '${escapeHtml(row.username || "유저")}', 10)">+10P</button>
          <button type="button" class="del-btn" onclick="adjustUserPoints('${row.user_id}', '${escapeHtml(row.username || "유저")}', -10)">-10P</button>
        </div>
      </div>
    `)
    .join("");
}

window.adjustUserPoints = async function (userId, username, delta) {
  if (!isAdminUser()) return;
  try {
    await addPointsToUser(userId, username, delta);
    await loadAdminPoints();
  } catch (err) {
    alert("포인트 변경 실패: " + err.message);
  }
};

async function loadAdminDashboard() {
  if (!currentUser || !isAdminUser()) return;

  adminStatus.textContent = "관리자 데이터를 불러오는 중...";

  const [postsRes, commentsRes] = await Promise.all([
    sb.from("posts").select("*").order("created_at", { ascending: false }),
    sb.from("comments").select("*").order("created_at", { ascending: false })
  ]);

  if (postsRes.error || commentsRes.error) {
    adminStatus.textContent = "불러오기 실패: " + (postsRes.error?.message || commentsRes.error?.message);
    return;
  }

  const posts = postsRes.data || [];
  const comments = commentsRes.data || [];
  const mediaPostsCount = posts.filter((p) => parseMediaUrls(p.image_url).length > 0).length;

  adminPostCount.textContent = String(posts.length);
  adminCommentCount.textContent = String(comments.length);
  adminMediaCount.textContent = String(mediaPostsCount);
  adminStatus.textContent = "";

  if (posts.length === 0) {
    adminPostList.innerHTML = `<p class="status-text">등록된 게시글이 없습니다.</p>`;
  } else {
    adminPostList.innerHTML = posts
      .map((post) => {
        const dateStr = new Date(post.created_at).toLocaleString("ko-KR");
        const boardBadge = getBoardLabel(post.board_type || "general");
        const mediaUrls = parseMediaUrls(post.image_url);
        const mediaTag = mediaUrls.length > 0 ? ` · 미디어 ${mediaUrls.length}개` : "";

        return `
          <div class="admin-row">
            <div class="admin-row-info">
              <div class="admin-row-title">${escapeHtml(post.title)}</div>
              <div class="admin-row-sub">[${escapeHtml(boardBadge)}] 작성자: ${escapeHtml(post.author)} · ${escapeHtml(dateStr)}${mediaTag}</div>
            </div>
            <div class="admin-row-actions">
              <button type="button" class="btn-sub" onclick="openPostDetail('${post.id}')">보기</button>
              <button type="button" class="del-btn" onclick="deletePost('${post.id}')">삭제</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (comments.length === 0) {
    adminCommentList.innerHTML = `<p class="status-text">등록된 댓글이 없습니다.</p>`;
  } else {
    adminCommentList.innerHTML = comments
      .map((c) => {
        const dateStr = new Date(c.created_at).toLocaleString("ko-KR");
        return `
          <div class="admin-row">
            <div class="admin-row-info">
              <div class="admin-row-title">${escapeHtml(c.content)}</div>
              <div class="admin-row-sub">작성자: ${escapeHtml(c.author)} · ${escapeHtml(dateStr)}</div>
            </div>
            <div class="admin-row-actions">
              <button type="button" class="del-btn" onclick="deleteComment('${c.id}')">삭제</button>
            </div>
          </div>
        `;
      })
      .join("");
  }
}

commentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser || !currentPostId) return;

  const content = commentInput.value.trim();
  if (!content) return;

  submitCommentBtn.disabled = true;
  commentStatus.textContent = "댓글 등록 중...";

  try {
    const authorName = getDisplayName(currentUser);
    const { error } = await sb.from("comments").insert({
      post_id: currentPostId,
      user_id: currentUser.id,
      author: authorName,
      content
    });

    if (error) throw error;

    await addPointsToUser(currentUser.id, authorName, COMMENT_REWARD_POINTS);

    commentInput.value = "";
    commentStatus.textContent = COMMENT_REWARD_POINTS > 0
      ? `댓글 등록 완료! (+${COMMENT_REWARD_POINTS} P)`
      : "댓글 등록 완료!";
    setTimeout(() => (commentStatus.textContent = ""), 2000);
    await loadComments(currentPostId);
  } catch (err) {
    commentStatus.textContent = "댓글 오류: " + err.message;
  } finally {
    submitCommentBtn.disabled = false;
  }
});

boardForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const files = Array.from(imageInput.files || []);

  if (!title || !content) return;

  submitPostBtn.disabled = true;
  statusText.textContent = files.length > 0 ? "미디어 업로드 및 등록 중..." : "등록 중...";

  try {
    let imageUrlValue = null;
    if (files.length === 1) {
      imageUrlValue = await uploadMedia(files[0]);
    } else if (files.length > 1) {
      const urls = await uploadMultipleMedia(files);
      imageUrlValue = JSON.stringify(urls);
    }

    const authorName = getDisplayName(currentUser);
    const { error } = await sb.from("posts").insert({
      user_id: currentUser.id,
      author: authorName,
      title,
      content,
      image_url: imageUrlValue,
      board_type: currentBoardType
    });

    if (error) throw error;

    await addPointsToUser(currentUser.id, authorName, POST_REWARD_POINTS);

    titleInput.value = "";
    contentInput.value = "";
    imageInput.value = "";
    selectedFilesInfo.textContent = "사진 또는 동영상을 여러 개 동시에 선택할 수 있습니다.";
    statusText.textContent = POST_REWARD_POINTS > 0
      ? `등록 완료! (+${POST_REWARD_POINTS} P)`
      : "등록 완료!";
    setTimeout(() => (statusText.textContent = ""), 2000);
    await loadPosts();
  } catch (err) {
    statusText.textContent = "오류: " + err.message;
  } finally {
    submitPostBtn.disabled = false;
  }
});

initAuth();