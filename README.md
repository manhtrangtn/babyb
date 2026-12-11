# Bé Ăn Ngon – Thực đơn ăn dặm 6–23 tháng

Trang web giúp bố mẹ lấy thực đơn ăn dặm theo **ngày / tuần / tháng** cho bé từ 6 đến 23 tháng tuổi.
Mọi quy tắc dựa trên tài liệu *"Hướng dẫn ăn bổ sung cho trẻ em từ 6 tháng tuổi đến 23 tháng tuổi"*
(ban hành kèm Quyết định số 318/QĐ-BYT ngày 30/01/2026 của Bộ Y tế).

## Tính năng

- **Hồ sơ bé**: ngày sinh, còn bú mẹ hay không, thực phẩm bé đã ăn quen, thực phẩm không dùng (dị ứng).
- **Thực đơn ngày**: các bữa theo giờ gợi ý, định lượng từng thực phẩm (Bảng 8), cách nấu, nút **"Vì sao?"**
  giải thích cách tính kèm trích dẫn mục/bảng/trang của tài liệu, nút **"Đổi món"**.
- **Tổng kết ngày**: số nhóm thực phẩm đạt được trên 8 nhóm (chỉ số MDD), số bữa, sữa, nước.
- **Thực đơn tuần, tháng**, **danh sách đi chợ** theo tuần, in được.
- **Cơ sở & cách tính**: bảng định lượng, các bước ghép thực đơn, an toàn thực phẩm, và danh sách
  những điểm trang tự giả định (khi tài liệu không nêu con số cụ thể).
- Tập thực phẩm mới từng loại một (3 ngày), chế độ "bé đang ốm / vừa khỏi bệnh".
- **Nhật ký**: ghi bé có bình thường không trong mỗi ngày tập thực phẩm mới; khi bé có biểu hiện lạ, thực phẩm
  bị bỏ khỏi thực đơn từ hôm sau và tạm dừng tập món mới. Ghi bé ăn được bao nhiêu mỗi bữa (hết / một nửa / ít /
  không ăn); món bé không ăn được để vài ngày rồi gợi ý lại. Thống kê món bé hay ăn hết, món bé chưa chịu ăn.
- **Sao lưu và chia sẻ**: file sao lưu đầy đủ; link và mã QR để người thân có cùng hồ sơ, cùng thực đơn.
- Dữ liệu chỉ lưu trên trình duyệt (localStorage), không cần đăng nhập.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `src/data/document.ts` | Thông tin tài liệu gốc và các trích dẫn (mục, bảng, số trang) |
| `src/data/stages.ts` | Quy tắc theo giai đoạn: Bảng 8, số bữa, nước, lịch giờ |
| `src/data/foods.ts` | Kho thực phẩm, nhóm thực phẩm, kiểu món nền, thực phẩm dễ hóc |
| `src/engine/planner.ts` | Bộ ghép thực đơn và phần giải thích "Vì sao?" |
| `src/engine/journal.ts` | Nhãn và thống kê nhật ký ăn |
| `src/backup.ts` | Kiểm tra hồ sơ, file sao lưu, mã chia sẻ |
| `src/engine/shopping.ts` | Danh sách đi chợ |
| `src/engine/planner.test.ts` | Kiểm thử các quy tắc (định lượng, an toàn, đa dạng, tập món mới) |
| `src/components`, `src/views` | Giao diện; icon thực phẩm là SVG tự vẽ, icon giao diện từ Lucide |

## Chạy thử

```bash
npm install
npm run dev      # mở http://localhost:5173
npm test         # chạy kiểm thử
npm run build    # tạo bản tĩnh trong dist/
```

> Thực đơn chỉ mang tính tham khảo. Trẻ có bệnh lý, dị ứng hoặc chậm tăng trưởng cần được cán bộ y tế tư vấn riêng.
