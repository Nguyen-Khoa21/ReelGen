# Style guide: Lịch Sử Diệu Kỳ

Guide riêng cho kênh YouTube Shorts **Lịch Sử Diệu Kỳ**: chuyện sử ít người biết của Việt Nam và thế giới, kể bằng người que vẽ mực trong thế giới 3D tô màu.

- **Thư mục:** mọi thứ của kênh nằm trong `lich-su-dieu-ky/`. Đường dẫn trong file này tính từ đó.
- **Phim chuẩn:** [films/dau-ho-quyen](films/dau-ho-quyen/render/out.mp4). Đây là phim duy nhất còn giữ code. Các phim khác chỉ còn video, ở [videos](videos/). Phân vân điều gì thì mở phim chuẩn ra so.
- **Luật chung của style** (nét vẽ, ánh sáng, máy quay, xuất file) nằm ở [STYLE_PLAYBOOK.md](../short-stories/STYLE_PLAYBOOK.md). File này chỉ ghi phần riêng của kênh. Hai file khác nhau chỗ nào thì theo file này.

---

## 1. Công thức một phim

| | |
|---|---|
| Độ dài | 61–64 giây, 295–300 tiếng |
| Khung | 1080×1920, 30 fps |
| Giọng | Nam Bắc, kể chuyện, có phụ đề từng cụm |
| Nhịp cắt | 40–46 cảnh, trung bình khoảng 1,4 giây một cảnh |
| Tiếng | Giọng đọc + SFX là bắt buộc. Nhạc nền thêm khi có (hai phim đầu chưa có nhạc) |
| Giao kèm | Video, thumbnail, tiêu đề, mô tả |

**Lời hứa với người xem:** chuyện có nguồn, lời thoại là dựng lại, chỗ nào sử còn cãi nhau thì nói thẳng.

## 2. Chọn chuyện

Một chuyện phải qua đủ 5 câu:

1. **Có nghịch lý kể được trong hai câu không?** "Voi đấu với hổ. Và con voi không bao giờ được phép thua."
2. **Có con số hoặc chi tiết làm người ta giật mình không?** Mười lăm nghìn con chuột một ngày.
3. **Có câu trả lời cho "Sao lại thế?" không?** Câu trả lời nằm ở lòng người, không chỉ ở ngày tháng.
4. **Có hình để dựng không?** Cần ít nhất một địa điểm lạ và một vật làm biểu tượng (cái đuôi, vết móng).
5. **Chi tiết chính có từ hai nguồn trở lên không?** Nếu cái hay nhất chỉ có ở nguồn yếu hoặc chép muộn vài trăm năm thì bỏ chuyện đó.

Xen kẽ chuyện Việt Nam và chuyện thế giới. Tránh chuyện ai cũng học ở trường, trừ khi có góc chưa ai kể.

## 3. Viết kịch bản

### Khung 10 nhịp

| # | Nhịp | Việc của nó |
|---|---|---|
| 1 | Hook nghịch lý | Hai, ba câu đầu nêu điều vô lý. Không chào, không giới thiệu kênh |
| 2 | Bối cảnh | Ở đâu, thời nào, ai có quyền |
| 3 | Sự cố | Chuyện gì làm mọi thứ bắt đầu |
| 4 | Leo thang | Con số tăng dần, hoặc luật ngặt dần |
| 5 | Quyết định | Người có quyền ra lệnh, một câu thoại ngắn |
| 6 | Thành công giả | Trông như đã ổn |
| 7 | Bước ngoặt | Một chi tiết nhỏ làm lộ ra điều sai |
| 8 | Câu hỏi | Một câu "Sao…?" duy nhất, đứng riêng một dòng |
| 9 | Cơ chế | Vì sao, giải thích bằng hình ảnh đời thường |
| 10 | Chốt | Câu cuối mỉa nhẹ, có "…" ngay trước từ đắt nhất |

Thứ tự nhịp 3–7 đổi được theo chuyện. Nhịp 1, 8, 10 thì không bỏ.

### Luật câu chữ

- Câu rất ngắn. Mỗi đoạn một ý, vì mỗi đoạn là một nhóm cảnh.
- Số viết bằng chữ: "một nghìn chín trăm lẻ bốn". Phụ đề tự đổi sang số qua `SHOW`.
- Liệt kê ba thứ rồi dừng: "Nó bị bỏ đói. Răng nanh bị bẻ. Móng vuốt bị cắt."
- Tối đa hai câu thoại dựng, mỗi câu dưới 10 tiếng.
- Chi tiết chưa chắc thì mở bằng "Sử cũ kể" hoặc "Chuyện kể rằng".
- Từ cuối cùng của phim là từ đắt nhất. Không thêm gì sau nó, không kêu gọi đăng ký.
- Chuyện có người chết thì mỉa vào quyền lực và sự vô lý, không cười nạn nhân.

### Câu chốt mẫu

- "Nhưng thứ họ trả tiền để mua… là đuôi."
- "Nhưng thứ còn hằn trên tường… là vết móng hổ."

### File phải có

- `scripts/<slug>.txt`: chỉ lời đọc, mỗi đoạn một dòng, không tag.
- `scripts/<slug>.md`: kịch bản, prompt ElevenLabs, beat map, ý tưởng hình, giọng đọc, bảng kiểm chứng có link, lưu ý. Mẫu: [scripts/dau-truong-ho-quyen.md](scripts/dau-truong-ho-quyen.md).

## 4. Kiểm chứng

- Mỗi con số, tên người, năm tháng trong lời đọc có một dòng trong bảng **Ý / Độ chắc / Nguồn**.
- Ghi rõ điều gì là sử chép, điều gì là chuyện truyền lại, điều gì là cách giải thích của người nay.
- Các nguồn lệch số thì dùng cỡ số ("hơn", "gần", "ước chừng") và ghi độ lệch trong bảng.
- Lời thoại dựng phải ghi ở mục Lưu ý và ở mô tả YouTube.

## 5. Hình

### Nhân vật

- Người que mực đen, đầu tròn trắng, mặt biểu cảm mạnh. Nhận ra vai nhờ **mũ và áo**, nên mỗi vai chính một bộ khác hẳn nhau.
- Đồ Việt có sẵn (`puppets.js`): `king`, `mandBlue/Green/Red` (quan), `soldier`, `aothe` (áo the), `tuthan` (áo tứ thân), `babrown/bablue/bagrey` (áo bà ba). Mũ: `crown`, `chuon`, `nondau`, `nonla`, `khanxep`, `khanvan`, `khandau`.
- Đồ Tây có sẵn: `linen`, `khaki`, `clerk`, `lady`, `sailor`… cùng mũ `pith`, `tophat`, `bowler`. Đồ trung cổ châu Âu và đồ thời Trần – Hồ đã vẽ rồi, lấy lại từ Git theo mục 14.
- Trang phục phải đúng thời và đúng nước. Vua Nguyễn không mặc như vua Trần, vua Đức không đội mũ chuồn.
- Người có quyền: vênh mặt, đứng cao, máy quay thấp. Người dân: đông, nhỏ, phản ứng thật.

### Con vật

- **Phải có hồn.** Có mắt nhìn, có thở, có phản ứng trước khi hành động.
- Thú dữ phải dữ: thân thấp, vai gồ, há miệng thấy nanh, lao về phía máy quay.
- Con vật thường là nhân vật người xem thương nhất. Cho nó ít nhất một cảnh cận mặt.

### Thế giới

- **Không để trống.** Mỗi cảnh rộng có đủ ba lớp:
  1. Tiền cảnh che một phần khung: lau sậy, vai lính, cột, mái hiên (`fg`)
  2. Nhân vật và hành động
  3. Hậu cảnh có việc đang xảy ra: đám đông, cờ, chim, khói, thuyền
- Mặt đất và tường luôn có vết: vệt xe, rêu, vết xước, bóng loang.
- Mỗi phim 5–8 bối cảnh, đổi màu rõ giữa các hồi: nắng, tối, trong nhà, nền giấy.
- Đoạn "cơ chế" (nhịp 9) dựng trên nền giấy vàng (`stage`), biển chữ và hình cắt, để người xem biết là đang được giải thích.

### Máy quay và cắt

- Mỗi cảnh một chuyển động máy. FOV 50–54.
- Cảnh mới vào **trước từ khoá 2 frame**. Không đặt hai cảnh cùng cỡ liền nhau.
- Cắt thẳng là chính. Hoà cảnh 6–8 frame chỉ khi đổi thời gian hoặc nơi chốn, cả phim khoảng 6–7 lần.
- Hai giây đầu phải thấy ngay thứ vô lý nhất của chuyện.
- Cảnh cuối giữ yên lâu hơn các cảnh khác, hình trùng với từ chốt.

## 6. Phụ đề

- Segoe UI Black 68, chữ trắng, viền mực 4,5, tâm (540, 1345).
- Mỗi thẻ tối đa 5 tiếng hoặc 19 ký tự, nảy từ 92% lên 100% trong 66 ms.
- Từ ghép không bị tách sang hai thẻ: thêm vào `GLUE` (tên người, địa danh, "nhà vua", "tiền đồng").
- Năm và số lớn hiện bằng chữ số: thêm vào `SHOW`.
- Soát bằng `capstills.py`: chữ không đè lên mặt.

## 7. Giọng đọc

- **Nhật Phong – Narrative & Compelling** (`6adFm46eyy74snVn6YrT`), model `eleven_v4`. Dùng chung cho cả kênh, không đổi giọng giữa các phim.
- Tag thưa, khoảng một tag một đoạn: `[mysterious]` `[serious]` `[tense]` `[commanding]` `[proudly]` `[chuckles]` `[knowing]` `[somber]`.
- Đọc nhanh hơn 1,1 lần (`TEMPO`), chỉnh lại khi đổi giọng.
- **ElevenLabs lỗi thì không chờ:** dựng luôn bằng giọng tạm edge-tts, giọng `vi-VN-NamMinhNeural`, nhanh thêm 10%, `TAKE = 'tam'`. Để file ở `render/vo/tam/tam.mp3` và `words.json` (thời gian từng tiếng, cùng dạng với phim chuẩn). Hai phim đầu dùng giọng này.
- Tên nước ngoài: nghe thử từng tên trước khi dựng. Đọc sai thì viết phiên âm trong prompt, phụ đề vẫn giữ tên gốc.

## 8. Nhạc và SFX

| Lớp | Mức |
|---|---|
| Giọng | −14 LUFS |
| Nhạc nền (nếu có) | −22 LUFS, tụt thêm 4 dB khi có lời |
| SFX | tụt 4 dB khi có lời, cảnh nào cần thì nổi hơn lời |

- Có nhạc thì nhạc tắt ngay trước 4 tiếng cuối, để câu chốt rơi vào khoảng lặng. Không có nhạc thì tiếng nền của từng bối cảnh phải lấp khoảng trống.
- **Phim nào cũng có SFX**, bám theo từ trong `sfx_cues.py`. Biển chữ đập xuống sau từ khoá 0,07 giây.
- Mỗi bối cảnh có một tiếng nền: sông, đám đông, gió, chim, ve, cống, phố.
- **Không dùng tiếng người giả hay gió hú:** `cheer`, `laugh`, `gasp`, `grumble`, `bed_crowd`, `bed_street`, `bed_wind`, `tension`. Dùng `claps`, `giggle`, `bicker`, `bed_bustle`, `bed_market`, `bed_air`, `roll`. `sfx_cues.py` của phim chuẩn làm trước luật này nên còn tiếng cũ, copy sang thì phải thay. Soát bằng `python howl_check.py <phim>` trong `films/`.
- Mỗi cú lật có một tiếng riêng. Mỗi con vật có tiếng của nó.

## 9. Thumbnail

- 2160×3840, JPG dưới 2 MB.
- **Hai dòng chữ, mỗi dòng 2–3 từ.** Dòng trên trắng, dòng dưới vàng `#FFD25A`, viền `#141414` dày 76, nghiêng −0,035 rad, Segoe UI Black tối đa 440 px.
- Chữ ở phần trên (bắt đầu khoảng y = 520), nền phía trên tối dần. Nhân vật to ở dưới, mặt nhìn rõ khi thu nhỏ.
- Hình là **nghịch lý của chuyện**, không phải cảnh đẹp nhất. Mẫu: "TRẢ TIỀN / MUA ĐUÔI?" với con chuột ngồi cười trên đống đuôi.
- Soát ở bốn cỡ: đầy khung, cắt 3:4, cỡ điện thoại, cỡ tí hon.

## 10. Tiêu đề và mô tả

- **Tiêu đề:** "Vì sao …?", dưới 60 ký tự nếu được, hỏi đúng cái vô lý, không tiết lộ câu trả lời.
- **Mô tả**, theo thứ tự:
  1. Hai câu hook
  2. Một, hai đoạn kể ngắn
  3. Một chi tiết thật đáng nhớ
  4. "Chuyện này đúng đến đâu?": điều gì chắc, điều gì chưa, kết bằng "Lời thoại trong phim là dựng lại."
  5. Ba hashtag: `#shorts` + `#lichsuvietnam` hoặc `#lichsuthegioi` + một tag địa danh
- Mẫu: [films/dau-ho-quyen/render/youtube.txt](films/dau-ho-quyen/render/youtube.txt).

## 11. Nhận diện kênh

- Sơn mài đỏ, mặt trời trống đồng vàng, ông vua que đội mũ cầm cuộn "SỬ".
- Khẩu hiệu: "Chuyện lạ sử Việt & thế giới".
- File ở [channel](channel/description.txt).

## 12. Dựng phim mới

1. Copy code của `films/dau-ho-quyen/` sang `films/<slug>/`. Trong `render/` chỉ copy thư mục `fonts/`. Không sửa phim đã giao.
2. `film_config.py`: đổi `SCRIPT_FILE`, `SHOW`, `GLUE`, `PORT` (phim chuẩn dùng 8772, phim mới lấy cổng khác).
3. Viết lại `src/cast.js`, `sets.js`, `shots.js`, `cuts.js`, `cover.js` và `sfx_cues.py`. Thêm vào `dress.js`, `animals.js`, `puppets.js` khi cần. Giữ nguyên `engine.js`, `kit.js`, `world.js`, `timeline.js`, `main.js`.
4. Chưa có giọng thì chạy `python ../provisional.py` để có nhịp tạm mà dựng hình.
5. Mở server cho thư mục phim ở đúng `PORT`, rồi chạy lần lượt:
   `build_vo.py` → `render.py` → `../sfx_mix.py` → `mix_music.py` → `export.sh` → `cover.py`
   Chưa có `render/vo/music/music.mp3` thì bỏ `mix_music.py` và copy `render/vo/mix_sfx.wav` thành `render/vo/mix.wav`.
6. Đổi giọng thì chạy lại từ `build_vo.py`. Cảnh, phụ đề và SFX tự bám theo giọng mới.
7. Render nhiều luồng thì cắt đúng đầu cảnh. Mỗi cảnh phải tự gọi `fitShadow(...)`, vì cảnh nào thiếu sẽ ăn bóng của cảnh render trước nó và đổi màu ở chỗ nối luồng. Chạy `flicker.py` để soát.
8. Phim xong thì dọn theo mục 14.

## 13. Soát trước khi giao

- [ ] Hai giây đầu có thấy điều vô lý không?
- [ ] Tắt tiếng vẫn theo được chuyện không?
- [ ] Có cảnh nào trống, chỉ có nền và một nhân vật không?
- [ ] Con vật có hồn không, thú dữ có dữ không?
- [ ] Phụ đề có đè lên mặt, có tách từ ghép không?
- [ ] SFX đủ ở mọi hồi, có át lời không?
- [ ] Từ chốt có nghe rõ, không bị nhạc hay SFX đè không?
- [ ] Mọi con số đều có nguồn trong file `.md`?
- [ ] Đủ video, thumbnail, tiêu đề, mô tả?

## 14. Phim xong thì giữ video, xoá code

Luật của chủ kênh. Mỗi dạng phim chỉ giữ một thư mục code, dạng này là `films/dau-ho-quyen/`.

1. Copy `out.mp4` (đổi tên thành `video.mp4`), `cover.jpg`, `youtube.txt` sang `videos/<slug>/`. So hash với bản gốc.
2. Commit code của phim vào Git để còn lấy lại khi cần sửa. File giọng và nhạc không nằm trong Git, xoá rồi thì phải tạo lại.
3. Xoá `films/<slug>/`, gồm cả frame, WAV, MP3. Không xoá `films/dau-ho-quyen/`, các file chung `films/*.py` và thư mục của hai kênh kia.
4. Commit lần xoá đó.

**Lấy lại code phim cũ để xem:** đứng ở thư mục gốc `ReelGen` chạy `git restore --source 94afe0d -- films/<slug>`. Code hiện ra ở `ReelGen/films/`, xem xong thì xoá đi. Phim nào có ghi commit riêng trong bảng thì dùng commit đó với đường dẫn `lich-su-dieu-ky/films/<slug>`.

| Phim | Có gì đáng lấy |
|---|---|
| `films/tham-hoa-erfurt-1184` | Đồ và mũ Đức trung cổ, áo giáp, cờ huy hiệu, nhà khung gỗ, râu quai nón |
| `films/tien-giay-ho-quy-ly` | Áo giao lĩnh, quan phục và mũ thời Trần – Hồ |
| `films/san-chuot-ha-noi` | Hà Nội thời Pháp, chuột, cống |
| `films/bay-coc-bach-dang` (commit `a68e83b`) | Thuyền chiến, sông có thuỷ triều, bãi cọc, quán nước, quân Trần và quân Nguyên |
| `films/gau-binh-nhi-wojtek` (commit `a68e83b`) | Gấu nhiều tư thế, lính Ba Lan thế chiến 2, trại lính, tàu, sở thú, xe tải |
| `films/con-thuyen-son-xanh` (commit `eff5928`) | Chiến thuyền Chiêm Thành, vua và quân Chiêm, súng thần công, trại quân Trần, cảnh đêm báo tin |
| `films/tha-giac-tang-thuyen` (commit `eff5928`) | Lê Lợi, nghĩa quân Lam Sơn, quân Minh, thành Đông Quan, thuyền buồm, ngựa, cảnh cắt ngang mặt nước, bản đồ Chi Lăng |
| `films/lang-kien-bo` (commit `4bd0bf0`) | Bọ vòi voi nhiều tư thế, tòa án giáo hội 1587, luật sư, quan tòa, dân làng vùng An-pơ, vườn nho, quảng trường có chuông, miếng đất nhỏ, tờ hồ sơ bị gặm |
