// Luyện tập bài "Chẩn đoán khách hàng". Thêm tình huống: thêm một mục vào CASES.
// why: giải thích cho từng khoảng trống theo thứ tự GAPS; ok: vị trí các đáp án đúng.
(function () {
  const GAPS = ["Chiến lược chưa rõ", "Mức chấp nhận rủi ro", "Quản trị và kiểm soát", "Đo lường", "Thay đổi cách vận hành"];
  const CASES = [
    {
      who: "Giám đốc một chuỗi bán lẻ",
      say: "Tháng trước tôi mở trợ lý AI cho cả 40 cửa hàng. Tôi chưa nói phải dùng vào việc gì, để mỗi nơi tự nghĩ. Giờ nơi viết bài đăng, nơi soạn lịch trực, chẳng đâu làm tới nơi tới chốn.",
      ok: [0],
      why: ["“Chưa nói phải dùng vào việc gì” và kết quả rải rác: không có quy trình ưu tiên.", "Khách không nhắc tới duyệt hay mức rủi ro.", "Khách không nói về chính sách, tài khoản hay nhật ký.", "Khách đang than về hướng đi. Chưa có câu nào về cách đo.", "Không có câu nào cho thấy việc dồn sang khâu khác."]
    },
    {
      who: "Trưởng phòng CNTT một bệnh viện",
      say: "Chúng tôi có quy định dùng AI dài 30 trang, phân rõ việc nào rủi ro cao, việc nào thấp. Nhưng nhân viên nghỉ việc ba tháng rồi mà tài khoản vẫn đăng nhập được, và tôi không biết ai đã đưa gì lên đó.",
      ok: [2],
      why: ["Khách không nói về việc chọn quy trình ưu tiên.", "Khách đã phân mức rủi ro rõ ràng. Phần còn thiếu là thực thi.", "Tài khoản không bị thu hồi, không tra được nhật ký: chính sách chỉ nằm trên giấy.", "Khách không nói về hiệu quả.", "Không có dấu hiệu tắc ở khâu sau."]
    },
    {
      who: "Quản lý trung tâm chăm sóc khách hàng",
      say: "AI soạn thư trả lời chỉ mất vài giây. Nhưng thư nào cũng phải chờ hai trưởng nhóm đọc và ký như trước giờ. Hàng chờ ký dài gấp ba, khách nhận thư vẫn chậm y như cũ.",
      ok: [4],
      why: ["Khách đã có một quy trình cụ thể là trả lời thư.", "Bước ký là thói quen cũ. Khách không nói nó đến từ quy định rủi ro. Đáng hỏi thêm, chưa đủ để kết luận.", "Không có câu nào về tài khoản, nhật ký hay chính sách.", "Khách đang đo được: hàng chờ dài gấp ba, thời gian không đổi.", "Khâu soạn nhanh lên, chỗ tắc chuyển sang khâu ký vì quy trình giữ nguyên."]
    },
    {
      who: "Phó giám đốc một công ty bảo hiểm",
      say: "Muốn thử AI trên dữ liệu giả cũng phải qua hội đồng rủi ro như với dữ liệu khách hàng thật, nên nửa năm chưa thử được gì. Mới có một nhóm nhỏ được dùng, và khi sếp hỏi được lợi gì thì tôi chỉ có số người đăng ký.",
      ok: [1, 3],
      why: ["Khách không nói thiếu ưu tiên. Có thể hỏi thêm nhóm nhỏ đó đang làm gì.", "Dữ liệu giả bị duyệt như dữ liệu thật: rủi ro chưa được chia mức.", "Quy trình duyệt đang chạy thật, thậm chí quá chặt. Vấn đề nằm ở mức độ.", "“Chỉ có số người đăng ký”: mới dừng ở tầng sử dụng, chưa nối tới kết quả.", "Chưa triển khai đủ để thấy khâu nào bị dồn việc."]
    },
    {
      who: "Chủ một xưởng in",
      say: "Tôi chọn đúng một việc là báo giá. Thử nghiệm làm nhanh, còn dữ liệu khách thì khóa kỹ, tuần nào tôi cũng xem nhật ký. Thời gian báo giá từ một ngày còn hai giờ, đơn chốt tăng 12%. Giờ tôi muốn làm tiếp khâu lên lịch máy.",
      ok: [],
      why: ["Khách chọn đúng một quy trình và đã có bước kế tiếp.", "Thử nghiệm và dữ liệu thật có mức kiểm soát khác nhau.", "Khách xem nhật ký hằng tuần: kiểm soát đang chạy thật.", "Có chỉ số quy trình và kết quả kinh doanh.", "Không có dấu hiệu tắc. Nên theo dõi khâu sản xuất khi đơn tăng."]
    }
  ];

  const box = document.getElementById("quiz");
  let at = 0, score = 0;

  function restart() { at = 0; score = 0; show(true); }

  function show(focus) {
    if (at >= CASES.length) return finish();
    const c = CASES[at];
    box.innerHTML = `
      <div class="quiz-top"><span>Tình huống ${at + 1}/${CASES.length}</span><span>Đúng: ${score}</span></div>
      <blockquote><b>${c.who}:</b> “${c.say}”</blockquote>
      <form>
        <fieldset><legend tabindex="-1">Khách đang vướng khoảng trống nào?</legend>
          ${[...GAPS, "Không có khoảng trống nào rõ ràng"].map((g, i) =>
            `<label class="opt"><input type="checkbox" value="${i}"><span>${g}<span class="why" hidden></span></span></label>`).join("")}
        </fieldset>
        <div class="result" role="status"></div>
        <div class="actions"><button class="btn" disabled>Kiểm tra</button><button type="button" class="btn ghost" data-restart>Làm lại từ đầu</button></div>
      </form>`;
    const form = box.querySelector("form"), btn = form.querySelector("button"), NONE = GAPS.length;
    const inputs = [...form.querySelectorAll("input")];
    let checked = false;
    form.addEventListener("change", e => {
      // "Không có" và các khoảng trống loại trừ nhau
      if (e.target.checked) inputs.forEach((x, i) => { if ((+e.target.value === NONE) !== (i === NONE)) x.checked = false; });
      btn.disabled = !inputs.some(x => x.checked);
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (checked) { at++; return show(true); }
      checked = true;
      const right = c.ok.length ? c.ok : [NONE];
      const good = inputs.every((x, i) => x.checked === right.includes(i));
      if (good) score++;
      inputs.forEach((x, i) => {
        x.disabled = true;
        const o = x.closest(".opt");
        if (right.includes(i)) o.classList.add("right"); else if (x.checked) o.classList.add("wrong");
        const w = o.querySelector(".why");
        if (c.why[i]) { w.textContent = (right.includes(i) ? "Có. " : "Không chọn. ") + c.why[i]; w.hidden = false; }
      });
      const r = form.querySelector(".result");
      r.className = "result " + (good ? "ok" : "bad");
      r.textContent = good ? "Đúng rồi." : "Chưa đúng. Xem giải thích ở từng dòng.";
      box.querySelector(".quiz-top span:last-child").textContent = `Đúng: ${score}`;
      btn.textContent = at + 1 < CASES.length ? "Tình huống tiếp theo" : "Xem kết quả";
    });
    form.querySelector("[data-restart]").onclick = restart;
    if (focus) form.querySelector("legend").focus({ preventScroll: true });
    if (focus) box.scrollIntoView({ block: "start" });
  }

  function finish() {
    box.innerHTML = `
      <h3 tabindex="-1">Kết quả: ${score}/${CASES.length}</h3>
      <p>${score === CASES.length ? "Bạn đã biết dựa vào bằng chứng để kết luận." : "Xem lại bài 5 khoảng trống, rồi thử lần nữa. Lỗi hay gặp là chọn thêm những dòng khách chưa hề nói tới."}</p>
      <div class="actions"><button type="button" class="btn">Làm lại từ đầu</button></div>`;
    box.querySelector("button").onclick = restart;
    box.querySelector("h3").focus({ preventScroll: true });
  }
  show(false);
})();
