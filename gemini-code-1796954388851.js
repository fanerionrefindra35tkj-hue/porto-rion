/* ==============================================================
   SCRIPT.JS - Interaktivitas Website Profil Siswa
   Fitur: Sinkronisasi data profil (localStorage), Upload/Ganti Foto
   dengan kompresi otomatis, Navigasi Responsif, dan Interaksi Form
   ============================================================== */

// Data Default Profil Siswa
const DEFAULT_PROFILE = {
  namaLengkap: "Ahmad Rizky Pratama",
  namaPanggilan: "Rizky",
  kelas: "Kelas XI IPA 2",
  asalSekolah: "SMA Negeri 1 Harapan Bangsa",
  asalDaerah: "Bandung, Jawa Barat",
  hobiUtama: "Pemrograman Web & Desain Grafis",
  citacita: "Software Engineer & Technopreneur",
  moto: "Belajar tiada henti, berinovasi untuk memberi arti.",
  bioSingkat: "Seorang pelajar yang bersemangat dalam dunia teknologi, sains terapan, dan desain kreatif. Senang memecahkan tantangan logis dan aktif dalam kegiatan kolaboratif sekolah.",
  email: "",
  emailSekolah: "",
  telepon: "+62 812-3456-7890",
  instagram: "",
  tiktok: "",
  github: "github.com/rizkypratama",
  avatarUrl: ""
};

// Ambil data dari localStorage atau gunakan default
function getProfileData() {
  const saved = localStorage.getItem("siswa_profil_data");
  if (saved) {
    try {
      const parsed = { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
      // Bersihkan jika masih tersimpan data dummy bawaan sebelumnya
      if (parsed.email === "rizky.pratama@sekolah.sch.id") parsed.email = "";
      if (parsed.emailSekolah === "rizky.pratama@sekolah.sch.id" || parsed.emailSekolah === undefined) parsed.emailSekolah = "";
      if (parsed.instagram === "@rizky_pratama.id") parsed.instagram = "";
      if (parsed.tiktok === "@rizky_pelajar") parsed.tiktok = "";
      return parsed;
    } catch (e) {
      console.error("Gagal membaca profile data:", e);
    }
  }
  return { ...DEFAULT_PROFILE };
}

// Simpan data profil ke localStorage dengan penanganan kuota penuh
function saveProfileData(data) {
  try {
    localStorage.setItem("siswa_profil_data", JSON.stringify(data));
    renderProfileElements();
    return true;
  } catch (e) {
    console.error("Gagal menyimpan ke localStorage:", e);
    alert("Penyimpanan browser penuh. Coba gunakan foto dengan ukuran lebih kecil.");
    return false;
  }
}

// Kompres gambar sebelum disimpan ke localStorage agar tidak melebihi batas kuota
function compressImageFile(file, maxSize = 400, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Buka modal dan fokus ke field tertentu
function openEditModalFor(fieldName) {
  const modal = document.getElementById("editProfileModal");
  if (modal) {
    modal.classList.add("active");
    if (fieldName) {
      setTimeout(() => {
        const input = modal.querySelector(`[name="${fieldName}"]`);
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 200);
    }
  }
}

// Tampilkan data ke elemen-elemen di HTML yang memiliki atribut data-profile
function renderProfileElements() {
  const data = getProfileData();

  document.querySelectorAll("[data-profile]").forEach(el => {
    const key = el.getAttribute("data-profile");
    if (key === "email") {
      if (data.email && data.email.trim() !== "") {
        el.textContent = data.email.trim();
        el.style.fontStyle = "normal";
        el.style.color = "";
      } else {
        el.textContent = "+ Isi Email Pribadi Anda";
        el.style.fontStyle = "italic";
        el.style.color = "var(--text-muted)";
      }
    } else if (key === "emailSekolah") {
      if (data.emailSekolah && data.emailSekolah.trim() !== "") {
        el.textContent = data.emailSekolah.trim();
        el.style.fontStyle = "normal";
        el.style.color = "";
      } else {
        el.textContent = "+ Isi Email Sekolah Anda";
        el.style.fontStyle = "italic";
        el.style.color = "var(--text-muted)";
      }
    } else if (key === "instagram") {
      if (data.instagram && data.instagram.trim() !== "") {
        el.textContent = data.instagram.trim().startsWith("@") ? data.instagram.trim() : `@${data.instagram.trim()}`;
        el.style.fontStyle = "normal";
        el.style.color = "";
      } else {
        el.textContent = "+ Isi Instagram Anda";
        el.style.fontStyle = "italic";
        el.style.color = "var(--text-muted)";
      }
    } else if (key === "tiktok") {
      if (data.tiktok && data.tiktok.trim() !== "") {
        el.textContent = data.tiktok.trim().startsWith("@") ? data.tiktok.trim() : `@${data.tiktok.trim()}`;
        el.style.fontStyle = "normal";
        el.style.color = "";
      } else {
        el.textContent = "+ Isi TikTok Anda";
        el.style.fontStyle = "italic";
        el.style.color = "var(--text-muted)";
      }
    } else if (data[key] !== undefined) {
      el.textContent = data[key];
    }
  });

  // Perbarui link mailto dinamis (Email Pribadi & Email Sekolah)
  document.querySelectorAll("[data-profile-mailto]").forEach(linkEl => {
    const key = linkEl.getAttribute("data-profile-mailto");
    const val = (data[key] || "").trim();

    if (val !== "") {
      linkEl.classList.remove("empty-state");
      linkEl.removeAttribute("data-empty");
      linkEl.onclick = null;
      linkEl.href = `mailto:${val}`;
    } else {
      linkEl.classList.add("empty-state");
      linkEl.setAttribute("data-empty", "true");
      linkEl.href = "javascript:void(0)";
      linkEl.onclick = (e) => {
        e.preventDefault();
        openEditModalFor(key);
      };
    }
  });

  // Perbarui link media sosial dinamis (Instagram & TikTok)
  document.querySelectorAll("[data-profile-href]").forEach(linkEl => {
    const key = linkEl.getAttribute("data-profile-href");
    const val = (data[key] || "").trim();

    if (val !== "") {
      const cleanHandle = val.replace(/^@/, "").trim();
      linkEl.classList.remove("empty-state");
      linkEl.removeAttribute("data-empty");
      linkEl.onclick = null;
      linkEl.setAttribute("rel", "noopener noreferrer");

      if (key === "instagram") {
        linkEl.href = `https://instagram.com/${cleanHandle}`;
        linkEl.setAttribute("target", "_blank");
      } else if (key === "tiktok") {
        linkEl.href = `https://www.tiktok.com/@${cleanHandle}`;
        linkEl.setAttribute("target", "_blank");
      }
    } else {
      linkEl.classList.add("empty-state");
      linkEl.setAttribute("data-empty", "true");
      linkEl.removeAttribute("target");
      linkEl.removeAttribute("rel");
      linkEl.href = "javascript:void(0)";
      linkEl.onclick = (e) => {
        e.preventDefault();
        openEditModalFor(key);
      };
    }
  });

  // Khusus gambar Avatar
  document.querySelectorAll("[data-profile-avatar]").forEach(imgEl => {
    if (data.avatarUrl && data.avatarUrl.trim() !== "") {
      imgEl.src = data.avatarUrl;
    } else {
      imgEl.src = "data:image/svg+xml;utf8," + encodeURIComponent(getDefaultAvatarSVG());
    }
  });

  // Update input di modal jika form ada
  const editForm = document.getElementById("editProfileForm");
  if (editForm) {
    Object.keys(data).forEach(key => {
      const input = editForm.querySelector(`[name="${key}"]`);
      if (input && input.type !== "file") {
        input.value = data[key];
      }
    });
  }
}

// SVG Generator untuk Avatar Siswa Ramah & Rapi
function getDefaultAvatarSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e0e7ff"/>
        <stop offset="100%" stop-color="#c7d2fe"/>
      </linearGradient>
      <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4f46e5"/>
        <stop offset="100%" stop-color="#3730a3"/>
      </linearGradient>
      <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fed7aa"/>
        <stop offset="100%" stop-color="#fdba74"/>
      </linearGradient>
    </defs>
    
    <circle cx="100" cy="100" r="100" fill="url(#bgGrad)"/>
    <path d="M40 195 C45 150 70 140 100 140 C130 140 155 150 160 195 Z" fill="url(#shirtGrad)"/>
    <polygon points="100,158 82,140 95,140" fill="#ffffff"/>
    <polygon points="100,158 118,140 105,140" fill="#ffffff"/>
    <polygon points="96,158 104,158 102,175 98,175" fill="#f8fafc"/>
    <rect x="88" y="115" width="24" height="30" rx="6" fill="url(#skinGrad)"/>
    <ellipse cx="100" cy="95" rx="38" ry="44" fill="url(#skinGrad)"/>
    <path d="M60 85 C60 52 75 42 100 42 C125 42 140 52 140 85 C140 70 135 60 120 56 C105 52 85 58 75 68 C68 74 62 80 60 85 Z" fill="#1e293b"/>
    <path d="M78 80 Q86 76 92 80" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <path d="M108 80 Q114 76 122 80" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <circle cx="85" cy="88" r="4.5" fill="#0f172a"/>
    <circle cx="115" cy="88" r="4.5" fill="#0f172a"/>
    <circle cx="86.5" cy="86.5" r="1.5" fill="#ffffff"/>
    <circle cx="116.5" cy="86.5" r="1.5" fill="#ffffff"/>
    <path d="M98 94 Q100 99 103 99" stroke="#ea580c" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6"/>
    <path d="M88 108 Q100 120 112 108" stroke="#991b1b" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M92 109 Q100 116 108 109" fill="#ffffff" opacity="0.9"/>
    <rect x="74" y="80" width="22" height="16" rx="4" fill="none" stroke="#334155" stroke-width="2.2"/>
    <rect x="104" y="80" width="22" height="16" rx="4" fill="none" stroke="#334155" stroke-width="2.2"/>
    <line x1="96" y1="87" x2="104" y2="87" stroke="#334155" stroke-width="2.2"/>
  </svg>`;
}

// Inisialisasi Event Handlers
document.addEventListener("DOMContentLoaded", () => {
  renderProfileElements();

  // Mobile Menu Toggle
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });
  }

  // Modal Edit Profil
  const openModalBtn = document.getElementById("btnOpenEditModal");
  const closeModalBtn = document.getElementById("btnCloseModal");
  const editModal = document.getElementById("editProfileModal");
  const editForm = document.getElementById("editProfileForm");
  const avatarInput = document.getElementById("avatarInput");
  const resetProfileBtn = document.getElementById("btnResetDefault");

  if (openModalBtn && editModal) {
    openModalBtn.addEventListener("click", () => {
      editModal.classList.add("active");
    });
  }

  if (closeModalBtn && editModal) {
    closeModalBtn.addEventListener("click", () => {
      editModal.classList.remove("active");
    });
  }

  if (editModal) {
    editModal.addEventListener("click", (e) => {
      if (e.target === editModal) {
        editModal.classList.remove("active");
      }
    });
  }

  // Handle Foto Upload (dengan kompresi otomatis)
  let pendingAvatarBase64 = null;
  if (avatarInput) {
    avatarInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar (JPG, PNG, WebP).");
        e.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran gambar maksimal 5 MB.");
        e.target.value = "";
        return;
      }

      try {
        pendingAvatarBase64 = await compressImageFile(file, 400, 0.8);
        const previewImg = document.getElementById("avatarPreviewInModal");
        if (previewImg) previewImg.src = pendingAvatarBase64;
      } catch (err) {
        console.error("Gagal memproses gambar:", err);
        alert("Gagal memproses gambar. Silakan pilih file gambar lain.");
        e.target.value = "";
      }
    });
  }

  // Form Submit Simpan
  if (editForm) {
    editForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const current = getProfileData();
      const formData = new FormData(editForm);

      formData.forEach((value, key) => {
        if (key !== "avatarFile" && typeof value === "string") {
          current[key] = value.trim();
        }
      });

      if (pendingAvatarBase64) {
        current.avatarUrl = pendingAvatarBase64;
      }

      if (saveProfileData(current)) {
        pendingAvatarBase64 = null;
        if (avatarInput) avatarInput.value = "";
        if (editModal) editModal.classList.remove("active");
        showToast("Data profil Anda berhasil diperbarui!");
      }
    });
  }

  // Reset ke Default
  if (resetProfileBtn) {
    resetProfileBtn.addEventListener("click", () => {
      if (confirm("Kembalikan data profil ke contoh bawaan?")) {
        localStorage.removeItem("siswa_profil_data");
        pendingAvatarBase64 = null;
        if (avatarInput) avatarInput.value = "";
        renderProfileElements();
        if (editModal) editModal.classList.remove("active");
        showToast("Profil dikembalikan ke data default.");
      }
    });
  }

  // Contact Form Mocking
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Terima kasih! Pesan Anda telah terkirim.");
      contactForm.reset();
    });
  }
});

// Toast Notifikasi
function showToast(message) {
  let toast = document.getElementById("notificationToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "notificationToast";
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.right = "24px";
    toast.style.backgroundColor = "#0f172a";
    toast.style.color = "#ffffff";
    toast.style.padding = "12px 24px";
    toast.style.borderRadius = "12px";
    toast.style.boxShadow = "0 10px 25px rgba(0,0,0,0.2)";
    toast.style.fontSize = "0.95rem";
    toast.style.fontWeight = "500";
    toast.style.zIndex = "9999";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(15px)";
    toast.style.transition = "all 0.3s ease";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateY(0)";

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(15px)";
  }, 3500);
}