
(() => {
  // ========================================
  // SAMPLE BUSINESS DATA
  // ========================================

  let businesses = [];

  let activeCategory = "all";
  let searchTerm = "";

  const grid = document.getElementById("businessGrid");
  const resultText = document.getElementById("resultText");
  const emptyState = document.getElementById("emptyState");

  // ========================================
  // HELPER FUNCTIONS
  // ========================================

  const escapeHTML = (s) =>
    String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  document.getElementById("year").textContent =
    new Date().getFullYear();

  document.getElementById("businessCount").textContent =
    businesses.length;


// ========================================
// SOCIAL LINK HELPERS
// ========================================




function socialUrl(value, platform) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  if (platform === "line") {
    return isValidLineUrl(raw) ? raw : "";
  }

  if (/^https?:\/\//i.test(raw)) return raw;

  const clean = raw.replace(/^@/, "");

  if (platform === "facebook") {
    return "https://www.facebook.com/" + encodeURIComponent(clean);
  }

  if (platform === "instagram") {
    return "https://www.instagram.com/" + encodeURIComponent(clean);
  }

  return "";
}

function isValidLineUrl(value) {
  try {
    const url = new URL(String(value).trim());

    return (
      url.protocol === "https:" &&
      (
        url.hostname === "line.me" ||
        url.hostname === "www.line.me" ||
        url.hostname === "lin.ee"
      )
    );
  } catch (error) {
    return false;
  }
}






function socialAnchor(value, platform, label) {
  const url = socialUrl(value, platform);
  if (!url) return "";

  const icons = {
    facebook: "images/icons/Facebook_Logo.png",
    instagram: "images/icons/Instagram_icon.png",
    line: "images/icons/LINE_New_App_Icon.png"
  };

  return `
    <a class="social-chip ${platform}"
       href="${escapeHTML(url)}"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="${label}"
       title="${label}">
      <img src="${icons[platform]}" alt="${label}">
    </a>
  `;
}




function googleMapsLink(value) {
  const url = String(value || "")
    .trim()
    .replace(/^['"]+/, "");

  if (!url) return "";

  if (!/^https?:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps|maps\.google\.com)\//i.test(url)) {
    return "";
  }

  return url;
}



// ========================================
// BUSINESS CARDS
// ========================================


function card(b) {
  const socials = [
    socialAnchor(b.facebook, "facebook", "f"),
    socialAnchor(b.instagram, "instagram", "◎"),
    socialAnchor(b.lineId, "line", "LINE")
  ].filter(Boolean).join("");

  const mapUrl = googleMapsLink(b.map);

  const phone = b.phone
    ? `<a class="phone-chip"
          href="tel:${escapeHTML(String(b.phone).replace(/[^\d+]/g, ""))}">
          ☎ ${escapeHTML(b.phone)}
       </a>`
    : "";


  return `
    <article class="business-card">
      <div class="business-image ${b.kind}">
        ${b.image
          ? `<img src="${escapeHTML(b.image)}"
                  alt="${escapeHTML(b.name)}"
                  referrerpolicy="no-referrer"
                  style="width:100%;height:100%;object-fit:cover">`
          : `<span class="image-symbol">${b.symbol}</span>`}
      </div>

      <div class="business-body">
        <span class="business-category">
          ${escapeHTML(b.category || "")}
        </span>

        <h3>${escapeHTML(b.name || "")}</h3>

        <p class="business-summary">
          ${escapeHTML(b.description || "")}
        </p>

        <div class="business-contact">
          ${phone}
          <div class="business-socials">${socials}</div>
        </div>

        ${mapUrl ? `
  <div class="business-map">
    <a href="${escapeHTML(mapUrl)}"
       target="_blank"
       rel="noopener noreferrer">
      📍 ดูแผนที่ Google Maps
    </a>
  </div>
` : ""}


        <div class="business-meta">
          <span class="business-address">
            ⌖ ${escapeHTML(b.address || "")}
          </span>

          <button class="detail-link" data-detail="${b.id}">
            ดูรายละเอียด
          </button>
        </div>
      </div>
    </article>
  `;
}

  function render() {
    let list = businesses.filter(b =>
      (activeCategory === "all" ||
        b.category === activeCategory) &&
      [b.name, b.category, b.description, b.address]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    if (document.getElementById("sortSelect").value === "name") {
      list.sort((a, b) =>
        a.name.localeCompare(b.name, "th")
      );
    }

    grid.innerHTML = list.map(card).join("");

    resultText.textContent =
      `พบ ${list.length} รายการ`;

    emptyState.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
  }


  function setCategory(category) {
    activeCategory = category;

    document.querySelectorAll(".category-card").forEach(btn => {
      btn.classList.toggle(
        "selected",
        btn.dataset.category === category
      );
    });

    render();
  }


  // ========================================
  // CATEGORY EVENTS
  // ========================================

  document.querySelectorAll(".category-card").forEach(btn => {
    btn.addEventListener("click", () => {
      setCategory(btn.dataset.category);

      document.getElementById("businesses")
        .scrollIntoView({ behavior: "smooth" });
    });
  });


  // ========================================
  // SEARCH
  // ========================================

  document.getElementById("searchForm")
    .addEventListener("submit", e => {
      e.preventDefault();

      searchTerm =
        document.getElementById("searchInput").value.trim();

      render();

      document.getElementById("businesses")
        .scrollIntoView({ behavior: "smooth" });
    });


  document.getElementById("sortSelect")
    .addEventListener("change", render);


  document.getElementById("clearFilters")
    .addEventListener("click", () => {
      searchTerm = "";
      activeCategory = "all";

      document.getElementById("searchInput").value = "";
      document.getElementById("sortSelect").value = "default";

      setCategory("all");
    });


  // ========================================
  // MODAL FUNCTIONS
  // ========================================

  function openModal(id) {
    document.getElementById(id).hidden = false;
    document.body.style.overflow = "hidden";
  }


  function closeModal(id) {
    document.getElementById(id).hidden = true;

    const anotherModalOpen = [
      "detailModal",
      "registerModal",
      "confirmModal",
      "termsModal",
      "privacyModal"
    ].some(modalId => {
      const modal = document.getElementById(modalId);
      return modal && !modal.hidden;
    });

    if (!anotherModalOpen) {
      document.body.style.overflow = "";
    }
  }


  // ========================================
  // ========================================
// BUSINESS DETAIL
// ========================================

grid.addEventListener("click", e => {
  const btn = e.target.closest("[data-detail]");

  if (!btn) return;

  const b = businesses.find(
    x => x.id === Number(btn.dataset.detail)
  );

  if (!b) return;

  const socials = [
    socialAnchor(b.facebook, "facebook", "Facebook"),
    socialAnchor(b.instagram, "instagram", "Instagram"),
    socialAnchor(b.lineId, "line", "LINE")
  ].filter(Boolean).join("");

  const phone = b.phone
    ? `<a href="tel:${escapeHTML(String(b.phone).replace(/[^\d+]/g, ""))}">
         ${escapeHTML(b.phone)}
       </a>`
    : "-";

  document.getElementById("detailContent").innerHTML = `
    <div class="detail-hero">
      <div class="business-image ${b.kind}">
        ${b.image
          ? `<img
              src="${escapeHTML(b.image)}"
              alt="${escapeHTML(b.name)}"
              referrerpolicy="no-referrer"
            >`
          : `<span class="image-symbol">${b.symbol}</span>`
        }
      </div>
    </div>

    <div class="detail-info">
      <span class="business-category">
        ${escapeHTML(b.category)}
      </span>

      <h2 id="detailTitle">${escapeHTML(b.name)}</h2>

      <div class="detail-description">
        <h3>รายละเอียดธุรกิจ</h3>
        <p>${escapeHTML(b.description || "ไม่มีรายละเอียดเพิ่มเติม")}</p>
      </div>

      <div class="detail-rows">
        <div class="detail-row">
          <span>หมวดหมู่</span>
          <span>${escapeHTML(b.category || "-")}</span>
        </div>

        <div class="detail-row">
          <span>ที่ตั้ง</span>
          <span>${escapeHTML(b.address || "-")}</span>
        </div>

        <div class="detail-row">
          <span>โทรศัพท์</span>
          <span>${phone}</span>
        </div>


        ${googleMapsLink(b.map) ? `
  <div class="detail-row">
    <span>แผนที่</span>
    <span>
      <a href="${escapeHTML(googleMapsLink(b.map))}"
         target="_blank"
         rel="noopener noreferrer">
        📍 เปิด Google Maps
      </a>
    </span>
  </div>
` : ""}

      </div>

      ${socials ? `
        <div class="detail-social-section">
          <h3>ช่องทางการติดต่อ</h3>
          <div class="business-socials">${socials}</div>
        </div>
      ` : ""}
    </div>
  `;

  openModal("detailModal");
});


  // ========================================
  // REGISTER MODAL
  // ========================================

  document.getElementById("openRegisterTop")
    .addEventListener("click", () => {
      openModal("registerModal");
    });


  document.getElementById("openRegisterBottom")
    .addEventListener("click", () => {
      openModal("registerModal");
    });


  // ปุ่มปิด Modal
  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
      closeModal(btn.dataset.close);
    });
  });


  // คลิกพื้นหลังเพื่อปิด Modal
  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", e => {
      if (e.target === backdrop) {
        closeModal(backdrop.id);
      }
    });
  });


  // ========================================
  // TERMS & PRIVACY CONSENT
  // ========================================

  let termsAccepted = false;
  let privacyRead = false;

  const termsScroll =
    document.getElementById("termsScroll");

  const privacyScroll =
    document.getElementById("privacyScroll");

  const acceptTermsBtn =
    document.getElementById("acceptTerms");

  const acceptPrivacyBtn =
    document.getElementById("acceptPrivacy");

  function updateConsentStatus() {
    const termsStatus =
      document.getElementById("termsStatus");

    const privacyStatus =
      document.getElementById("privacyStatus");

    termsStatus.textContent = termsAccepted
      ? "✓ ยอมรับแล้ว"
      : "ยังไม่ได้ยอมรับ";

    termsStatus.classList.toggle(
      "done",
      termsAccepted
    );

    privacyStatus.textContent = privacyRead
      ? "✓ อ่านแล้ว"
      : "ยังไม่ได้อ่าน";

    privacyStatus.classList.toggle(
      "done",
      privacyRead
    );
  }


  // ตรวจสอบการเลื่อนอ่านจนถึงด้านล่าง
  function checkScrollBottom(element, button, hint) {
    const isBottom =
      element.scrollTop + element.clientHeight >=
      element.scrollHeight - 5;

    if (isBottom) {
      button.disabled = false;

      hint.textContent =
        "อ่านรายละเอียดครบแล้ว สามารถกดปุ่มด้านล่างได้";

      hint.style.color = "#43815b";

    } else {
      button.disabled = true;

      hint.textContent =
        "กรุณาเลื่อนอ่านจนถึงด้านล่างสุดเพื่อเปิดใช้งานปุ่ม";

      hint.style.color = "#a16c37";
    }
  }


  // เปิดป๊อปอัปข้อตกลง
  document.getElementById("openTerms")
    .addEventListener("click", () => {

      openModal("termsModal");

      acceptTermsBtn.disabled = true;
      termsScroll.scrollTop = 0;

      checkScrollBottom(
        termsScroll,
        acceptTermsBtn,
        document.getElementById("termsHint")
      );
    });


  // เปิดป๊อปอัปนโยบายความเป็นส่วนตัว
  document.getElementById("openPrivacy")
    .addEventListener("click", () => {

      openModal("privacyModal");

      acceptPrivacyBtn.disabled = true;
      privacyScroll.scrollTop = 0;

      checkScrollBottom(
        privacyScroll,
        acceptPrivacyBtn,
        document.getElementById("privacyHint")
      );
    });


  // ตรวจจับการเลื่อนอ่าน
  termsScroll.addEventListener("scroll", () => {
    checkScrollBottom(
      termsScroll,
      acceptTermsBtn,
      document.getElementById("termsHint")
    );
  });


  privacyScroll.addEventListener("scroll", () => {
    checkScrollBottom(
      privacyScroll,
      acceptPrivacyBtn,
      document.getElementById("privacyHint")
    );
  });


  // ยอมรับข้อตกลง
  acceptTermsBtn.addEventListener("click", () => {
    if (acceptTermsBtn.disabled) return;

    termsAccepted = true;

    updateConsentStatus();
    closeModal("termsModal");
  });


  // รับทราบนโยบายความเป็นส่วนตัว
  acceptPrivacyBtn.addEventListener("click", () => {
    if (acceptPrivacyBtn.disabled) return;

    privacyRead = true;

    updateConsentStatus();
    closeModal("privacyModal");
  });


  // ========================================
  // BUSINESS IMAGE VALIDATION
  // ========================================

  const imageInput =
    document.getElementById("businessImage");

  const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];


// ========================================
// IMAGE PREVIEW
// ========================================

const imagePreviewBox =
  document.getElementById("imagePreviewBox");

const imagePreview =
  document.getElementById("imagePreview");

const imageFileName =
  document.getElementById("imageFileName");

const imageFileSize =
  document.getElementById("imageFileSize");

const removeImageBtn =
  document.getElementById("removeImage");

let currentImageUrl = null;


// แสดงตัวอย่างเมื่อเลือกรูป
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) {
    clearImagePreview();
    return;
  }

  // ตรวจสอบชนิดไฟล์
  if (!allowedTypes.includes(file.type)) {
    alert("รองรับเฉพาะไฟล์ JPG, PNG และ WEBP เท่านั้น");
    imageInput.value = "";
    clearImagePreview();
    return;
  }

  // ตรวจสอบขนาดไฟล์
  if (file.size > MAX_IMAGE_SIZE) {
    alert("รูปภาพต้องมีขนาดไม่เกิน 2 MB");
    imageInput.value = "";
    clearImagePreview();
    return;
  }

  // ล้าง URL รูปเดิม
  if (currentImageUrl) {
    URL.revokeObjectURL(currentImageUrl);
  }

  // สร้างตัวอย่างรูปภาพ
  currentImageUrl = URL.createObjectURL(file);

  imagePreview.src = currentImageUrl;
  imageFileName.textContent = file.name;
  imageFileSize.textContent =
    `ขนาดไฟล์: ${(file.size / 1024 / 1024).toFixed(2)} MB`;

  imagePreviewBox.hidden = false;
});


// ลบรูปภาพที่เลือก
removeImageBtn.addEventListener("click", () => {
  imageInput.value = "";
  clearImagePreview();
});


// ฟังก์ชันล้างตัวอย่างรูปภาพ
function clearImagePreview() {
  if (currentImageUrl) {
    URL.revokeObjectURL(currentImageUrl);
    currentImageUrl = null;
  }

  imagePreview.src = "";
  imageFileName.textContent = "";
  imageFileSize.textContent = "";
  imagePreviewBox.hidden = true;
}



  // ========================================
  // REGISTER FORM SUBMIT - CONNECT TO APPS SCRIPT
  // ========================================

  const APPS_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyXQvBa1_SHIvfkH7np5b8GGCyo8YD5M-vgEaTWLnKJQo3AcdKTYZ4mX0AnObV6kNFK/exec";

  // แปลงรูปภาพเป็น Data URL เพื่อส่งไปยัง Apps Script
  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(
        new Error("ไม่สามารถอ่านรูปภาพได้")
      );

      reader.readAsDataURL(file);
    });
  }

  // ใช้ getElementById โดยตรง เพื่อไม่อ้างถึงตัวแปร
  // registerForm ก่อนที่จะประกาศในส่วน Google Login
  document.getElementById("registerForm")
    .addEventListener("submit", async e => {

      e.preventDefault();

      // ตรวจสอบข้อตกลง
      if (!termsAccepted) {
        alert("กรุณาอ่านและยอมรับข้อตกลงและเงื่อนไขก่อนลงทะเบียน");
        return;
      }

      // ตรวจสอบนโยบายความเป็นส่วนตัว
      if (!privacyRead) {
        alert("กรุณาอ่านนโยบายความเป็นส่วนตัวก่อนลงทะเบียน");
        return;
      }

      // ตรวจสอบ Google Login
      if (!googleIdToken) {
        alert("กรุณาเข้าสู่ระบบด้วย Google ก่อนลงทะเบียน");
        return;
      }

      // ตรวจสอบรูปภาพ
      const imageFile = imageInput.files[0];

      if (!imageFile) {
        alert("กรุณาเลือกรูปภาพร้านค้า");
        imageInput.focus();
        return;
      }

      if (!allowedTypes.includes(imageFile.type)) {
        alert("กรุณาเลือกไฟล์รูปภาพ JPG, PNG หรือ WEBP เท่านั้น");
        imageInput.value = "";
        clearImagePreview();
        imageInput.focus();
        return;
      }

      if (imageFile.size > MAX_IMAGE_SIZE) {
        alert("รูปภาพต้องมีขนาดไม่เกิน 2 MB");
        imageInput.value = "";
        clearImagePreview();
        imageInput.focus();
        return;
      }

      const form = e.currentTarget;
      const submitButton = form.querySelector(
        'button[type="submit"]'
      );

      if (!submitButton) {
        alert("ไม่พบปุ่มส่งแบบฟอร์ม กรุณารีเฟรชหน้าเว็บ");
        return;
      }

      const originalButtonText = submitButton.innerHTML;

      try {
        submitButton.disabled = true;
        submitButton.textContent = "กำลังเตรียมข้อมูล...";

        const data = Object.fromEntries(
          new FormData(form).entries()
        );
        
const lineUrl = String(data.lineId || "").trim();

if (lineUrl && !isValidLineUrl(lineUrl)) {
  alert("กรุณากรอกลิงก์เพิ่มเพื่อน LINE ให้ถูกต้อง เช่น https://line.me/ti/p/xxxxx");
  registerForm.querySelector('[name="lineId"]').focus();
  return;
}

        const imageData = await fileToDataURL(imageFile);

        const publicationConsent =
          document.getElementById("publicationConsent");

        // แปลง Data URL ให้เหลือ Base64 ล้วนตามรูปแบบที่ Code.gs ชุดนี้รับ
        const imageBase64 = String(imageData).split(",")[1];
        if (!imageBase64) {
          throw new Error("ไม่สามารถแปลงรูปภาพเป็น Base64 ได้");
        }

        // ส่งชื่อฟิลด์แบบแบน (flat) ให้ตรงกับ doPost(e) ใน Code.gs ที่ผู้ใช้ส่งมา
        // Code.gs ชุดนี้ไม่ได้ใช้ action หรือ business object
        const requestData = {
          idToken: googleIdToken,
          name: data.name || "",
          category: data.category || "",
          phone: data.phone || "",
          address: data.address || "",
          description: data.description || "",
          map: data.map || "",
          facebook: data.facebook || "",
          instagram: data.instagram || "",
          lineId: data.lineId || "",
          publicationConsent:
            publicationConsent && publicationConsent.checked ? "yes" : "no",
          imageName: imageFile.name,
          imageType: imageFile.type,
          imageData: imageBase64
        };

        submitButton.textContent = "กำลังส่งข้อมูล...";

        // ส่งแบบ text/plain เพื่อลดปัญหา CORS preflight กับ Apps Script
        // no-cors ทำให้ browser อ่านคำตอบจากเซิร์ฟเวอร์ไม่ได้
                const response = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(requestData)
        });

        const result = await response.json();
        if (!result.ok) {
          throw new Error(result.message || "บันทึกไม่สำเร็จ");
        }

        document.getElementById("submittedSummary").innerHTML = `
          <strong>${escapeHTML(data.name || "")}</strong><br>
          หมวดหมู่: ${escapeHTML(data.category || "")}<br>
          โทรศัพท์: ${escapeHTML(data.phone || "")}<br>
          ที่ตั้ง: ${escapeHTML(data.address || "")}<br>
          รูปภาพ: ${escapeHTML(imageFile.name)}<br><br>
          ส่งคำขอออกจากหน้าเว็บไซต์แล้ว<br>
          <small>การส่งแบบนี้ยังอ่านผลตอบกลับจาก Apps Script ไม่ได้
          กรุณาตรวจสอบชีต businesses ใน Google Sheets เพื่อยืนยันว่าบันทึกสำเร็จ</small>
        `;

        closeModal("registerModal");
        openModal("confirmModal");

        form.reset();
        clearImagePreview();

        termsAccepted = false;
        privacyRead = false;
        updateConsentStatus();

      } catch (error) {
        console.error("Registration error:", error);
                alert("ส่งไม่สำเร็จ: " + error.message);

      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonText;
      }
    });


  // ========================================
  // MOBILE MENU
  // ========================================

  const menuToggle =
    document.getElementById("menuToggle");

  const nav =
    document.getElementById("mainNav");


  menuToggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(opened)
    );
  });


  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      nav.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );
    });
  });

  // ========================================
  // GOOGLE LOGIN + REQUIRED ACKNOWLEDGEMENT
  // ========================================

  const GOOGLE_CLIENT_ID =
    "993412771844-dro4ftedh4mem8cn6ch5tk2a5f103tau.apps.googleusercontent.com";

  let googleIdToken = null;
  let googleUserName = "";

  const googleLoginSection =
    document.getElementById("googleLoginSection");

  const googleLoginStatus =
    document.getElementById("googleLoginStatus");

  const registerForm =
    document.getElementById("registerForm");

  const googleDataConsent =
    document.getElementById("googleDataConsent");

  const googleLoginButtonWrap =
    document.getElementById("googleLoginButtonWrap");

  const googleConsentHint =
    document.getElementById("googleConsentHint");

  // ปิดการกดปุ่ม Google ไว้จนกว่าจะติ๊กช่องรับทราบ
  function updateGoogleLoginButton() {
    const accepted = googleDataConsent.checked;

    googleLoginButtonWrap.style.pointerEvents = accepted ? "auto" : "none";
    googleLoginButtonWrap.style.opacity = accepted ? "1" : "0.45";
    googleLoginButtonWrap.setAttribute("aria-disabled", String(!accepted));

    googleConsentHint.textContent = accepted
      ? "✓ รับทราบข้อมูลแล้ว สามารถเข้าสู่ระบบด้วย Google ได้"
      : "กรุณาติ๊กช่องรับทราบก่อนเข้าสู่ระบบด้วย Google";

    googleConsentHint.classList.toggle("is-accepted", accepted);
  }

  googleDataConsent.addEventListener("change", updateGoogleLoginButton);

  // เริ่มต้น Google Login
  function initializeGoogleLogin() {
    if (!window.google || !google.accounts) {
      googleLoginStatus.textContent =
        "ไม่สามารถโหลด Google Login ได้ กรุณารีเฟรชหน้าเว็บ";
      return;
    }

    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleLogin,
      auto_select: false
    });

    google.accounts.id.renderButton(
      document.getElementById("googleLoginButton"),
      {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "signin_with",
        width: 280
      }
    );

    updateGoogleLoginButton();
  }

  // รับผลการเข้าสู่ระบบ โดยตรวจ Checkbox ซ้ำใน callback
  function handleGoogleLogin(response) {
    if (!googleDataConsent.checked) {
      googleIdToken = null;
      googleLoginStatus.textContent =
        "กรุณาติ๊กช่องรับทราบข้อมูลก่อนเข้าสู่ระบบด้วย Google";
      updateGoogleLoginButton();
      return;
    }

    if (!response || !response.credential) {
      googleLoginStatus.textContent =
        "เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง";
      return;
    }

    googleIdToken = response.credential;
    googleUserName = "";

    try {
      const payload = JSON.parse(
        atob(
          googleIdToken.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/")
        )
      );

      googleUserName = payload.name || payload.email || "";

      googleLoginStatus.textContent =
        "เข้าสู่ระบบแล้ว: " + (payload.name || payload.email);

      googleLoginSection.hidden = true;
      googleLoginSection.style.display = "none";
      registerForm.hidden = false;
      registerForm.style.display = "";

    } catch (error) {
      googleIdToken = null;
      googleUserName = "";
      googleLoginStatus.textContent =
        "ไม่สามารถอ่านข้อมูลบัญชี Google ได้";
    }
  }

  // เริ่ม Google Login หลังโหลดหน้าเว็บ
  if (document.readyState === "complete") {
    initializeGoogleLogin();
  } else {
    window.addEventListener("load", initializeGoogleLogin, { once: true });
  }

  // เปิดหน้าลงทะเบียนจากปุ่มด้านบนและด้านล่าง
  function showGoogleLogin() {
    googleDataConsent.checked = false;
    googleIdToken = null;
    googleUserName = "";
    updateGoogleLoginButton();

    googleLoginSection.hidden = false;
    googleLoginSection.style.display = "";
    registerForm.hidden = true;
    registerForm.style.display = "none";

    openModal("registerModal");
  }

  document.getElementById("openRegisterTop")
    .addEventListener("click", showGoogleLogin);

  document.getElementById("openRegisterBottom")
    .addEventListener("click", showGoogleLogin);


    async function loadBusinesses() {
    const styles = {
      "ร้านอาหาร": ["food", "♨"], "คาเฟ่": ["cafe", "☕"], "ร้านค้า": ["shop", "▣"],
      "บริการ": ["service", "⚙"], "สุขภาพ": ["health", "＋"]
    };
    resultText.textContent = "กำลังโหลดข้อมูลร้านค้า...";

    try {
      const res = await fetch(APPS_SCRIPT_URL + "?action=list");
      const list = await res.json();
      businesses = list.map(b => {
        const [kind, symbol] = styles[b.category] || ["shop", "▣"];
        return { ...b, kind, symbol };
      });
      document.getElementById("businessCount").textContent = businesses.length;
      render();
    } catch (error) {
      console.error(error);
      resultText.textContent = "โหลดข้อมูลร้านค้าไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ";
    }
  }
  // ========================================
  // INITIAL RENDER
  // ========================================

  updateConsentStatus();
    loadBusinesses();

})();
