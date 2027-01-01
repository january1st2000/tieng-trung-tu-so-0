# SYNC-5 · Đặc tả đồng bộ

**Bản đặc tả 1.1 (`schema: 1`), 31/12/2026.** Claude viết, chờ Codex soát và xác nhận ở Issue 14. Đổi nội dung thì tăng số bản hoặc ghi vào mục 11, không sửa lặng lẽ.

- Mã máy chủ: `supabase/migrations/20261231000001_sync_v1.sql`, rồi `20270101000001_luyen_viet.sql`. Mẫu JSON: `docs/sync/mau/*.json`, do bộ kiểm thử ghi ra từ phản hồi thật của PostgreSQL 16, không viết tay. `node supabase/tests/run.js` báo lỗi nếu mẫu lệch với máy chủ.
- Quy tắc ở mục 3 đến 5 đã chạy thử bằng `node supabase/tests/mo-phong.js`: ba máy sửa ngẫu nhiên, mất mạng, mất phản hồi, đóng trang giữa chừng. Lớp `Device` trong tệp đó là máy học ngắn nhất làm đúng đặc tả, dùng để đối chiếu.
- Đăng nhập và API đã chạy với PostgREST và Supabase Auth bản chính thức **ở máy thử**: `node supabase/tests/api.js`. **Chưa chạy trên Supabase thật.**

## 1. Nguyên tắc

1. Máy học lưu trên trình duyệt trước, như hiện nay. Máy chủ chỉ là bản chép chung. Máy chủ hỏng thì vẫn học được.
2. Mặc định tắt. Chưa có cấu hình thì trang không gửi yêu cầu nào.
3. Đồng bộ theo **từng mục**, không bao giờ gửi hay ghi đè cả ngăn.
4. **Thiếu không có nghĩa là xóa.** Máy trống, máy đã cắt bớt nhật ký, hay ngăn bị hỏng đều không sinh lệnh xóa. Chỉ gửi xóa khi người học bấm bỏ.
5. Máy chủ quyết định thứ tự bằng số `rev`. Giờ của máy học không quyết định mục nào thắng ở máy chủ.
6. Danh tính lấy từ phiên đăng nhập. `user_id` gửi kèm bị bỏ qua.

## 2. Các số cần nhớ

| Tên | Nghĩa |
| --- | --- |
| `rev` | Số phiên bản do máy chủ cấp, tăng dần trong một tài khoản. Các lần gửi của một tài khoản xếp hàng, nên máy đang tải không sót mục |
| `cursor` | `rev` lớn nhất đã tải **và đã lưu xong** ở máy này |
| `epoch` | Đợt dữ liệu, bắt đầu từ 1. Tăng khi người học xóa sạch dữ liệu trên máy chủ |
| `opId` | UUID chữ thường, tạo một lần cho một lô, lưu cùng lô trong hàng đợi. Gửi lại phải giữ nguyên cả `opId` lẫn nội dung |
| `deviceId` | 8 đến 64 ký tự `A-Z a-z 0-9 _ -`, tạo ngẫu nhiên một lần cho mỗi trình duyệt **và mỗi tài khoản**. Không chứa tên máy |
| `baseRev` | `rev` mà máy này đang có khi sửa mục. 0 là chưa từng thấy mục đó |

## 3. Ba hàm

Gọi `POST {URL}/rest/v1/rpc/{tên hàm}`, thân `{"request": {…}}`, đầu `apikey: {publishable key}` và `Authorization: Bearer {access token}`. Hàm luôn trả HTTP 200 với `ok: true` hoặc `ok: false` kèm `error`, trừ khi yêu cầu không tới được hàm (mục 8).

### `sync_push`

```json
{ "schema": 1, "opId": "uuid", "deviceId": "may-tinh-01", "epoch": 1,
  "changes": [ { "kind": "note", "id": "水", "baseRev": 5, "data": { "text": "nước" } },
               { "kind": "fav", "id": "火", "baseRev": 7, "deleted": true } ] }
```

- 1 đến 200 mục mỗi lô, cả yêu cầu tối đa 1 MB, mỗi mục tối đa 256 KB. Một mục không xuất hiện hai lần trong lô.
- `data` luôn là đối tượng. Xóa thì có `deleted: true` và không có `data`.
- Sai khuôn thì cả lô bị từ chối, không ghi gì. Đúng khuôn thì mỗi mục có kết quả riêng trong `results`, cùng thứ tự với `changes`:

| `status` | Nghĩa | Máy học làm gì |
| --- | --- | --- |
| `ok` | Đã ghi, hoặc máy chủ đã có đúng nội dung này | Lưu `rev` mới, bỏ mục khỏi hàng đợi |
| `conflict` | Máy khác đã sửa trước. `current` là bản hiện tại, gồm `rev`, `deleted` và `data` nếu chưa xóa | Gộp theo mục 5, đặt `baseRev = current.rev`, gửi lại với **`opId` mới**. Gộp xong mà giống `current` thì thôi |
| `conflict`, `current: null` | Máy chủ không có mục này | `event`: bỏ khỏi hàng đợi, máy chủ đã cắt câu cũ. Loại khác: gửi lại với `baseRev: 0` |
| `rejected` | `not_deletable` hoặc `quota_exceeded` | Giữ dữ liệu ở máy, dừng gửi mục đó, báo người học |

- `replayed: true` nghĩa là máy chủ đã ghi lô này từ trước và trả lại đúng kết quả cũ. Máy chủ nhớ kết quả 60 ngày. Gửi lại sau 60 ngày vẫn an toàn: mục giống thì `ok`, mục đã đổi thì `conflict`.

### `sync_pull`

`{ "schema": 1, "epoch": 1, "cursor": 0, "limit": 200 }` trả `items` theo `rev` tăng dần, `cursor` mới, `more` và `epoch`.

- Lần đầu gửi `epoch: null`, `cursor: 0`. `limit` từ 1 đến 500, mặc định 200. Mỗi trang dừng ở khoảng 1 MB.
- Lặp tới khi `more` là `false`. **Chỉ lưu `cursor` sau khi đã lưu xong các mục của trang đó.** Đóng trang giữa chừng thì tải lại trang đó, áp dụng hai lần không sao.
- Mục có thay đổi đang chờ gửi: không ghi đè. Gộp theo mục 5, cập nhật `baseRev` của thay đổi đang chờ.
- Lô đang gửi dở mà chưa biết kết quả thì **không được sửa**. Gửi lại nguyên văn cho tới khi có kết quả, **rồi mới được tải và mới được tạo lô mới**. Tải trước sẽ coi chính bản của máy này là bản của máy khác và làm mất thay đổi: 9/60 kịch bản thử bị mất ghi chú.
- Mục tải về có `rev` không lớn hơn `rev` máy đang có thì bỏ qua. Đó là chính thứ máy này vừa gửi.

### `sync_wipe`

`{ "schema": 1, "epoch": 1, "confirm": "XOA HET" }` xóa hết dữ liệu trên máy chủ, tăng `epoch`. Chỉ gọi khi người học bấm xóa dữ liệu trên máy chủ và đã xác nhận. Nút “xóa hết” ở máy học không gọi hàm này.

## 4. Từng loại mục

Trạng thái là phần đã qua bộ lọc của `js/store.js`. `<máy>` là `deviceId`.

| `kind` | `id` | `data` | Ngăn ở máy | Xóa được |
| --- | --- | --- | --- | --- |
| `done`, `begun`, `met` | mã bài hoặc từ | `{day}` | v1 `done`, v2 `begun`, `met` | Không dùng |
| `card` | từ | `{level, due, miss?}` | v1 `cards` | Có |
| `skill`, `seen` | mã bài | `{parts: […]}` | v1 `skills`, `seen` | Không dùng |
| `speak` | mã bài | nguyên giá trị | v1 `speak` | Không dùng |
| `test` | mã bài kiểm tra | kết quả **tốt nhất** | v1 `tests` | Không dùng |
| `late` | mã bài kiểm tra | kết quả **gần nhất**, `n` | v2 `late` | Không dùng |
| `hist` | mã lượt | nguyên giá trị | v2 `hist` | Máy chủ từ chối |
| `word` | `<từ>/goc`, `<từ>/<máy>` | nguyên giá trị | v2 `words` | Không dùng |
| `day` | `<ngày>/goc`, `<ngày>/<máy>` | `{s, k, r}` | v2 `days` | Không dùng |
| `mix` | `<A\|B>/goc`, `<A\|B>/<máy>` | `{n}` | v2 `mix` | Không dùng |
| `wrong` | mã câu | nguyên giá trị | v2 `wrong` | Có |
| `fav`, `mine` | từ | `{}` | v2 `fav`, `mine` | Có |
| `note` | từ | `{text, khac?}` | v2 `notes` | Có |
| `pref` | `last`, `start`, `from`, `place`, `pinyin`, `min`, `speed` | `{v}` | v1 và v2 `set` | Không dùng |
| `plan` | ngày | `{min, items}` | kế hoạch | Không dùng |
| `event` | `eventId` | nguyên sự kiện | nhật ký | Máy chủ từ chối |
| `mock` | `<cấp>/<mã lượt>` | nguyên kết quả | thi thử | Máy chủ từ chối |
| `run` | `<khóa phiên>#<mã lượt>` | nguyên phiên | `phien/` | Có, khi làm xong hoặc bỏ |
| `write` | chữ | `{luot: {<mã lượt>: nguyên giá trị}}` | `viet-chu` | Máy chủ từ chối |
| `piece`, `fill` | số nhóm chữ, từ 0 | `{luot: {<mã lượt>: nguyên giá trị}}` | `manh-chu`, `dien-chu` | Máy chủ từ chối |

Ba loại cuối có từ bản 1.3. Một gói chứa mọi lượt của một chữ hoặc một nhóm, nên phần luyện viết không quá 140 mục cho mỗi tài khoản. Gói ở máy có ít lượt hơn gói đã gửi nghĩa là máy bị mất dữ liệu: **không gửi**, phải tải lại từ đầu rồi gộp. Nét viết tay không được lưu nên không có trong gói.

Đo trên `main`: một phiên thi mới tạo dài 12.851 ký tự ở HSK 1, 23.503 ở HSK 2 và 31.098 ở HSK 3, dưới trần 256 KB.

Không đồng bộ: đồng hồ chung, bản sao trước khi nhập, bản `-goc`, `-hong`, ngăn chờ, bản giữ phiên. Không có loại mục nào chứa bản ghi âm, và không được thêm.

### Tránh hai nguồn số liệu

- Điểm: `test` và `late` là kết quả rút gọn, `hist` và `mock` là lịch sử. Trang không cộng `test` vào `hist`. Lệch nhau thì tin lịch sử.
- Lịch ôn: chỉ có `card`. Không tính lại từ nhật ký.
- Tổng số theo ngày và theo từ: chỉ có `day`, `word`, `mix`. Không cộng thêm từ `event`, vì nhật ký có trần.

### Bộ đếm: dòng `goc` và dòng riêng của từng máy

Gộp bằng số lớn hơn, như khi nhập bản sao lưu, sẽ mất số khi hai máy cùng học trong một ngày. Cộng thẳng thì nhập một bản sao lưu ở hai máy sẽ đếm đôi. Nên tách:

- **`…/goc`** là số có từ trước khi bật đồng bộ. Xung đột thì lấy **số lớn hơn** ở từng ô.
- **`…/<máy>`** là số máy đó học thêm sau khi bật. Chỉ máy đó ghi dòng này.
- Số hiện ra = `goc` + tổng các dòng máy. Riêng `s` tối đa 86.400. Với `word`: `a` lấy ngày sớm nhất, `l` muộn nhất, các số đếm cộng lại, `run` và `last` theo dòng có `l` muộn nhất.
- Nhập thêm một bản sao lưu khi đã bật đồng bộ: `goc` mới = lớn nhất của (`goc` cũ) và (số trong bản sao lưu − tổng các dòng máy), không âm.
- Ô của một dòng máy có thể **âm**: câu bỏ qua ở máy này, trả lời ở máy kia, thì số câu bỏ qua ở dòng máy kia là −1. Tổng của một ô nhỏ hơn 0 thì hiện 0.

Giới hạn đã biết: hai máy khách học riêng trong cùng một ngày **trước khi** bật đồng bộ thì `goc` lấy số lớn hơn, không cộng. Đây là cách nhập bản sao lưu hiện nay. Chọn thiếu thay vì đếm đôi. Từng câu trong nhật ký vẫn còn đủ trong trần.

## 5. Gộp khi xung đột

So hai bản bằng giá trị, **không** so bằng `JSON.stringify`: PostgreSQL đổi thứ tự khóa trong đối tượng.

Quy tắc phải cho cùng kết quả dù máy nào gộp trước. Dùng lại hàm gộp trong `js/store.js` nếu bảng ghi “như `TT.merge`”.

| Loại | Quy tắc |
| --- | --- |
| `done`, `begun`, `met` | Ngày sớm hơn |
| `skill`, `seen`, `speak` | Hợp hai bên, như `TT.merge` |
| `test`, `late`, `card`, `wrong` | Như `TT.merge` |
| `word`, `day`, `mix` | `goc`: số lớn hơn từng ô. Dòng máy không thể xung đột; nếu có thì `deviceId` bị trùng do chép trình duyệt: tạo `deviceId` mới, ghi phần chênh vào dòng mới |
| `event` | Cùng `eventId`: bản làm xa hơn, như `TT.mergeLog` |
| `mock` | Theo mã lượt, như `mergeMock`, giữ các dấu `cu`, `la`, `truoc` |
| `hist` | Cùng mã là cùng lượt, giữ bản của máy chủ |
| `note` | **Giữ cả hai.** Gửi `{text: bản máy chủ, khac: [{text, may}]}` cho tới khi người học chọn. Chọn xong gửi `{text}` |
| `run` | Cùng khóa phiên mà khác mã lượt: hai mục riêng, giữ cả hai. Cùng mã lượt mà hai máy cùng sửa: giữ bản máy chủ, gửi bản máy này thành `<khóa>#<mã lượt>~<8 ký tự đầu của máy>-<rev của bản máy chủ>` với `baseRev: 0`. Phải có `rev`, nếu không lần xung đột sau sẽ đè nhánh trước. Tên đó đã có bản khác thì thêm `-<dấu nội dung>`. Người học chọn bản tiếp tục |
| `write` | Hợp các lượt. Cùng lượt thì như `TT.merge` |
| `piece`, `fill` | Hợp các lượt. Cùng lượt mà một bên chỉ làm xa hơn thì như `TT.merge`. Hai bên trả lời khác nhau từ câu thứ `n`: giữ bản máy chủ, phần của máy này từ câu đó thành một lượt riêng, chỉ gồm các chữ còn lại. Mã của lượt riêng tính từ mã lượt cũ, `n` và câu trả lời đầu tiên bị khác, nên gộp lại không sinh thêm. Hai bản nháp khác nhau của cùng một câu chưa chấm thì chỉ giữ một |
| `plan` | Cùng ngày: hợp theo `taskId`, giữ phần đã xong và đã tắt. Khác ngày là hai mục |
| `pref` | Bản đang chờ của máy này thắng |

**Một bên xóa, một bên sửa:**

- Máy không có thay đổi chờ gửi ở mục đó: theo máy chủ. Máy cũ nối lại vì thế không làm mục đã xóa hiện lại.
- `note`, `run`: **sửa thắng xóa**, dù máy nào lên mạng trước. Bên có lệnh xóa chờ gửi thì bỏ lệnh xóa, nhận bản đã sửa. Bên đang sửa thì gửi bản sửa với `baseRev` là `rev` của dấu xóa.
- Loại khác: xóa thắng.

**Đồng hồ sai.** `serverTime` có trong mọi phản hồi. Nếu giờ máy lệch quá 5 phút, dùng độ lệch để sửa giờ của sự kiện **mới tạo sau đó**. Không sửa ngày của sự kiện cũ. Khi gộp mà một ngày nằm quá hôm nay của máy chủ một ngày thì coi như không biết ngày, chọn theo quy tắc còn lại. Không dùng giờ máy để bỏ cả một bên.

## 6. Khi `epoch_changed`

Có ba nguyên nhân: người học xóa sạch ở máy khác, cơ sở dữ liệu được phục hồi về bản cũ, hoặc con trỏ của tài khoản khác. Máy học phải:

1. Dừng gửi. Không xóa gì ở máy.
2. Tải lại từ đầu với `epoch: null`, `cursor: 0`, đối chiếu và hiện số mục ở hai bên.
3. Hỏi người học: gửi lại dữ liệu của máy này, hay theo máy chủ. Sao lưu trước khi theo máy chủ.

Phục hồi cơ sở dữ liệu thì người vận hành phải tăng `epoch`, xem `van-hanh.md`. Nếu quên, con trỏ lớn hơn `seq` vẫn bị bắt, nhưng máy có con trỏ nhỏ hơn thì không.

## 7. Dữ liệu ở máy

Cách làm hiện nay ở `js/sync.js`, mô tả trong [`web.md`](web.md). Hàng đợi là phần khác nhau giữa dữ liệu trên máy và lần gặp máy chủ gần nhất, không phải một danh sách riêng. Điều kiện phải giữ:

- Dữ liệu khách và dữ liệu từng tài khoản nằm ở khóa khác nhau. Hàng đợi, con trỏ, `epoch`, `deviceId` gắn với `user.id`.
- Trước **mỗi** lần gửi và trước khi **áp dụng** mỗi phản hồi, kiểm phiên hiện tại đúng là `user.id` của hàng đợi. Không khớp thì bỏ phản hồi, giữ hàng đợi.
- Lần đầu đăng nhập: sao lưu, đọc lại bản sao, tải máy chủ, hiện số mục hai bên, rồi mới hỏi. Từ chối thì không gửi mục nào của khách.
- Thay đổi vào hàng đợi trong cùng lần lưu với dữ liệu học. Hết chỗ thì báo chưa lưu, như hiện nay.
- Dữ liệu tải về phải qua đúng bộ lọc của `js/store.js` trước khi lưu, và ghi chú chỉ vẽ qua `TT.esc`. Máy chủ **không** lọc nội dung.
- Mục mà bộ lọc bỏ, như bài chưa có ở bản trang cũ: không sinh lệnh xóa, vẫn tiến con trỏ, và ghi lại để tải lại khi trang lên bản mới.

## 8. Lỗi

| Dấu hiệu | Cách xử lý |
| --- | --- |
| Mất mạng, hết giờ, HTTP 5xx, 429 | Gửi lại nguyên lô, cùng `opId`. Chờ 2, 4, 8… giây, tối đa 5 phút, cộng ngẫu nhiên |
| HTTP 401 | Làm mới phiên một lần rồi gửi lại nguyên lô. Vẫn 401 thì chờ đăng nhập lại, giữ hàng đợi |
| `not_signed_in`, HTTP 403 | Dừng, giữ hàng đợi, mời đăng nhập lại |
| `schema_unsupported` | Dừng, mời tải lại trang. `supported` là các bản máy chủ hiểu |
| `bad_request` | Lỗi của trang. Dừng, giữ hàng đợi, ghi `detail` và `at`. Không gửi lại tự động |
| `too_large` | `at`: mục đó quá 256 KB, giữ ở máy và báo. `maxBytes`: chia nhỏ lô, mỗi lô `opId` mới |
| `op_mismatch` | Cùng `opId` mà khác nội dung. Lỗi của trang: dừng, giữ hàng đợi |
| `epoch_changed` | Mục 6 |
| `quota_exceeded` | Hạn mức mỗi tài khoản: 30.000 mục, 8 MB. Xóa và thu nhỏ vẫn được |

## 9. Đăng nhập

Đã thử với Supabase Auth v2.201.0 ở máy thử, trừ bước đăng nhập ở trang Google. Chưa thử trên Supabase thật.

- Email OTP: `POST /auth/v1/otp` với `{email, create_user: true}`, rồi `POST /auth/v1/verify` với `{type: "email", email, token}`. Mẫu email phải dùng `{{ .Token }}` thì mới gửi mã số.
- Google: dùng PKCE. Trang này dùng `#` để chuyển màn, nên cách trả token sau dấu `#` sẽ đụng nhau. Địa chỉ quay về là đúng `https://january1st2000.github.io/tieng-trung-tu-so-0/`, có dấu `/` cuối. Xong thì gỡ `?code=` khỏi thanh địa chỉ.
- Auth trả **cùng một lỗi** cho mã sai và mã hết hạn: HTTP 403, `error_code: "otp_expired"`. Trang không phân biệt được, nên báo “Mã sai hoặc đã hết hạn”, khác với lỗi mạng. Mã dùng rồi cũng ra lỗi này.
- Địa chỉ quay về nằm ngoài danh sách thì Auth đưa về Site URL.
- Thẻ hết hạn: HTTP 401, mã `PGRST303`. PostgREST cho lệch giờ khoảng 30 giây.
- Đăng xuất: `POST /auth/v1/logout?scope=local`, hủy yêu cầu đang chạy, xóa phiên ở máy, giữ hàng đợi theo `user.id`. Sau đó không làm mới phiên được nữa, nhưng thẻ đã cấp vẫn dùng được tới lúc hết hạn. Vì vậy trang phải xóa thẻ khỏi bộ nhớ.

## 10. Phân quyền

| Đối tượng | Khách | Người đã đăng nhập |
| --- | --- | --- |
| `sync_accounts`, `sync_items` | Không | Chỉ đọc dòng của mình |
| `sync_ops` | Không | Không |
| `sync_push`, `sync_pull`, `sync_wipe` | Không | Chỉ tác động dữ liệu của mình |

Ba hàm chạy với quyền chủ sở hữu (`security definer`) vì người học không có quyền ghi bảng. Vì vậy RLS không che phần thân hàm. Hàm lọc theo `auth.uid()` ở mọi câu lệnh và khóa `search_path` rỗng. **Codex cần soát kỹ nhất chỗ này.**

## 11. Lịch sử

| Ngày | Bản | Thay đổi |
| --- | --- | --- |
| 31/12/2026 | 1 | Bản đầu, `611c0eb` |
| 31/12/2026 | 1.1 | Không đổi hàm và mẫu JSON. Sau khi chạy thử ba máy: giải quyết lô dở trước khi tải, sửa thắng xóa với ghi chú và phiên, tên nhánh phiên có `rev`, so theo giá trị. Thêm hành vi thật của Auth và PostgREST. Chờ Codex xác nhận |
| 01/01/2027 | 1.2 | Không đổi hàm và mẫu JSON. Làm phần trang web: ô âm trong dòng máy, tên nhánh phiên khi trùng, cách làm hàng đợi |
| 01/01/2027 | 1.3 | Thêm ba loại `write`, `piece`, `fill` cho luyện viết. Không đổi khuôn của ba hàm và mẫu JSON, chỉ thêm loại mục được nhận. Cần chạy tệp nâng cấp thứ hai |
