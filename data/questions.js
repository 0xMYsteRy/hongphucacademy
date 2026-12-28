// Câu hỏi nhanh ở trang chủ, mỗi ngày bắt đầu từ một câu khác nhau.
// answer: vị trí đáp án đúng (từ 0). domain + lesson: bài để học tiếp.
window.QUESTIONS = [
  {
    domain: "tin-hoc", lesson: "leetcode-patterns",
    ask: "Danh sách có 1.000.000 số đã sắp xếp. Tìm kiếm nhị phân cần tối đa khoảng bao nhiêu bước?",
    choices: ["20 bước", "1.000 bước", "500.000 bước"], answer: 0,
    why: "Mỗi bước bỏ đi một nửa, mà 2²⁰ = 1.048.576."
  },
  {
    domain: "hoa-hoc", lesson: "hsg-qg-2025-2026-ngay-1",
    ask: "Trong phản ứng Fe₂O₃ + 3CO → 2Fe + 3CO₂, chất nào bị khử?",
    choices: ["CO", "Fe₂O₃", "CO₂"], answer: 1,
    why: "Sắt giảm số oxi hóa từ +3 xuống 0, nên Fe₂O₃ nhận electron và bị khử."
  },
  {
    domain: "fde", lesson: "5-khoang-trong",
    ask: "Khách báo hơn 90% nhân viên đã kích hoạt công cụ AI. Con số này cho biết điều gì?",
    choices: ["Dự án đã có lãi", "Công việc nhanh hơn", "Công cụ đã được mở ra"], answer: 2,
    why: "Đây mới là tín hiệu sử dụng, chưa phải kết quả."
  },
  {
    domain: "tin-hoc", lesson: "system-design",
    ask: "Một trang có lượt đọc gấp 100 lần lượt ghi và database đang quá tải. Nên thử gì trước?",
    choices: ["Thêm cache", "Viết lại bằng ngôn ngữ khác", "Bỏ hết index"], answer: 0,
    why: "Dữ liệu được đọc đi đọc lại, nên giữ sẵn trong bộ nhớ sẽ giảm tải nhiều nhất."
  }
];
