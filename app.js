// 1. Data lomba — sumber kebenaran (single source of truth)
const events = [
  {
    id: 1,
    title: "Lomba ESCAPE UI 2026",
    category: "SMA",
    deadline: "2026-12-27",
    description: "Kompetisi esai dan inovasi untuk siswa SMA se-Indonesia.",
    image: "https://i.ibb.co.com/8DhVQTn1/Instagram-post-Batch-2.png",
  },
  {
    id: 2,
    title: "GM MUN 23rd Edition",
    category: "SMP",
    deadline: "2027-01-31",
    description: "Model United Nations untuk pelajar SMP.",
  },
  {
    id: 3,
    title: "Lomba Poster Ilmiah dan IEC ESCAPE UI 2026",
    category: "Mahasiswa",
    deadline: "2026-12-27",
    description: "Lomba poster ilmiah tingkat mahasiswa.",
  },
];

// 2. Referensi elemen DOM
const eventListEl = document.getElementById("event-list");
const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll(".filter-btn");

// 3. State filter
let currentCategory = "all";
let currentSearch = "";

// 4. Helper: ubah "2026-12-27" menjadi "27 Desember 2026"
function formatDate(isoDate) {
  const date = new Date(isoDate);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// 5. Render daftar lomba berdasarkan state
function renderEvents() {
  const filtered = events.filter((event) => {
    const matchCategory =
      currentCategory === "all" || event.category === currentCategory;

    const matchSearch = event.title
      .toLowerCase()
      .includes(currentSearch.toLowerCase());

    return matchCategory && matchSearch;
  });

  // Edge case: tidak ada hasil
  if (filtered.length === 0) {
    eventListEl.innerHTML = `
      <p class="empty-state">Tidak ada lomba yang cocok dengan pencarian.</p>
    `;
    return;
  }

  // Ubah array -> string HTML, lalu masukkan ke DOM
  eventListEl.innerHTML = filtered
    .map(
      (event) => `
      <article class="event-card">
        <h3>${escapeHTML(event.title)}</h3>
        <p class="meta">
          Kategori: <strong>${escapeHTML(event.category)}</strong> &middot;
          Deadline: <time datetime="${escapeHTML(event.deadline)}">${formatDate(event.deadline)}</time>
        </p>
        ${
          event.image
            ? `<img src="${escapeHTML(event.image)}" alt="Poster ${escapeHTML(event.title)}" class="event-image" />`
            : ""
        }
        <p>${escapeHTML(event.description)}</p>
        <a href="#" class="btn">Lihat Detail</a>
      </article>
    `,
    )
    .join("");
}

// 6. Event listener: tombol filter
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    // reset status aktif semua tombol
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentCategory = btn.dataset.category;
    renderEvents();
  });
});

// 7. Event listener: pencarian real-time
searchInput.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  renderEvents();
});

// 8. Render awal saat halaman dibuka
renderEvents();

// 9. Escape HTML untuk mencegah XSS
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

// 10. Referensi form
const eventForm = document.getElementById("event-form");
const formErrorEl = document.getElementById("form-error");

eventForm.addEventListener("submit", (e) => {
  e.preventDefault(); // cegah reload halaman

  // Ambil nilai form
  const formData = new FormData(eventForm);
  const title = formData.get("title").trim();
  const category = formData.get("category");
  const deadline = formData.get("deadline");
  const description = formData.get("description").trim();
  const image = formData.get("image").trim();

  // Validasi manual
  const errors = [];
  if (title.length < 3) errors.push("Nama lomba minimal 3 karakter.");
  if (!category) errors.push("Kategori wajib dipilih.");
  if (!deadline) errors.push("Deadline wajib diisi.");
  if (deadline && new Date(deadline) < new Date(new Date().toDateString())) {
    errors.push("Deadline tidak boleh di masa lalu.");
  }

  if (errors.length > 0) {
    formErrorEl.textContent = errors.join(" ");
    formErrorEl.hidden = false;
    return;
  }

  // Sembunyikan error
  formErrorEl.hidden = true;

  // Buat objek event baru
  const newEvent = {
    id: events.length > 0 ? Math.max(...events.map((ev) => ev.id)) + 1 : 1,
    title,
    category,
    deadline,
    description: description || "Deskripsi belum tersedia.",
    image: image || undefined,
  };

  // Tambahkan ke array & render ulang
  events.push(newEvent);
  renderEvents();

  // Reset form + fokus ke input pertama
  eventForm.reset();
  document.getElementById("title").focus();
});
