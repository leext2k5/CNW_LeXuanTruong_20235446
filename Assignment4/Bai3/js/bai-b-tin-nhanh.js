/* BÀI B — VIẾT CODE: Lọc tin và đăng tin nhanh (news.html)
   Viết code theo đặc tả.
   Không sửa news.html, không sửa css; chỉ viết JavaScript trong file này. */

// ---------- ĐÃ CHO SẴN (không sửa) ----------
// Chặn việc gửi form tìm kiếm khi nhấn Enter, để trang không bị tải lại.
document.querySelector("#searchbar form").addEventListener("submit", (e) => e.preventDefault());

// ---------- PHẦN BẠN VIẾT ----------
const oTimKiem = document.getElementById("o-tim-kiem");
const dsTin = document.getElementById("list");
const boDem = document.getElementById("bo-dem");
const khongThay = document.getElementById("khong-thay");
const oTieuDe = document.getElementById("tin-tieu-de");
const oNoiDung = document.getElementById("tin-noi-dung");
const nutDang = document.getElementById("nut-dang");
const baoLoi = document.getElementById("bao-loi");

// F1. Bộ đếm "Đang hiển thị x/y tin" trong #bo-dem.
function capNhatBoDem() {
	const tatCa = dsTin.querySelectorAll("li");
	const dangHien = dsTin.querySelectorAll("li:not(.an)");
	boDem.textContent = `Đang hiển thị ${dangHien.length}/${tatCa.length} tin`;
	return dangHien.length;
}

// F2 + F3. Lọc tin khi gõ vào #o-tim-kiem (sự kiện keyup) và thông báo #khong-thay.
function locTin() {
	const tuKhoa = oTimKiem.value;
	const tuKhoaThuong = tuKhoa.toLowerCase();

	for (const muc of dsTin.querySelectorAll("li")) {
		const vanBan = muc.querySelector("h3").textContent + " " + muc.querySelector("p").textContent;
		const khop = vanBan.toLowerCase().includes(tuKhoaThuong);
		muc.classList.toggle("an", !khop);
	}

	if (capNhatBoDem() === 0) {
		// textContent để từ khoá hiện nguyên văn, không bị diễn giải thành thẻ HTML.
		khongThay.textContent = `Không tìm thấy tin nào cho "${tuKhoa}"`;
		khongThay.classList.remove("an");
	} else {
		khongThay.textContent = "";
		khongThay.classList.add("an");
	}
}

oTimKiem.addEventListener("keyup", locTin);

// F4. Nút "Read more >>" / "Thu gọn <<" — MỘT trình lắng nghe đặt trên #list.
dsTin.addEventListener("click", (e) => {
	// Chỉ xử lý khi bấm trúng nút .more; bấm vào tiêu đề, đoạn văn, khoảng trống thì bỏ qua.
	if (e.target.nodeName !== "BUTTON" || !e.target.classList.contains("more")) {
		return;
	}
	const nut = e.target;
	const doan = nut.parentNode.querySelector("p");
	const moRong = doan.classList.toggle("day-du");
	nut.textContent = moRong ? "Thu gọn <<" : "Read more >>";
});

// F5. Nút #nut-dang: kiểm tra dữ liệu, tạo <li> mới, chèn vào đầu #list.
nutDang.addEventListener("click", () => {
	const tieuDe = oTieuDe.value;
	const noiDung = oNoiDung.value;

	if (tieuDe.trim() === "" || noiDung.trim() === "") {
		baoLoi.textContent = "Vui lòng nhập đủ tiêu đề và nội dung.";
		return;
	}

	// Tạo bằng createElement + textContent để nội dung người dùng nhập hiện nguyên văn.
	const muc = document.createElement("li");
	const thoiGian = document.createElement("span");
	thoiGian.className = "time";
	thoiGian.textContent = homNay();
	const h3 = document.createElement("h3");
	h3.textContent = tieuDe;
	const doan = document.createElement("p");
	doan.textContent = noiDung;
	const nut = document.createElement("button");
	nut.type = "button";
	nut.className = "more";
	nut.textContent = "Read more >>";
	muc.append(thoiGian, h3, doan, nut);
	dsTin.prepend(muc);

	oTieuDe.value = "";
	oNoiDung.value = "";
	baoLoi.textContent = "";

	// Áp lại bộ lọc đang gõ cho cả tin mới, đồng thời cập nhật bộ đếm.
	locTin();
});

// Bộ đếm đúng ngay khi tải trang.
locTin();
