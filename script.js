// ==============================
// ★ここをGASのURLに変更してください
// ==============================
const ENDPOINT_URL = "https://example.com/gas";

// DOMが読み込まれた後に、すべての処理を開始
document.addEventListener("DOMContentLoaded", () => {
  initSmoothScroll();
  initHeaderScrollEffect();
  initHeroMotion();
  initFadeInObserver();
  initFaqAccordion();
  initVoiceSlider();
  initOrderForm();
});

/* ==============================
   スムーススクロール処理
   ページ内リンク（#xxx）クリック時に滑らかに移動
   ============================== */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ==============================
   ヘッダーのスクロール演出
   少し下にスクロールしたら影を付けて視認性を上げる
   ============================== */
function initHeaderScrollEffect() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const toggleHeader = () => {
    if (window.scrollY > 8) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };

  toggleHeader();
  window.addEventListener("scroll", toggleHeader, { passive: true });
}

function initHeroMotion() {
  const hero = document.querySelector(".hero");
  const keyword = document.getElementById("heroKeyword");
  if (!hero || !keyword) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = (keyword.dataset.words || "")
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);

  if (!reduceMotion && words.length > 1) {
    let currentWord = 0;
    window.setInterval(() => {
      keyword.classList.add("is-switching");
      window.setTimeout(() => {
        currentWord = (currentWord + 1) % words.length;
        keyword.textContent = words[currentWord];
        keyword.classList.remove("is-switching");
      }, 180);
    }, 2600);
  }

  if (reduceMotion) return;

  const parallaxItems = Array.from(hero.querySelectorAll("[data-parallax]"));
  if (!parallaxItems.length) return;

  let rafId = null;
  let pointerX = 0;
  let pointerY = 0;

  const move = () => {
    rafId = null;
    parallaxItems.forEach((item) => {
      const depth = Number(item.getAttribute("data-parallax")) || 10;
      const x = (pointerX / depth).toFixed(2);
      const y = (pointerY / depth).toFixed(2);
      item.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  };

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    pointerX = event.clientX - (rect.left + rect.width / 2);
    pointerY = event.clientY - (rect.top + rect.height / 2);

    if (!rafId) {
      rafId = window.requestAnimationFrame(move);
    }
  });

  hero.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;

    if (!rafId) {
      rafId = window.requestAnimationFrame(move);
    }
  });
}

/* ==============================
   フェードイン処理（IntersectionObserver）
   .reveal 要素が画面に入ったら .is-visible を追加
   ============================== */
function initFadeInObserver() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target); // 一度表示したら監視解除
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==============================
   FAQアコーディオン処理
   クリックした質問だけ開閉
   ============================== */
function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const button = item.querySelector(".faq-question");
    if (!button) return;

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      item.classList.toggle("is-open", !isOpen);
      button.setAttribute("aria-expanded", String(!isOpen));
    });
  });
}

/* ==============================
   お客様の声スライダー（軽量）
   - 前後ボタン
   - ドット移動
   - 自動再生（4.5秒）
   ============================== */
function initVoiceSlider() {
  const slides = Array.from(document.querySelectorAll(".voice-slide"));
  const prevBtn = document.getElementById("prevVoice");
  const nextBtn = document.getElementById("nextVoice");
  const dotsWrap = document.getElementById("sliderDots");

  if (!slides.length || !prevBtn || !nextBtn || !dotsWrap) return;

  let current = 0;
  let timerId = null;

  // ドットをスライド数分作成
  const dots = slides.map((_, index) => {
    const btn = document.createElement("button");
    btn.className = "slider-dot";
    btn.setAttribute("aria-label", `スライド${index + 1}へ`);
    btn.addEventListener("click", () => {
      current = index;
      updateSlider();
      resetTimer();
    });
    dotsWrap.appendChild(btn);
    return btn;
  });

  function updateSlider() {
    slides.forEach((slide, index) => {
      slide.classList.toggle("is-active", index === current);
    });
    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === current);
    });
  }

  function goNext() {
    current = (current + 1) % slides.length;
    updateSlider();
  }

  function goPrev() {
    current = (current - 1 + slides.length) % slides.length;
    updateSlider();
  }

  function resetTimer() {
    if (timerId) clearInterval(timerId);
    timerId = setInterval(goNext, 4500);
  }

  prevBtn.addEventListener("click", () => {
    goPrev();
    resetTimer();
  });

  nextBtn.addEventListener("click", () => {
    goNext();
    resetTimer();
  });

  updateSlider();
  resetTimer();
}

/* ==============================
   フォーム送信処理
   - バリデーション（必須チェック、メール形式）
   - 送信中表示
   - fetchでPOST送信
   - 成功/失敗トースト表示
   ============================== */
function initOrderForm() {
  const form = document.getElementById("orderForm");
  const submitBtn = form?.querySelector(".submit-btn");
  const toast = document.getElementById("toast");

  if (!form || !submitBtn || !toast) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // 1. バリデーション実行
    const isValid = validateForm(form);
    if (!isValid) {
      showToast("入力内容をご確認ください。", "error");
      return;
    }

    // 2. フォームデータを取得
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name")?.toString().trim() || "",
      email: formData.get("email")?.toString().trim() || "",
      item: formData.get("item")?.toString().trim() || "",
      size: formData.get("size")?.toString().trim() || "",
      color: formData.get("color")?.toString().trim() || "",
      request: formData.get("request")?.toString().trim() || "",
      sentAt: new Date().toISOString()
    };

    // 3. 送信中UIに切り替え
    setLoadingState(submitBtn, true);

    try {
      // 4. GASエンドポイントへPOST送信
      const response = await fetch(ENDPOINT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTPエラー: ${response.status}`);
      }

      // GASの戻り値を使う場合に備えてJSONパースを試みる
      // 失敗しても致命的でないように無視
      try {
        await response.json();
      } catch {
        // no-op
      }

      form.reset();
      clearAllErrors(form);
      showToast("送信が完了しました。ありがとうございます。", "success");
    } catch (error) {
      console.error("送信エラー:", error);
      showToast("送信に失敗しました。時間をおいて再度お試しください。", "error");
    } finally {
      // 5. 送信完了後にUIを戻す
      setLoadingState(submitBtn, false);
    }
  });

  // トースト表示用の関数
  function showToast(message, type) {
    toast.textContent = message;
    toast.classList.remove("success", "error", "is-show");
    toast.classList.add(type, "is-show");

    setTimeout(() => {
      toast.classList.remove("is-show");
    }, 2600);
  }
}

/* ==============================
   バリデーション説明
   - name: 必須
   - email: 必須 + メール形式
   ============================== */
function validateForm(form) {
  clearAllErrors(form);
  let valid = true;

  const nameInput = form.querySelector('input[name="name"]');
  const emailInput = form.querySelector('input[name="email"]');

  if (nameInput && !nameInput.value.trim()) {
    setError(nameInput, "お名前を入力してください。");
    valid = false;
  }

  if (emailInput) {
    const emailValue = emailInput.value.trim();
    if (!emailValue) {
      setError(emailInput, "メールアドレスを入力してください。");
      valid = false;
    } else if (!isValidEmail(emailValue)) {
      setError(emailInput, "メールアドレスの形式が正しくありません。");
      valid = false;
    }
  }

  return valid;
}

function isValidEmail(email) {
  // 初心者向けにシンプルなメール形式チェック
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setError(input, message) {
  const msg = input.parentElement?.querySelector(".error-message");
  if (msg) msg.textContent = message;
  input.setAttribute("aria-invalid", "true");
}

function clearAllErrors(form) {
  const messages = form.querySelectorAll(".error-message");
  messages.forEach((m) => (m.textContent = ""));

  const fields = form.querySelectorAll("input, select, textarea");
  fields.forEach((field) => field.removeAttribute("aria-invalid"));
}

function setLoadingState(button, loading) {
  button.classList.toggle("is-loading", loading);
  button.disabled = loading;
}
