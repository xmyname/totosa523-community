const SUPABASE_URL = "https://ewurltsiqdvxldskzikt.supabase.co/";
const SUPABASE_ANON_KEY = "sb_publishable_5Ce9CEXYUk1BneQF_txTyQ_ft1Dz-px";

const ADMIN_EMAILS = ["hltlymanyt@gmail.com"];
const GAME_REQUIRED_POINTS = 1000;
const ADULT_POST_VIEW_COST = 10;
const POST_REWARD_POINTS = 0;
const COMMENT_REWARD_POINTS = 0;

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM refs
const authGate = document.getElementById("authGate");
const communityMain = document.getElementById("communityMain");
const sidebar = document.getElementById("sidebar");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");

const navPointBadge = document.getElementById("navPointBadge");
const navUserBadge = document.getElementById("navUserBadge");
const navAdminBtn = document.getElementById("navAdminBtn");
const sideAdminLink = document.getElementById("sideAdminLink");
const sideLockTag = document.getElementById("sideLockTag");
const logoutBtn = document.getElementById("logoutBtn");

const usernameInput = document.getElementById("usernameInput");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const authStatus = document.getElementById("authStatus");

const globalSearchInput = document.getElementById("globalSearchInput");
const noticeText = document.getElementById("noticeText");
const noticeInput = document.getElementById("noticeInput");
const saveNoticeBtn = document.getElementById("saveNoticeBtn");

const routeTag = document.getElementById("routeTag");
const routeTitle = document.getElementById("routeTitle");
const routeDesc = document.getElementById("routeDesc");

const gamePointLockBox = document.getElementById("gamePointLockBox");
const gameLockMessage = document.getElementById("gameLockMessage");
const lockCurrentPoints = document.getElementById("lockCurrentPoints");
const goGeneralFromLockBtn = document.getElementById("goGeneralFromLockBtn");
const boardContentArea = document.getElementById("boardContentArea");

const openComposerBtn = document.getElementById("openComposerBtn");
const cancelComposerBtn = document.getElementById("cancelComposerBtn");
const boardForm = document.getElementById("boardForm");
const currentAuthorName = document.getElementById("currentAuthorName");
const formPointText = document.getElementById("formPointText");
const composeBoardSelect = document.getElementById("composeBoardSelect");
const composePrefixSelect = document.getElementById("composePrefixSelect");
const titleInput = document.getElementById("titleInput");
const contentInput = document.getElementById("contentInput");
const imageInput = document.getElementById("imageInput");
const selectedFilesInfo = document.getElementById("selectedFilesInfo");
const uploadPreviewGrid = document.getElementById("uploadPreviewGrid");
const submitPostBtn = document.getElementById("submitPostBtn");
const statusText = document.getElementById("statusText");

const sortSelect = document.getElementById("sortSelect");
const boardList = document.getElementById("boardList");

const backToListBtn = document.getElementById("backToListBtn");
const detailActions = document.getElementById("detailActions");
const detailPostCard = document.getElementById("detailPostCard");
const commentForm = document.getElementById("commentForm");
const commentInput = document.getElementById("commentInput");
const submitCommentBtn = document.getElementById("submitCommentBtn");
const commentStatus = document.getElementById("commentStatus");
const commentCount = document.getElementById("commentCount");
const commentList = document.getElementById("commentList");

const dynamicGalleryGrid = document.getElementById("dynamicGalleryGrid");
const arcadePointBadge = document.getElementById("arcadePointBadge");
const rankingList = document.getElementById("rankingList");
const railTopPoints = document.getElementById("railTopPoints");
const refreshRankingBtn = document.getElementById("refreshRankingBtn");

const profileTitle = document.getElementById("profileTitle");
const profilePoints = document.getElementById("profilePoints");
const profilePostCount = document.getElementById("profilePostCount");
const profileBookmarkCount = document.getElementById("profileBookmarkCount");
const bookmarkedPostList = document.getElementById("bookmarkedPostList");
const myPostList = document.getElementById("myPostList");

const adminSection = document.getElementById("routeAdmin");
const adminBackToBoardBtn = document.getElementById("adminBackToBoardBtn");
const refreshAdminBtn = document.getElementById("refreshAdminBtn");
const refreshPointsBtn = document.getElementById("refreshPointsBtn");
const adminPostCount = document.getElementById("adminPostCount");
const adminCommentCount = document.getElementById("adminCommentCount");
const adminMediaCount = document.getElementById("adminMediaCount");
const adminPointStatus = document.getElementById("adminPointStatus");
const adminPointList = document.getElementById("adminPointList");
const adminStatus = document.getElementById("adminStatus");
const adminPostList = document.getElementById("adminPostList");
const adminCommentList = document.getElementById("adminCommentList");

const sideTotalPosts = document.getElementById("sideTotalPosts");
const sideTotalMedia = document.getElementById("sideTotalMedia");

const lightboxModal = document.getElementById("lightboxModal");
const lightboxStage = document.getElementById("lightboxStage");

let currentUser = null;
let currentRoute = "feed"; // feed | general | game | detail | gallery | arcade | ranking | profile | admin
let previousBoardRoute = "feed";
let currentPostId = null;
let currentUserPoints = 0;
let activePrefix = "ALL";
let allPostsCache = [];
let commentCountsMap = {};
let lightboxItems = [];
let lightboxIndex = 0;
let currentDice = Math.floor(Math.random() * 6) + 1;

const STORAGE_KEYS = {
  likes: "t523_likes_v1",
  bookmarks: "t523_bookmarks_v1",
  notice: "t523_notice_v1"
};

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function initNotice() {
  const saved = localStorage.getItem(STORAGE_KEYS.notice);
  if (saved) noticeText.textContent = saved;
  if (noticeInput) noticeInput.value = noticeText.textContent;
}

saveNoticeBtn?.addEventListener("click", () => {
  const val = noticeInput.value.trim();
  if (!val) return;
  localStorage.setItem(STORAGE_KEYS.notice, val);
  noticeText.textContent = val;
  alert("공지 배너가 저장되었습니다.");
});

function isAdminUser(user = currentUser) {
  const email = (user?.email || "").trim().toLowerCase();
  return Boolean(email && ADMIN_EMAILS.includes(email));
}

function canViewGameCommunity() {
  return isAdminUser() || currentUserPoints >= GAME_REQUIRED_POINTS;
}

function getDisplayName(user) {
  if (!user) return "";
  return user.user_metadata?.username || user.email?.split("@")[0] || "유저";
}

function getBoardLabel(type) {
  return type === "game" ? "성인 커뮤니티" : "일반 커뮤니티";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isVideoUrl(url, file) {
  if (file?.type?.startsWith("video/")) return true;
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v|ogg|ogv)$/i.test(url.split("?")[0]);
}

function parseMediaUrls(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  const str = String(raw).trim();
  if (!str) return [];
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {}
  }
  return [str];
}

function splitPrefix(title) {
  const match = String(title || "").match(/^\[(잡담|정보|미디어|질문)\]\s*(.*)$/);
  if (match) return { prefix: match[1], cleanTitle: match[2] || title };
  return { prefix: "잡담", cleanTitle: title };
}

function updatePointUI() {
  const label = isAdminUser() ? `${currentUserPoints} P (ADMIN)` : `${currentUserPoints} P`;
  navPointBadge.textContent = label;
  formPointText.textContent = label;
  if (arcadePointBadge) arcadePointBadge.textContent = label;
  lockCurrentPoints.textContent = `${currentUserPoints} P`;
  gameLockMessage.innerHTML = `성인 커뮤니티 진입에는 <strong>${GAME_REQUIRED_POINTS} 포인트</strong> 이상이 필요하며, 게시글 열람 시마다 <strong>-${ADULT_POST_VIEW_COST} P</strong>가 차감됩니다. 현재 보유 포인트: <strong>${currentUserPoints} P</strong>`;
  sideLockTag.textContent = canViewGameCommunity() ? "OPEN" : `${GAME_REQUIRED_POINTS}P`;
}

async function ensureAndLoadUserPoints(user) {
  if (!user) {
    currentUserPoints = 0;
    updatePointUI();
    return;
  }
  const { data } = await sb.from("user_points").select("points").eq("user_id", user.id).maybeSingle();
  if (data) {
    currentUserPoints = Number(data.points) || 0;
    updatePointUI();
    return;
  }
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
  const { data: existing } = await sb.from("user_points").select("points").eq("user_id", userId).maybeSingle();
  const nextPoints = Math.max(0, (Number(existing?.points) || 0) + delta);
  const { error } = await sb.from("user_points").upsert({
    user_id: userId,
    username: username || "유저",
    points: nextPoints,
    updated_at: new Date().toISOString()
  });
  if (error) throw error;
  if (currentUser?.id === userId) {
    currentUserPoints = nextPoints;
    updatePointUI();
  }
}

function showRoute(route) {
  currentRoute = route;
  sidebar.classList.remove("open");

  document.querySelectorAll(".side-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.route === route);
  });

  document.querySelectorAll(".route-view").forEach((sec) => sec.classList.add("hidden"));

  if (route === "feed" || route === "general" || route === "game") {
    previousBoardRoute = route;
    document.getElementById("routeBoard").classList.remove("hidden");
    composeBoardSelect.value = route === "game" ? "game" : "general";

    if (route === "feed") {
      routeTag.textContent = "NEXUS FEED";
      routeTitle.textContent = "통합 피드";
      routeDesc.textContent = "전체 커뮤니티 게시글과 다중 미디어를 탐색합니다.";
    } else if (route === "general") {
      routeTag.textContent = "GENERAL";
      routeTitle.textContent = "일반 커뮤니티";
      routeDesc.textContent = "자유로운 잡담, 정보 공유, 질문 공간입니다.";
    } else {
      routeTag.textContent = "ADULT / VIP";
      routeTitle.textContent = "성인 커뮤니티";
      routeDesc.textContent = "1000 P 이상 진입 가능 · 게시글 열람 시 -10 P 차감";
    }

    if (route === "game" && !canViewGameCommunity()) {
      gamePointLockBox.classList.remove("hidden");
      boardContentArea.classList.add("hidden");
    } else {
      gamePointLockBox.classList.add("hidden");
      boardContentArea.classList.remove("hidden");
      renderFilteredPosts();
    }
  } else if (route === "detail") {
    document.getElementById("routeDetail").classList.remove("hidden");
  } else if (route === "gallery") {
    document.getElementById("routeGallery").classList.remove("hidden");
    renderGalleryWall();
  } else if (route === "arcade") {
    document.getElementById("routeArcade").classList.remove("hidden");
    updatePointUI();
  } else if (route === "ranking") {
    document.getElementById("routeRanking").classList.remove("hidden");
    loadRanking();
  } else if (route === "profile") {
    document.getElementById("routeProfile").classList.remove("hidden");
    renderProfile();
  } else if (route === "admin") {
    if (!isAdminUser()) return alert("관리자만 접근할 수 있습니다.");
    adminSection.classList.remove("hidden");
    Promise.all([loadAdminDashboard(), loadAdminPoints()]);
  }
}

document.querySelectorAll(".side-link").forEach((btn) => {
  btn.addEventListener("click", () => showRoute(btn.dataset.route));
});

mobileMenuBtn?.addEventListener("click", () => sidebar.classList.toggle("open"));
navAdminBtn.addEventListener("click", () => showRoute("admin"));
adminBackToBoardBtn.addEventListener("click", () => showRoute(previousBoardRoute));
backToListBtn.addEventListener("click", () => showRoute(previousBoardRoute));
goGeneralFromLockBtn.addEventListener("click", () => showRoute("general"));
refreshRankingBtn.addEventListener("click", loadRanking);
refreshAdminBtn.addEventListener("click", loadAdminDashboard);
refreshPointsBtn.addEventListener("click", loadAdminPoints);

openComposerBtn.addEventListener("click", () => boardForm.classList.toggle("hidden"));
cancelComposerBtn.addEventListener("click", () => boardForm.classList.add("hidden"));

globalSearchInput.addEventListener("input", () => {
  if (["feed", "general", "game"].includes(currentRoute)) renderFilteredPosts();
});

sortSelect.addEventListener("change", renderFilteredPosts);

document.querySelectorAll("#prefixFilterGroup .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#prefixFilterGroup .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activePrefix = chip.dataset.prefix;
    renderFilteredPosts();
  });
});

imageInput.addEventListener("change", () => {
  const files = Array.from(imageInput.files || []);
  selectedFilesInfo.textContent = files.length
    ? `선택된 파일 ${files.length}개`
    : "사진 또는 동영상을 여러 개 동시에 선택할 수 있습니다.";
  uploadPreviewGrid.innerHTML = "";
  files.slice(0, 8).forEach((file) => {
    const url = URL.createObjectURL(file);
    if (file.type.startsWith("video/")) {
      const v = document.createElement("video");
      v.src = url;
      v.className = "preview-thumb";
      v.muted = true;
      uploadPreviewGrid.appendChild(v);
    } else {
      const img = document.createElement("img");
      img.src = url;
      img.className = "preview-thumb";
      uploadPreviewGrid.appendChild(img);
    }
  });
});

window.openLightbox = function (urls, startIndex = 0) {
  lightboxItems = urls;
  lightboxIndex = startIndex;
  renderLightbox();
  lightboxModal.classList.remove("hidden");
};

window.closeLightbox = function (e) {
  if (e && e.target !== lightboxModal && !e.target.classList.contains("lightbox-close")) return;
  lightboxModal.classList.add("hidden");
  lightboxStage.innerHTML = "";
};

window.stepLightbox = function (delta) {
  if (!lightboxItems.length) return;
  lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
  renderLightbox();
};

function renderLightbox() {
  const url = lightboxItems[lightboxIndex];
  if (!url) return;
  lightboxStage.innerHTML = isVideoUrl(url)
    ? `<video src="${escapeHtml(url)}" controls autoplay playsinline></video>`
    : `<img src="${escapeHtml(url)}" alt="미리보기" />`;
}

window.toggleLike = function (postId) {
  const likes = readJson(STORAGE_KEYS.likes, {});
  likes[postId] = !likes[postId];
  writeJson(STORAGE_KEYS.likes, likes);
  renderFilteredPosts();
};

window.toggleBookmark = function (postId) {
  const bm = readJson(STORAGE_KEYS.bookmarks, []);
  const exists = bm.includes(postId);
  const next = exists ? bm.filter((id) => id !== postId) : [...bm, postId];
  writeJson(STORAGE_KEYS.bookmarks, next);
  renderFilteredPosts();
};

async function updateAuthUI(user) {
  currentUser = user;
  if (!user) {
    authGate.classList.remove("hidden");
    communityMain.classList.add("hidden");
    return;
  }
  const name = getDisplayName(user);
  const admin = isAdminUser(user);
  navUserBadge.textContent = admin ? `${name} (ADMIN)` : `${name}님`;
  currentAuthorName.textContent = name;
  navAdminBtn.classList.toggle("hidden", !admin);
  sideAdminLink.classList.toggle("hidden", !admin);

  authGate.classList.add("hidden");
  communityMain.classList.remove("hidden");

  await ensureAndLoadUserPoints(user);
  await loadAllPosts();
  await loadRanking();
  showRoute(currentRoute);
}

async function initAuth() {
  const diceEl = document.getElementById("currentDiceVal");
  if (diceEl) diceEl.textContent = String(currentDice);
  initNotice();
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
  if (!username) return (authStatus.textContent = "유저 이름을 입력해 주세요.");
  if (!email || password.length < 6) return (authStatus.textContent = "이메일과 6자 이상 비밀번호를 입력해 주세요.");

  authStatus.textContent = "회원가입 중...";
  const { error } = await sb.auth.signUp({ email, password, options: { data: { username } } });
  authStatus.textContent = error ? "가입 오류: " + error.message : "가입 완료! 로그인해 주세요.";
});

loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  if (!email || !password) return (authStatus.textContent = "이메일과 비밀번호를 입력해 주세요.");
  authStatus.textContent = "로그인 중...";
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) authStatus.textContent = "로그인 실패: " + error.message;
  else authStatus.textContent = "";
});

logoutBtn.addEventListener("click", () => sb.auth.signOut());

async function uploadMedia(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase() || (file.type.startsWith("video/") ? "mp4" : "jpg");
  const filePath = `${currentUser.id}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from("post-images").upload(filePath, file, { contentType: file.type || undefined });
  if (error) throw error;
  return sb.storage.from("post-images").getPublicUrl(filePath).data.publicUrl;
}

async function loadAllPosts() {
  const [postsRes, commentsRes] = await Promise.all([
    sb.from("posts").select("*").order("created_at", { ascending: false }),
    sb.from("comments").select("post_id")
  ]);

  allPostsCache = postsRes.data || [];
  commentCountsMap = {};
  (commentsRes.data || []).forEach((c) => {
    commentCountsMap[c.post_id] = (commentCountsMap[c.post_id] || 0) + 1;
  });

  const mediaTotal = allPostsCache.reduce((sum, p) => sum + parseMediaUrls(p.image_url).length, 0);
  sideTotalPosts.textContent = String(allPostsCache.length);
  sideTotalMedia.textContent = String(mediaTotal);

  renderFilteredPosts();
}

function renderFilteredPosts() {
  const query = (globalSearchInput.value || "").trim().toLowerCase();
  const likes = readJson(STORAGE_KEYS.likes, {});
  const bookmarks = readJson(STORAGE_KEYS.bookmarks, []);

  let list = allPostsCache.filter((p) => {
    const type = p.board_type || "general";
    if (currentRoute === "general" && type !== "general") return false;
    if (currentRoute === "game") {
      if (!canViewGameCommunity()) return false;
      if (type !== "game") return false;
    }
    if (currentRoute === "feed" && type === "game" && !canViewGameCommunity()) return false;

    const { prefix } = splitPrefix(p.title);
    if (activePrefix !== "ALL" && prefix !== activePrefix) return false;

    if (query) {
      const hay = `${p.title} ${p.content} ${p.author}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sort = sortSelect.value;
  if (sort === "comments") {
    list.sort((a, b) => (commentCountsMap[b.id] || 0) - (commentCountsMap[a.id] || 0));
  } else if (sort === "likes") {
    list.sort((a, b) => (likes[b.id] ? 1 : 0) - (likes[a.id] ? 1 : 0));
  }

  if (!list.length) {
    boardList.innerHTML = `<div class="post-card" style="color:var(--muted); text-align:center;">조건에 맞는 게시글이 없습니다.</div>`;
    return;
  }

  boardList.innerHTML = list
    .map((post) => {
      const { prefix, cleanTitle } = splitPrefix(post.title);
      const mediaUrls = parseMediaUrls(post.image_url);
      const liked = Boolean(likes[post.id]);
      const bookmarked = bookmarks.includes(post.id);
      const cCount = commentCountsMap[post.id] || 0;
      const encodedUrls = escapeHtml(JSON.stringify(mediaUrls));

      const mediaHtml = mediaUrls.length
        ? `<div class="post-media-strip">${mediaUrls
            .slice(0, 4)
            .map((url, idx) =>
              isVideoUrl(url)
                ? `<video class="post-media-item" src="${escapeHtml(url)}" muted playsinline onclick="openLightbox(${encodedUrls}, ${idx})"></video>`
                : `<img class="post-media-item" src="${escapeHtml(url)}" alt="${escapeHtml(cleanTitle)}" onclick="openLightbox(${encodedUrls}, ${idx})" />`
            )
            .join("")}</div>`
        : "";

      return `
        <article class="post-card">
          <div class="post-card-head">
            <div class="btn-row">
              <span class="prefix-pill">[${escapeHtml(prefix)}]</span>
              <span class="board-pill">${escapeHtml(getBoardLabel(post.board_type || "general"))}</span>
            </div>
            <span style="font-size:0.78rem; color:var(--muted);">${escapeHtml(new Date(post.created_at).toLocaleString("ko-KR"))}</span>
          </div>
          <h3 class="post-card-title" onclick="openPostDetail('${post.id}')">${escapeHtml(cleanTitle)}</h3>
          <p class="post-card-excerpt" onclick="openPostDetail('${post.id}')">${escapeHtml(post.content)}</p>
          ${mediaHtml}
          <div class="post-card-footer">
            <span>작성자: <strong>${escapeHtml(post.author)}</strong> · 댓글 ${cCount}</span>
            <div class="btn-row">
              <button type="button" class="action-btn ${liked ? "active" : ""}" onclick="toggleLike('${post.id}')">▲ 추천 ${liked ? 1 : 0}</button>
              <button type="button" class="action-btn ${bookmarked ? "active" : ""}" onclick="toggleBookmark('${post.id}')">${bookmarked ? "★ 저장됨" : "☆ 북마크"}</button>
              <button type="button" class="action-btn" onclick="openPostDetail('${post.id}')">상세보기</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

window.openPostDetail = async function (postId) {
  const { data: post, error } = await sb.from("posts").select("*").eq("id", postId).single();
  if (error || !post) return alert("게시물을 찾을 수 없습니다.");

  const isAdultPost = (post.board_type || "general") === "game";

  if (isAdultPost && !isAdminUser()) {
    if (currentUserPoints < GAME_REQUIRED_POINTS) {
      alert(`성인 커뮤니티 게시글 열람에는 총 ${GAME_REQUIRED_POINTS} 포인트 이상이 필요합니다.`);
      return showRoute("game");
    }
    if (currentUserPoints < ADULT_POST_VIEW_COST) {
      alert(`포인트가 부족합니다. (열람 비용: ${ADULT_POST_VIEW_COST} P)`);
      return showRoute("arcade");
    }
    const confirmed = confirm(`이 성인 커뮤니티 게시글을 열람하면 ${ADULT_POST_VIEW_COST} P가 차감됩니다. 계속할까요?`);
    if (!confirmed) return;

    await addPointsToUser(currentUser.id, getDisplayName(currentUser), -ADULT_POST_VIEW_COST);
    await loadRanking();
  }

  currentPostId = postId;
  showRoute("detail");

  const mediaUrls = parseMediaUrls(post.image_url);
  const encodedUrls = escapeHtml(JSON.stringify(mediaUrls));
  const canDelete = currentUser && (currentUser.id === post.user_id || isAdminUser());

  detailActions.innerHTML = canDelete
    ? `<button type="button" class="del-btn" onclick="deletePost('${post.id}')">게시글 삭제</button>`
    : "";

  const mediaHtml = mediaUrls.length
    ? `<div class="detail-media-list">${mediaUrls
        .map((url, idx) =>
          isVideoUrl(url)
            ? `<video class="detail-video" src="${escapeHtml(url)}" controls playsinline onclick="openLightbox(${encodedUrls}, ${idx})"></video>`
            : `<img class="detail-img" src="${escapeHtml(url)}" alt="${escapeHtml(post.title)}" onclick="openLightbox(${encodedUrls}, ${idx})" />`
        )
        .join("")}</div>`
    : "";

  detailPostCard.innerHTML = `
    <span class="tag">${escapeHtml(getBoardLabel(post.board_type || "general"))}</span>
    <h2 style="margin-top:8px;">${escapeHtml(post.title)}</h2>
    <p class="file-hint">작성자 <strong>${escapeHtml(post.author)}</strong> · ${escapeHtml(new Date(post.created_at).toLocaleString("ko-KR"))}</p>
    ${mediaHtml}
    <p class="post-content">${escapeHtml(post.content)}</p>
  `;

  await loadComments(postId);
};

window.deletePost = async function (id) {
  if (!confirm("이 게시글을 삭제할까요?")) return;
  const { error } = await sb.from("posts").delete().eq("id", id);
  if (error) return alert("삭제 실패: " + error.message);
  await loadAllPosts();
  if (currentRoute === "admin") await loadAdminDashboard();
  else showRoute(previousBoardRoute);
};

async function loadComments(postId) {
  const { data } = await sb.from("comments").select("*").eq("post_id", postId).order("created_at", { ascending: true });
  const list = data || [];
  commentCount.textContent = String(list.length);
  commentList.innerHTML = list.length
    ? list
        .map((c) => {
          const canDelete = currentUser && (currentUser.id === c.user_id || isAdminUser());
          return `
            <div class="comment-item">
              <div>
                <strong style="color:#a5b4fc;">${escapeHtml(c.author)}</strong>
                <span style="color:var(--muted); font-size:0.78rem;">· ${escapeHtml(new Date(c.created_at).toLocaleString("ko-KR"))}</span>
                <p style="margin-top:4px;">${escapeHtml(c.content)}</p>
              </div>
              ${canDelete ? `<button type="button" class="del-btn" onclick="deleteComment('${c.id}')">삭제</button>` : ""}
            </div>
          `;
        })
        .join("")
    : `<p class="status-text">첫 댓글을 남겨보세요.</p>`;
}

window.deleteComment = async function (id) {
  if (!confirm("댓글을 삭제할까요?")) return;
  const { error } = await sb.from("comments").delete().eq("id", id);
  if (error) return alert("삭제 실패: " + error.message);
  if (currentRoute === "admin") await loadAdminDashboard();
  else if (currentPostId) await loadComments(currentPostId);
};

commentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser || !currentPostId) return;
  const content = commentInput.value.trim();
  if (!content) return;
  submitCommentBtn.disabled = true;
  try {
    const author = getDisplayName(currentUser);
    const { error } = await sb.from("comments").insert({ post_id: currentPostId, user_id: currentUser.id, author, content });
    if (error) throw error;
    await addPointsToUser(currentUser.id, author, COMMENT_REWARD_POINTS);
    commentInput.value = "";
    await loadComments(currentPostId);
    await loadAllPosts();
  } catch (err) {
    commentStatus.textContent = "오류: " + err.message;
  } finally {
    submitCommentBtn.disabled = false;
  }
});

boardForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const title = `[${composePrefixSelect.value}] ${titleInput.value.trim()}`;
  const content = contentInput.value.trim();
  const files = Array.from(imageInput.files || []);
  const boardType = composeBoardSelect.value;

  submitPostBtn.disabled = true;
  statusText.textContent = files.length ? "미디어 업로드 중..." : "등록 중...";

  try {
    let imageUrlValue = null;
    if (files.length === 1) {
      imageUrlValue = await uploadMedia(files[0]);
    } else if (files.length > 1) {
      const urls = [];
      for (let i = 0; i < files.length; i += 1) {
        statusText.textContent = `업로드 중 (${i + 1}/${files.length})`;
        urls.push(await uploadMedia(files[i]));
      }
      imageUrlValue = JSON.stringify(urls);
    }

    const author = getDisplayName(currentUser);
    const { error } = await sb.from("posts").insert({
      user_id: currentUser.id,
      author,
      title,
      content,
      image_url: imageUrlValue,
      board_type: boardType
    });
    if (error) throw error;

    await addPointsToUser(currentUser.id, author, POST_REWARD_POINTS);
    titleInput.value = "";
    contentInput.value = "";
    imageInput.value = "";
    uploadPreviewGrid.innerHTML = "";
    selectedFilesInfo.textContent = "사진 또는 동영상을 여러 개 동시에 선택할 수 있습니다.";
    statusText.textContent = "등록 완료!";
    boardForm.classList.add("hidden");
    await loadAllPosts();
    showRoute(boardType === "game" ? "game" : "feed");
  } catch (err) {
    statusText.textContent = "오류: " + err.message;
  } finally {
    submitPostBtn.disabled = false;
  }
});

function renderGalleryWall() {
  const tiles = [];
  allPostsCache.forEach((p) => {
    if ((p.board_type || "general") === "game" && !canViewGameCommunity()) return;
    const urls = parseMediaUrls(p.image_url);
    const encoded = escapeHtml(JSON.stringify(urls));
    urls.forEach((url, idx) => {
      tiles.push(
        isVideoUrl(url)
          ? `<video class="media-tile" src="${escapeHtml(url)}" muted playsinline onclick="openLightbox(${encoded}, ${idx})"></video>`
          : `<img class="media-tile" src="${escapeHtml(url)}" alt="${escapeHtml(p.title)}" onclick="openLightbox(${encoded}, ${idx})" />`
      );
    });
  });
  dynamicGalleryGrid.innerHTML = tiles.length ? tiles.join("") : `<p class="status-text">아직 업로드된 미디어가 없습니다.</p>`;
}

// 포인트 게임
function getTodayKey() {
  return `t523_daily_${currentUser?.id || "guest"}_${new Date().toISOString().slice(0, 10)}`;
}

document.getElementById("claimDailyBtn")?.addEventListener("click", async () => {
  if (!currentUser) return;
  const statusEl = document.getElementById("dailyStatus");
  if (localStorage.getItem(getTodayKey())) {
    statusEl.textContent = "오늘의 럭키 박스는 이미 열었습니다! 내일 다시 오세요.";
    return;
  }
  const reward = (Math.floor(Math.random() * 16) + 5) * 10; // 50 ~ 200 P
  await addPointsToUser(currentUser.id, getDisplayName(currentUser), reward);
  localStorage.setItem(getTodayKey(), "1");
  statusEl.textContent = `축하합니다! +${reward} P 획득!`;
  await loadRanking();
});

window.playCoinFlip = async function (choice) {
  if (!currentUser) return;
  const bet = Number(document.getElementById("coinBetInput").value);
  const statusEl = document.getElementById("coinStatus");
  if (!bet || bet < 10) return (statusEl.textContent = "최소 10 P 이상 베팅하세요.");
  if (currentUserPoints < bet) return (statusEl.textContent = "보유 포인트가 부족합니다.");

  const result = Math.random() < 0.5 ? "앞" : "뒤";
  const delta = result === choice ? bet : -bet;
  await addPointsToUser(currentUser.id, getDisplayName(currentUser), delta);
  statusEl.textContent = result === choice
    ? `결과: [${result}] 🎉 승리! +${bet} P 획득`
    : `결과: [${result}] 😢 패배... -${bet} P 차감`;
  await loadRanking();
};

window.playDice = async function (choice) {
  if (!currentUser) return;
  const bet = Number(document.getElementById("diceBetInput").value);
  const statusEl = document.getElementById("diceStatus");
  const diceEl = document.getElementById("currentDiceVal");
  if (!bet || bet < 10) return (statusEl.textContent = "최소 10 P 이상 베팅하세요.");
  if (currentUserPoints < bet) return (statusEl.textContent = "보유 포인트가 부족합니다.");

  const nextDice = Math.floor(Math.random() * 6) + 1;
  const won =
    (choice === "high" && nextDice > currentDice) ||
    (choice === "low" && nextDice < currentDice);

  if (nextDice === currentDice) {
    statusEl.textContent = `이전: ${currentDice} → 새 주사위: ${nextDice} (무승부! 변동 없음)`;
  } else {
    const delta = won ? bet : -bet;
    await addPointsToUser(currentUser.id, getDisplayName(currentUser), delta);
    statusEl.textContent = won
      ? `이전: ${currentDice} → 새 주사위: ${nextDice} 🎉 승리! +${bet} P`
      : `이전: ${currentDice} → 새 주사위: ${nextDice} 😢 패배... -${bet} P`;
    await loadRanking();
  }
  currentDice = nextDice;
  if (diceEl) diceEl.textContent = String(currentDice);
};

async function loadRanking() {
  const { data } = await sb.from("user_points").select("*").order("points", { ascending: false }).limit(20);
  const rows = data || [];

  railTopPoints.innerHTML = rows.slice(0, 3).map((r, i) => `
    <div class="rail-rank-item">
      <span>#${i + 1} ${escapeHtml(r.username || "유저")}</span>
      <strong style="color:#86efac;">${Number(r.points) || 0} P</strong>
    </div>
  `).join("") || `<p class="status-text">데이터 없음</p>`;

  rankingList.innerHTML = rows.map((r, i) => `
    <div class="rank-row">
      <div><strong>#${i + 1}</strong> ${escapeHtml(r.username || r.user_id)}</div>
      <strong style="color:#86efac;">${Number(r.points) || 0} P</strong>
    </div>
  `).join("") || `<p class="status-text">랭킹 데이터가 없습니다.</p>`;
}

function renderProfile() {
  if (!currentUser) return;
  const bookmarks = readJson(STORAGE_KEYS.bookmarks, []);
  const myPosts = allPostsCache.filter((p) => p.user_id === currentUser.id);
  const bookmarkedPosts = allPostsCache.filter((p) => bookmarks.includes(p.id));

  profileTitle.textContent = `${getDisplayName(currentUser)}님의 스튜디오`;
  profilePoints.textContent = `${currentUserPoints} P`;
  profilePostCount.textContent = String(myPosts.length);
  profileBookmarkCount.textContent = String(bookmarkedPosts.length);

  bookmarkedPostList.innerHTML = bookmarkedPosts.length
    ? bookmarkedPosts.map((p) => `<div class="admin-row"><span>${escapeHtml(p.title)}</span><button type="button" class="btn-sub" onclick="openPostDetail('${p.id}')">보기</button></div>`).join("")
    : `<p class="status-text">북마크한 글이 없습니다.</p>`;

  myPostList.innerHTML = myPosts.length
    ? myPosts.map((p) => `<div class="admin-row"><span>${escapeHtml(p.title)}</span><button type="button" class="btn-sub" onclick="openPostDetail('${p.id}')">보기</button></div>`).join("")
    : `<p class="status-text">작성한 글이 없습니다.</p>`;
}

async function loadAdminPoints() {
  if (!isAdminUser()) return;
  const { data, error } = await sb.from("user_points").select("*").order("points", { ascending: false });
  if (error) return (adminPointStatus.textContent = error.message);
  adminPointList.innerHTML = (data || []).map((row) => `
    <div class="admin-row">
      <div><strong>${escapeHtml(row.username || row.user_id)}</strong> · ${Number(row.points) || 0} P</div>
      <div class="btn-row">
        <button type="button" class="btn-sub" onclick="adjustUserPoints('${row.user_id}', '${escapeHtml(row.username || "유저")}', 10)">+10P</button>
        <button type="button" class="del-btn" onclick="adjustUserPoints('${row.user_id}', '${escapeHtml(row.username || "유저")}', -10)">-10P</button>
      </div>
    </div>
  `).join("");
}

window.adjustUserPoints = async function (userId, username, delta) {
  if (!isAdminUser()) return;
  await addPointsToUser(userId, username, delta);
  await Promise.all([loadAdminPoints(), loadRanking()]);
};

async function loadAdminDashboard() {
  if (!isAdminUser()) return;
  const [postsRes, commentsRes] = await Promise.all([
    sb.from("posts").select("*").order("created_at", { ascending: false }),
    sb.from("comments").select("*").order("created_at", { ascending: false })
  ]);
  const posts = postsRes.data || [];
  const comments = commentsRes.data || [];
  adminPostCount.textContent = String(posts.length);
  adminCommentCount.textContent = String(comments.length);
  adminMediaCount.textContent = String(posts.filter((p) => parseMediaUrls(p.image_url).length > 0).length);

  adminPostList.innerHTML = posts.map((p) => `
    <div class="admin-row">
      <div><strong>${escapeHtml(p.title)}</strong> <span style="color:var(--muted); font-size:0.8rem;">· ${escapeHtml(p.author)}</span></div>
      <div class="btn-row">
        <button type="button" class="btn-sub" onclick="openPostDetail('${p.id}')">보기</button>
        <button type="button" class="del-btn" onclick="deletePost('${p.id}')">삭제</button>
      </div>
    </div>
  `).join("");

  adminCommentList.innerHTML = comments.map((c) => `
    <div class="admin-row">
      <div>${escapeHtml(c.content)} <span style="color:var(--muted); font-size:0.8rem;">· ${escapeHtml(c.author)}</span></div>
      <button type="button" class="del-btn" onclick="deleteComment('${c.id}')">삭제</button>
    </div>
  `).join("");
}

initAuth();