// baccarat.js — TOTOSA523 포인트 아케이드 바카라 엔진
(function () {
  const SUITS = ["♠", "♥", "♦", "♣"];
  const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const history = [];

  function drawCard() {
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    const rank = RANKS[Math.floor(Math.random() * RANKS.length)];
    let value = 0;
    if (rank === "A") value = 1;
    else if (["10", "J", "Q", "K"].includes(rank)) value = 0;
    else value = Number(rank);

    const isRed = suit === "♥" || suit === "♦";
    return { suit, rank, value, isRed };
  }

  function calcTotal(cards) {
    return cards.reduce((sum, c) => sum + c.value, 0) % 10;
  }

  function renderCards(containerId, cards) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = cards
      .map(
        (c) => `
        <div class="bacc-card ${c.isRed ? "red" : "black"}">
          <span class="bacc-rank">${c.rank}</span>
          <span class="bacc-suit">${c.suit}</span>
        </div>
      `
      )
      .join("");
  }

  function renderHistory() {
    const el = document.getElementById("baccHistory");
    if (!el) return;
    if (!history.length) {
      el.innerHTML = `<span class="status-text" style="margin:0;">아직 기록이 없습니다.</span>`;
      return;
    }
    el.innerHTML = history
      .map((item) => {
        const cls = item === "P" ? "bacc-dot-p" : item === "B" ? "bacc-dot-b" : "bacc-dot-t";
        return `<span class="bacc-dot ${cls}">${item}</span>`;
      })
      .join("");
  }

  window.playBaccarat = async function (betSide) {
    // app.js의 전역 상태/함수 사용
    if (!window.currentUser && typeof currentUser !== "undefined" && !currentUser) return;
    const user = typeof currentUser !== "undefined" ? currentUser : null;
    const points = typeof currentUserPoints !== "undefined" ? currentUserPoints : 0;

    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }

    const betInput = document.getElementById("baccBetInput");
    const statusEl = document.getElementById("baccStatus");
    const pScoreEl = document.getElementById("baccPlayerScore");
    const bScoreEl = document.getElementById("baccBankerScore");

    const bet = Math.floor(Number(betInput?.value || 0));
    if (!bet || bet < 10) {
      statusEl.textContent = "최소 10 P 이상 베팅하세요.";
      return;
    }
    if (points < bet) {
      statusEl.textContent = "보유 포인트가 부족합니다.";
      return;
    }

    // 버튼 잠금
    const buttons = document.querySelectorAll(".bacc-bet-btn");
    buttons.forEach((b) => (b.disabled = true));
    statusEl.textContent = "카드 딜링 중...";

    try {
      // 초기 2장씩 딜링
      const playerCards = [drawCard(), drawCard()];
      const bankerCards = [drawCard(), drawCard()];

      let pTotal = calcTotal(playerCards);
      let bTotal = calcTotal(bankerCards);

      // 내추럴(8 또는 9)이 아니면 3번째 카드 룰 적용
      if (pTotal < 8 && bTotal < 8) {
        let playerThird = null;

        if (pTotal <= 5) {
          playerThird = drawCard();
          playerCards.push(playerThird);
          pTotal = calcTotal(playerCards);
        }

        if (!playerThird) {
          if (bTotal <= 5) {
            bankerCards.push(drawCard());
          }
        } else {
          const tVal = playerThird.value;
          const shouldBankerDraw =
            bTotal <= 2 ||
            (bTotal === 3 && tVal !== 8) ||
            (bTotal === 4 && tVal >= 2 && tVal <= 7) ||
            (bTotal === 5 && tVal >= 4 && tVal <= 7) ||
            (bTotal === 6 && (tVal === 6 || tVal === 7));
          if (shouldBankerDraw) {
            bankerCards.push(drawCard());
          }
        }
        bTotal = calcTotal(bankerCards);
      }

      renderCards("baccPlayerCards", playerCards);
      renderCards("baccBankerCards", bankerCards);
      if (pScoreEl) pScoreEl.textContent = String(pTotal);
      if (bScoreEl) bScoreEl.textContent = String(bTotal);

      let winner = "T";
      if (pTotal > bTotal) winner = "P";
      else if (bTotal > pTotal) winner = "B";

      history.unshift(winner);
      if (history.length > 12) history.pop();
      renderHistory();

      let delta = 0;
      let msg = "";

      if (winner === "T") {
        if (betSide === "T") {
          delta = bet * 8; // 9배 페이아웃 (원금 제외 순이익 +8배)
          msg = `TIE (${pTotal} : ${bTotal}) 🎉 타이 적중! +${delta} P 획득!`;
        } else {
          delta = 0;
          msg = `TIE (${pTotal} : ${bTotal}) 무승부! 베팅금 ${bet} P 반환.`;
        }
      } else if (winner === betSide) {
        if (winner === "P") {
          delta = bet;
          msg = `PLAYER 승 (${pTotal} : ${bTotal}) 🎉 적중! +${delta} P 획득!`;
        } else {
          delta = Math.floor(bet * 0.95);
          msg = `BANKER 승 (${pTotal} : ${bTotal}) 🎉 적중! +${delta} P (5% 커미션 반영)`;
        }
      } else {
        delta = -bet;
        const winLabel = winner === "P" ? "PLAYER" : "BANKER";
        msg = `${winLabel} 승 (${pTotal} : ${bTotal}) 😢 패배... -${bet} P 차감`;
      }

      if (delta !== 0) {
        await addPointsToUser(user.id, getDisplayName(user), delta);
        await loadRanking();
      }
      statusEl.textContent = msg;
    } catch (err) {
      statusEl.textContent = "오류: " + (err?.message || err);
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  };
})();