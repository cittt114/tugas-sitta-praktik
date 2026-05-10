// --- FUNGSI LOGIN ---
const loginForm = document.getElementById("formLogin");
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const emailVal = document.getElementById("email").value;
    const passVal = document.getElementById("password").value;

    // Validasi menggunakan dataPengguna dari data.js
    const user = dataPengguna.find(
      (u) => u.email === emailVal && u.password === passVal,
    );

    if (user) {
      localStorage.setItem("userAktif", user.nama);
      localStorage.removeItem("lastSearchedDO"); // Reset DO yang dicari saat login baru
      window.location.href = "dashboard.html";
    } else {
      alert("email/password yang anda masukkan salah");
    }
  });
}

// --- FUNGSI MODAL (Daftar & Lupa) ---
const modal = document.getElementById("modalPopUp");
const modalClose = document.getElementById("modalClose");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
if (document.getElementById("btnDaftar") && modal && modalTitle && modalText) {
  document.getElementById("btnDaftar").onclick = () => {
    modalTitle.innerText = "Pendaftaran";
    modalText.innerHTML =
      'Silakan hubungi admin UT untuk daftar akun.<br /><a href="mailto:admin@ut.ac.id">Daftar akun di sini</a>';
    modal.style.display = "block";
  };
}
if (document.getElementById("btnLupa") && modal && modalTitle && modalText) {
  document.getElementById("btnLupa").onclick = () => {
    modalTitle.innerText = "Lupa Password";
    modalText.innerHTML =
      'Harap hubungi admin UT untuk reset password.<br /><a href="mailto:admin@ut.ac.id">Hubungi admin UT</a>';
    modal.style.display = "block";
  };
}
if (modalClose && modal) {
  modalClose.onclick = () => {
    modal.style.display = "none";
  };
}
window.onclick = (event) => {
  if (modal && event.target === modal) {
    modal.style.display = "none";
  }
};

function bukaBantuan() {
  const modal = document.getElementById("modalPopUp");
  const modalTitle = document.getElementById("modalTitle");
  const modalText = document.getElementById("modalText");
  if (modal && modalTitle && modalText) {
    modalTitle.innerText = "Bantuan SITTA";
    modalText.innerHTML = `
      <strong>Sistem Informasi Tracking & Transaksi Aset</strong><br><br>
      <b>Dashboard:</b> Pantau stok, transaksi, dan tracking DO Anda.<br>
      <b>Tracking:</b> Cari status pengiriman berdasarkan nomor DO.<br>
      <b>Laporan:</b> Lihat monitoring progress dan rekap bahan ajar.<br>
      <b>Histori:</b> Riwayat transaksi bahan ajar.<br>
      <b>Stok:</b> Informasi dan pengelolaan stok bahan ajar.<br><br>
      Untuk bantuan lebih lanjut, hubungi admin UT.
    `;
    modal.style.display = "block";
  }
}

function tampilkanGreeting() {
  const greeting = document.getElementById("greeting");
  const namaUser = localStorage.getItem("userAktif");
  if (greeting) {
    greeting.textContent = namaUser
      ? `Halo, ${namaUser}! Selamat datang kembali di SITTA.`
      : "Selamat datang di SITTA.";
  }
}

function updateDashboardCards() {
  const totalStok = Array.isArray(dataBahanAjar)
    ? dataBahanAjar.reduce((sum, item) => sum + Number(item.stok || 0), 0)
    : 0;
  const totalTransaksi = Array.isArray(dataTransaksi)
    ? dataTransaksi.length
    : 0;
  const transaksiSelesai = Array.isArray(dataTransaksi)
    ? dataTransaksi.filter((item) => item.status === "Selesai").length
    : 0;

  const cardStok = document.getElementById("cardStokTotal");
  const cardTransaksi = document.getElementById("cardTotalTransaksi");
  const cardSelesai = document.getElementById("cardTransaksiSelesai");

  if (cardStok) cardStok.textContent = totalStok.toLocaleString();
  if (cardTransaksi) cardTransaksi.textContent = totalTransaksi;
  if (cardSelesai) cardSelesai.textContent = transaksiSelesai;
}

// --- FUNGSI TAMPILKAN TRACKING DI DASHBOARD ---
function tampilkanTrackingDashboard() {
  const container = document.getElementById("trackingContainer");
  const reportContainer = document.getElementById("reportContainer");
  const namaUser = localStorage.getItem("userAktif");
  const lastSearchedDO = localStorage.getItem("lastSearchedDO");
  if (!container) return;

  container.innerHTML = ""; // Clear previous content
  container.style.display = "block"; // Show the container
  if (reportContainer) reportContainer.style.display = "none"; // Hide report if shown

  let trackingData = null;

  if (lastSearchedDO && dataTracking[lastSearchedDO]) {
    // Prioritas tampilkan DO yang dicari
    trackingData = dataTracking[lastSearchedDO];
  } else if (namaUser) {
    // Jika tidak ada DO dicari, tampilkan berdasarkan nama user
    trackingData = Object.values(dataTracking).find((t) => t.nama === namaUser);
  }

  if (!trackingData) {
    container.innerHTML =
      "<h3>Tracking Pengiriman</h3><p>Tidak ada data tracking untuk Anda.</p>";
    container.style.display = "block";
    return;
  }

  // Warna status
  let statusColor = "#ffc107"; // Default kuning
  let statusIcon = "⏳"; // Default ikon
  if (trackingData.status === "Selesai") {
    statusColor = "#28a745"; // Hijau
    statusIcon = "✅";
  } else if (trackingData.status === "Dalam Perjalanan") {
    statusColor = "#007bff"; // Biru
    statusIcon = "🚚";
  } else if (trackingData.status === "Dikirim") {
    statusColor = "#17a2b8"; // Cyan
    statusIcon = "📦";
  }

  let html = "<h3>Tracking Pengiriman</h3>";
  if (lastSearchedDO) {
    html += "<div style='margin-bottom: 10px;'>";
    html +=
      "<p style='color: #667eea; font-weight: bold;'>Menampilkan hasil pencarian DO: " +
      lastSearchedDO +
      "</p>";
    html +=
      "<button onclick='resetTracking()' style='padding: 5px 10px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;'>Reset ke Tracking Saya</button>";
    html += "</div>";
  }
  html +=
    "<div class='tracking-info' style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);'>";
  html +=
    "<div style='display: flex; align-items: center; margin-bottom: 15px;'>";
  html +=
    "<img src='../img/ut.png' alt='Profile' style='width: 60px; height: 60px; border-radius: 50%; margin-right: 15px; border: 3px solid white;'>";
  html += `<div><h4 style='margin: 0; color: white;'>${trackingData.nama}</h4><p style='margin: 0; font-size: 0.9em; opacity: 0.9;'>Penerima</p></div>`;
  html += "</div>";
  html += `<p><strong>No. DO:</strong> ${trackingData.nomorDO}</p>`;
  html += `<p><strong>Status:</strong> <span class='status-badge status-${trackingData.status.toLowerCase().replace(" ", "-")}' style='background: ${statusColor}; color: white; padding: 5px 10px; border-radius: 20px; font-size: 0.9em;'>${statusIcon} ${trackingData.status}</span></p>`;
  html += `<p><strong>Ekspedisi:</strong> ${trackingData.ekspedisi}</p>`;
  html += `<p><strong>Tanggal Kirim:</strong> ${trackingData.tanggalKirim}</p>`;
  html += `<p><strong>Paket:</strong> ${trackingData.paket}</p>`;
  html += `<p><strong>Total:</strong> ${trackingData.total}</p>`;
  html += "</div>";

  // Riwayat perjalanan dengan warna
  html += "<h4>Riwayat Perjalanan</h4>";
  html += "<ul style='list-style: none; padding: 0;'>";
  trackingData.perjalanan.forEach((p, index) => {
    let itemClass = "timeline-item";
    if (index === trackingData.perjalanan.length - 1) itemClass += " latest";
    html += `<li class="${itemClass}" style='background: #f8f9fa; margin: 10px 0; padding: 15px; border-radius: 8px; border-left: 5px solid ${statusColor};'>`;
    html += `<strong>${p.waktu}</strong><br>${p.keterangan}`;
    html += "</li>";
  });
  html += "</ul>";

  container.innerHTML = html;
}

// --- FUNGSI LOGOUT ---
function logout() {
  localStorage.removeItem("userAktif");
  localStorage.removeItem("lastSearchedDO"); // Hapus juga DO yang dicari
  window.location.href = "index.html";
}

// --- FUNGSI RESET TRACKING ---
function resetTracking() {
  localStorage.removeItem("lastSearchedDO");
  tampilkanTrackingDashboard(); // Update dashboard
}

// --- FUNGSI CARI DO DI DASHBOARD ---
function cariDO() {
  const no = document.getElementById("dashboardInputDO").value.trim();
  if (no && dataTracking[no]) {
    localStorage.setItem("lastSearchedDO", no);
    tampilkanTrackingDashboard();
  } else {
    alert("Data DO tidak ditemukan! Coba: 2023001234 atau 2023005678");
  }
}

// --- FUNGSI STOK ---
const tbodyStok = document.querySelector("#tabelStok tbody");
if (tbodyStok && typeof dataBahanAjar !== "undefined") {
  dataBahanAjar.forEach((item) => {
    const cover = item.cover || "../img/ut.png";
    let row = `<tr>
        <td><img src="${cover}" alt="${item.namaBarang}" class="book-cover" /></td>
        <td>${item.kodeLokasi}</td>
        <td>${item.kodeBarang}</td>
        <td>${item.namaBarang}</td>
        <td>${item.jenisBarang || "-"}</td>
        <td>${item.edisi || "-"}</td>
        <td>${item.stok}</td>
      </tr>`;
    tbodyStok.innerHTML += row;
  });
}

function tambahBarisStok() {
  const k = document.getElementById("newKode").value.trim();
  const barang = document.getElementById("newBarang").value.trim();
  const jenis = document.getElementById("newJenis").value.trim();
  const edisi = document.getElementById("newEdisi").value.trim();
  const cover =
    document.getElementById("newCover").value.trim() || "../img/ut.png";
  const s = document.getElementById("newStok").value;
  if (!k || !barang || !jenis || !edisi || !s)
    return alert("Isi semua data stok buku!");

  const newItem = {
    kodeLokasi: k,
    kodeBarang: barang.slice(0, 20),
    namaBarang: barang,
    jenisBarang: jenis,
    edisi: edisi,
    stok: Number(s),
    cover: cover,
  };
  dataBahanAjar.push(newItem);

  const tr = document.createElement("tr");
  tr.innerHTML = `
        <td><img src="${cover}" alt="${barang}" class="book-cover" /></td>
        <td>${k}</td>
        <td>${barang.slice(0, 20)}</td>
        <td>${barang}</td>
        <td>${jenis}</td>
        <td>${edisi}</td>
        <td>${s}</td>
      `;
  document.querySelector("#tabelStok tbody").appendChild(tr);

  document.getElementById("newKode").value = "";
  document.getElementById("newBarang").value = "";
  document.getElementById("newJenis").value = "";
  document.getElementById("newEdisi").value = "";
  document.getElementById("newCover").value = "";
  document.getElementById("newStok").value = "";
  alert("Berhasil menambahkan stok buku baru!");
}

// --- FUNGSI LAPORAN DAN HISTORI ---
function tampilkanMonitoringProgress() {
  const container = document.getElementById("reportContainer");
  const trackingContainer = document.getElementById("trackingContainer");
  let html = "<h2>Monitoring Progress DO Bahan Ajar</h2>";
  html +=
    "<table style='width:100%; border-collapse:collapse; margin-top:15px;'>";
  html +=
    "<tr style='background:#f0f0f0;'><th style='border:1px solid #ddd;padding:10px;'>No. Transaksi</th><th style='border:1px solid #ddd;padding:10px;'>Barang</th><th style='border:1px solid #ddd;padding:10px;'>Jumlah</th><th style='border:1px solid #ddd;padding:10px;'>Tipe</th><th style='border:1px solid #ddd;padding:10px;'>Status</th><th style='border:1px solid #ddd;padding:10px;'>Tanggal</th></tr>";
  if (dataTransaksi) {
    dataTransaksi.forEach((item) => {
      const statusColor = item.status === "Selesai" ? "#28a745" : "#ffc107";
      html += `<tr><td style='border:1px solid #ddd;padding:10px;'>${item.nomorTransaksi}</td><td style='border:1px solid #ddd;padding:10px;'>${item.namaBarang}</td><td style='border:1px solid #ddd;padding:10px;'>${item.jumlah}</td><td style='border:1px solid #ddd;padding:10px;'>${item.tipe}</td><td style='border:1px solid #ddd;padding:10px;background:${statusColor};color:white;'>${item.status}</td><td style='border:1px solid #ddd;padding:10px;'>${item.tanggal}</td></tr>`;
    });
  }
  html += "</table>";
  container.innerHTML = html;
  container.style.display = "block";
  if (trackingContainer) trackingContainer.style.display = "none"; // Hide tracking if shown
}

function tampilkanRekapBahanAjar() {
  const container = document.getElementById("reportContainer");
  const trackingContainer = document.getElementById("trackingContainer");
  let html = "<h2>Rekap Bahan Ajar</h2>";
  html +=
    "<table style='width:100%; border-collapse:collapse; margin-top:15px;'>";
  html +=
    "<tr style='background:#f0f0f0;'><th style='border:1px solid #ddd;padding:10px;'>Kode Barang</th><th style='border:1px solid #ddd;padding:10px;'>Nama Barang</th><th style='border:1px solid #ddd;padding:10px;'>Stok</th><th style='border:1px solid #ddd;padding:10px;'>Lokasi</th><th style='border:1px solid #ddd;padding:10px;'>Kondisi Stok</th></tr>";
  if (dataBahanAjar) {
    dataBahanAjar.forEach((item) => {
      let kondisi = "Normal";
      let kondisiColor = "#28a745";
      if (item.stok < 100) {
        kondisi = "Rendah";
        kondisiColor = "#dc3545";
      } else if (item.stok < 300) {
        kondisi = "Sedang";
        kondisiColor = "#ffc107";
      }
      html += `<tr><td style='border:1px solid #ddd;padding:10px;'>${item.kodeBarang}</td><td style='border:1px solid #ddd;padding:10px;'>${item.namaBarang}</td><td style='border:1px solid #ddd;padding:10px;text-align:center;'>${item.stok}</td><td style='border:1px solid #ddd;padding:10px;'>${item.kodeLokasi}</td><td style='border:1px solid #ddd;padding:10px;background:${kondisiColor};color:white;'>${kondisi}</td></tr>`;
    });
  }
  html += "</table>";
  container.innerHTML = html;
  container.style.display = "block";
  if (trackingContainer) trackingContainer.style.display = "none"; // Hide tracking if shown
}

function tampilkanHistoriTransaksi() {
  const container = document.getElementById("reportContainer");
  const trackingContainer = document.getElementById("trackingContainer");
  let html = "<h2>Histori Transaksi Bahan Ajar</h2>";
  html +=
    "<table style='width:100%; border-collapse:collapse; margin-top:15px;'>";
  html +=
    "<tr style='background:#f0f0f0;'><th style='border:1px solid #ddd;padding:10px;'>No. Transaksi</th><th style='border:1px solid #ddd;padding:10px;'>Tanggal</th><th style='border:1px solid #ddd;padding:10px;'>Barang</th><th style='border:1px solid #ddd;padding:10px;'>Jumlah</th><th style='border:1px solid #ddd;padding:10px;'>Tipe</th><th style='border:1px solid #ddd;padding:10px;'>Keterangan</th></tr>";
  if (dataTransaksi) {
    dataTransaksi.forEach((item) => {
      html += `<tr><td style='border:1px solid #ddd;padding:10px;'>${item.nomorTransaksi}</td><td style='border:1px solid #ddd;padding:10px;'>${item.tanggal}</td><td style='border:1px solid #ddd;padding:10px;'>${item.namaBarang}</td><td style='border:1px solid #ddd;padding:10px;text-align:center;'>${item.jumlah}</td><td style='border:1px solid #ddd;padding:10px;'>${item.tipe}</td><td style='border:1px solid #ddd;padding:10px;'>${item.keterangan}</td></tr>`;
    });
  }
  html += "</table>";
  container.innerHTML = html;
  container.style.display = "block";
  if (trackingContainer) trackingContainer.style.display = "none"; // Hide tracking if shown
}

// --- FUNGSI TRACKING ---
function lacakPaket() {
  const no = document.getElementById("inputDO").value.trim();
  const hasil = document.getElementById("hasilTracking");

  if (!no) {
    hasil.innerHTML =
      "<p style='color:#dc3545;'>Masukkan nomor DO terlebih dahulu.</p>";
    return;
  }

  const d = dataTracking[no];
  if (d) {
    localStorage.setItem("lastSearchedDO", no); // Simpan DO yang dicari
    // Warna dan ikon status
    let statusColor = "#ffc107"; // Default kuning
    let statusIcon = "⏳"; // Default ikon
    if (d.status === "Selesai") {
      statusColor = "#28a745"; // Hijau
      statusIcon = "✅";
    } else if (d.status === "Dalam Perjalanan") {
      statusColor = "#007bff"; // Biru
      statusIcon = "🚚";
    } else if (d.status === "Dikirim") {
      statusColor = "#17a2b8"; // Cyan
      statusIcon = "📦";
    }

    let det =
      "<div class='tracking-info' style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); margin-top: 20px;'>";
    det +=
      "<div style='display: flex; align-items: center; margin-bottom: 15px;'>";
    det +=
      "<img src='../img/ut.png' alt='Profile' style='width: 60px; height: 60px; border-radius: 50%; margin-right: 15px; border: 3px solid white;'>";
    det += `<div><h4 style='margin: 0; color: white;'>${d.nama}</h4><p style='margin: 0; font-size: 0.9em; opacity: 0.9;'>Penerima</p></div>`;
    det += "</div>";
    det += `<p><strong>No. DO:</strong> ${d.nomorDO}</p>`;
    det += `<p><strong>Status:</strong> <span style='background: ${statusColor}; color: white; padding: 5px 10px; border-radius: 20px; font-size: 0.9em;'>${statusIcon} ${d.status}</span></p>`;
    det += `<p><strong>Ekspedisi:</strong> ${d.ekspedisi}</p>`;
    det += `<p><strong>Tanggal Kirim:</strong> ${d.tanggalKirim}</p>`;
    det += `<p><strong>Paket:</strong> ${d.paket}</p>`;
    det += `<p><strong>Total:</strong> ${d.total}</p>`;
    det += "</div>";

    // Riwayat perjalanan dengan warna
    det += "<h4 style='color: #333; margin-top: 30px;'>Riwayat Perjalanan</h4>";
    det += "<ul style='list-style: none; padding: 0;'>";
    d.perjalanan.forEach((p, index) => {
      let itemClass = "timeline-item";
      if (index === d.perjalanan.length - 1) itemClass += " latest";
      det += `<li class="${itemClass}" style='background: #f8f9fa; margin: 10px 0; padding: 15px; border-radius: 8px; border-left: 5px solid ${statusColor};'>`;
      det += `<strong>${p.waktu}</strong><br>${p.keterangan}`;
      det += "</li>";
    });
    det += "</ul>";
    hasil.innerHTML = det;
  } else {
    hasil.innerHTML =
      "<p style='color:#dc3545;'>Data tidak ditemukan. Coba: 2023001234 atau 2023005678.</p>";
  }
}

window.addEventListener("load", function () {
  tampilkanGreeting();
  updateDashboardCards();

  const hasil = document.getElementById("hasilTracking");
  if (hasil) {
    const inputDO = document.getElementById("inputDO");
    if (inputDO) inputDO.value = "";
    hasil.innerHTML =
      "<p style='color:#333; font-size:0.98rem;'>Silakan masukkan nomor DO di atas lalu tekan Cari untuk melihat status pengiriman.</p>";
  }
});
