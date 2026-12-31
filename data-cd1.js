// Auto-generated clean module for VPC Vault v4.0
window.VPC_CD1 = {
  "title": "CĐ 1: Các hệ trục tọa độ & Bán kính cong",
  "subtitle": "Đủ 14 ảnh BẢNG VIẾT gốc từ Google Drive + giải mã từng bước bằng chữ + 4 bài toán lõi + mô phỏng đuổi bắt",
  "folderUrl": "https://drive.google.com/drive/folders/1htbfqUSFXfgF4JPv6P95K1Rfy9d3Djmo",
  "boardsFolderUrl": "https://drive.google.com/drive/folders/1l8sCBUu1gnqlEVZKFVtib7axlwitTI9m",
  "boards": [
    {
      "idx": 1,
      "id": "1r304T9WKo5qMC2I3XPkdKlr_yH-s3Pgt",
      "time": "15:15:57",
      "title": "Bảng 1 — Khái niệm Hệ trục tọa độ & Descartes",
      "decode": "Mục tiêu động học: xác định $\\vec{r}, \\vec{v}, \\vec{a}$ và quỹ đạo bằng cách chiếu lên bộ 3 vectơ cơ sở đơn vị. Trong hệ **Descartes** $(O, \\vec{e}_x, \\vec{e}_y, \\vec{e}_z)$, các vectơ cơ sở **cố định** ($\\dot{\\vec{e}}_x=\\dot{\\vec{e}}_y=\\dot{\\vec{e}}_z=0$), nên lấy đạo hàm $\\vec{r} = x\\vec{e}_x + y\\vec{e}_y + z\\vec{e}_z$ chỉ cần đạo hàm tọa độ: $\\vec{v} = \\dot{x}\\vec{e}_x + \\dot{y}\\vec{e}_y + \\dot{z}\\vec{e}_z$."
    },
    {
      "idx": 2,
      "id": "1U_Xif9JH9v_ApTIytckeb8-40mQpX_An",
      "time": "15:16:09",
      "title": "Bảng 2 — Vi phân cung $|d\\vec{r}|$ & Bài 1 (CM bán kính cong bằng Vật lý)",
      "decode": "Yếu tố vi phân Descartes: $d\\vec{r} = dx\\vec{e}_x + dy\\vec{e}_y + dz\\vec{e}_z$, độ dài cung $ds = |d\\vec{r}| = \\sqrt{dx^2+dy^2+dz^2} = \\sqrt{1+y'^2+z'^2}\\,dx$; $dS_{xy}=dx\\,dy$, $dV=dx\\,dy\\,dz$. **Bài 1:** Gọi $\\alpha$ là góc tiếp tuyến với $Ox$, ta có $\\tan\\alpha = dy/dx = y'$ và cung nhỏ $ds = R\\,d\\alpha$."
    },
    {
      "idx": 3,
      "id": "1U8wGKWolY6a1-qE3pvB2wwuyIQLAZRKT",
      "time": "15:16:19",
      "title": "Bảng 3 — Rút ra $R=(1+y'^2)^{3/2}/|y''|$ & mở Bài 2 (Hệ tọa độ trụ)",
      "decode": "Đạo hàm $\\tan\\alpha = y'$ theo $x$: $\\frac{1}{\\cos^2\\alpha}\\frac{d\\alpha}{dx} = y''$, kết hợp $\\frac{1}{\\cos^2\\alpha} = 1 + y'^2$ và $ds = \\sqrt{1+y'^2}\\,dx = R\\,d\\alpha$ thu được $R = \\dfrac{(1+y'^2)^{3/2}}{|y''|}$. **Bài 2:** Hệ tọa độ trụ định vị $M$ bằng bộ 3 số $(r, \\theta, z)$ với $H$ là hình chiếu lên $Oxy$, $r = OH$, $\\theta = (\\vec{e}_x, \\vec{OH})$."
    },
    {
      "idx": 4,
      "id": "1mBv59en_OD1L0HTKPFE9J3Iy0gB5-JlD",
      "time": "15:16:31",
      "title": "Bảng 4 — Đạo hàm vectơ cơ sở cực/trụ & biểu thức $\\vec{v}, \\vec{a}$",
      "decode": "Biểu diễn $\\vec{e}_r = \\cos\\theta\\vec{e}_x + \\sin\\theta\\vec{e}_y$, $\\vec{e}_\\theta = -\\sin\\theta\\vec{e}_x + \\cos\\theta\\vec{e}_y$. Lấy đạo hàm theo $t$: $\\dot{\\vec{e}}_r = \\dot{\\theta}\\vec{e}_\\theta$ và $\\dot{\\vec{e}}_\\theta = -\\dot{\\theta}\\vec{e}_r$. Từ $\\vec{r} = r\\vec{e}_r + z\\vec{e}_z$ thu được $\\vec{v} = \\dot{r}\\vec{e}_r + r\\dot{\\theta}\\vec{e}_\\theta + \\dot{z}\\vec{e}_z$ và $\\vec{a} = (\\ddot{r}-r\\dot{\\theta}^2)\\vec{e}_r + (r\\ddot{\\theta}+2\\dot{r}\\dot{\\theta})\\vec{e}_\\theta + \\ddot{z}\\vec{e}_z$."
    },
    {
      "idx": 5,
      "id": "1pqLOiHQq3x06PfmBo8M6vLO9r4Mdlhiz",
      "time": "15:16:49",
      "title": "Bảng 5 — Yếu tố vi phân cực/trụ & Bài 3a ($x^2+y^2=ax$)",
      "decode": "Từ $d\\vec{r} = dr\\,\\vec{e}_r + r\\,d\\theta\\,\\vec{e}_\\theta + dz\\,\\vec{e}_z$, độ dài cung $|d\\vec{r}| = \\sqrt{dr^2 + (r\\,d\\theta)^2 + dz^2}$, diện tích $dS = r\\,dr\\,d\\theta$. **Bài 3a:** Thế $x=r\\cos\\theta,\\, y=r\\sin\\theta$ vào đường tròn $x^2+y^2=ax \\iff r^2 = ar\\cos\\theta \\iff r = a\\cos\\theta$."
    },
    {
      "idx": 6,
      "id": "1xMwReeqaj1TLT2IG8zXTBS5vBEQdohlZ",
      "time": "15:17:01",
      "title": "Bảng 6 — Đổi các đường cong sang tọa độ cực ($y=2a\\tan\\theta$...)",
      "decode": "Kỹ thuật chuyển đường cong và liên hệ góc nghiêng tiếp tuyến $\\psi$ với bán kính cực: $\\tan\\psi = \\dfrac{r\\,d\\theta}{dr}$ (giúp viết nhanh phương trình quỹ đạo khi biết góc không đổi giữa vận tốc và bán kính!)."
    },
    {
      "idx": 7,
      "id": "1SzNMDgWpSElr8D920ykxNyuClKgT62Rb",
      "time": "15:17:14",
      "title": "Bảng 7 — Quỹ đạo xoắn ốc & biến đổi góc $\\theta(t)$",
      "decode": "Xét bài có vận tốc/góc phụ thuộc $\\theta$ (dạng xoắn ốc logarit hoặc $\\dot{\\theta} = -k\\cos(\\dots)$): tách biến giữa $r$ và $\\theta$, sau đó tích phân tìm $\\theta(t)$ bằng phép thế $u = \\tan(\\theta/2)$."
    },
    {
      "idx": 8,
      "id": "1r6ONVJhmvRRjpg1wa7TsX08yQ31kIqh3",
      "time": "15:17:24",
      "title": "Bảng 8 — Mở đầu Bài 8: Chó đuổi người (Descartes + Cực)",
      "decode": "Đặt $M(x,y)$ là vị trí chó (chạy tốc độ $v$, luôn hướng về người), $A(v_0 t, 0)$ là người đi thẳng dọc $Ox$. Chọn $\\theta = \\angle(\\vec{MA}, \\vec{e}_x)$ và khoảng cách $r = AM$. Kết hợp hình chiếu Descartes và bán kính cực."
    },
    {
      "idx": 9,
      "id": "1t18kppeNRg2PsKtllLK7nBdYJiPH7iRl",
      "time": "15:17:33",
      "title": "Bảng 9 — Hệ thức hình chiếu (3)–(4) → đạo hàm → hệ (7)–(8)",
      "decode": "Từ hình chiếu: $r\\cos\\theta = v_0 t - x$ (3) và $r\\sin\\theta = y$ (hoặc $-r\\sin\\theta = -y$) (4). Đạo hàm 2 vế theo $t$ với $\\dot{x} = v\\cos\\theta,\\; \\dot{y} = -v\\sin\\theta$ ra hệ (5)–(6). Nhân chéo $\\sin\\theta, \\cos\\theta$ để tách $\\dot{r}$ và $\\dot{\\theta}$: thu được **(7)** $r\\dot{\\theta} = -v_0\\sin\\theta$ và **(8)** $\\dot{r} = v_0\\cos\\theta - v$!"
    },
    {
      "idx": 10,
      "id": "1ER7cAu9HKvJ2WH_uuGybqEV5o3P1svgV",
      "time": "15:17:44",
      "title": "Bảng 10 — Khử thời gian $dt$ & tính 2 tích phân $I_1, I_2$",
      "decode": "Lấy (8) chia (7) để khử $dt$: $\\dfrac{dr}{r} = \\left(\\dfrac{v}{v_0\\sin\\theta} - \\dfrac{\\cos\\theta}{\\sin\\theta}\\right)d\\theta$. Hai tích phân mẫu: $I_1 = \\int\\frac{d\\theta}{\\sin\\theta} = \\ln\\left|\\tan\\frac{\\theta}{2}\\right|$ (chứng minh bằng nhân $\\sin\\theta$ ở cả tử và mẫu, đặt $u=\\cos\\theta$) và $I_2 = \\int\\frac{\\cos\\theta}{\\sin\\theta}d\\theta = \\ln|\\sin\\theta|$."
    },
    {
      "idx": 11,
      "id": "1BjcVpw5Zmx_dhkSBd_8RMXbaBmcnTHD1",
      "time": "15:17:57",
      "title": "Bảng 11 — Biểu thức đường cong đuổi bắt $r(\\theta)$",
      "decode": "Lấy mũ $e$ hai vế và áp dụng điều kiện ban đầu $\\theta = \\frac{\\pi}{2} \\Rightarrow r = L$ (vì $\\tan(\\pi/4)=1,\\; \\sin(\\pi/2)=1$): $$r(\\theta) = \\frac{L}{\\sin\\theta}\\left(\\tan\\frac{\\theta}{2}\\right)^{v/v_0}$$"
    },
    {
      "idx": 12,
      "id": "1SMpPd_XCmykE2bMZttp7WOVeqGMMap9O",
      "time": "15:18:08",
      "title": "Bảng 12 — Cách 2 cực ngắn tìm thời gian đuổi kịp $t_{\\text{bắt}}$",
      "decode": "Xét trong hệ quy chiếu gắn với người: $\\frac{dr}{dt} = v_0\\cos\\theta - v$, tích phân từ $0$ đến $t$ ($r: L \\to 0$) được $L = vt - v_0\\int_0^t\\cos\\theta\\,dt$. Mặt khác theo phương ngang: $x_{\\text{người}} = x_{\\text{chó}} \\implies v_0 t = v\\int_0^t\\cos\\theta\\,dt$. Khử tích phân thu gọn: $t_{\\text{bắt}} = \\dfrac{Lv}{v^2 - v_0^2}$!"
    },
    {
      "idx": 13,
      "id": "1neesLhJIiqJGOlAe9lTjn8RetBinNfzd",
      "time": "15:18:20",
      "title": "Bảng 13 — Tổng kết hệ Cực / Trụ & điều kiện đuổi kịp",
      "decode": "So sánh nhanh hai trường hợp: $v > v_0$ (chó bắt kịp tại $t = Lv/(v^2-v_0^2)$) và $v = v_0$ (khoảng cách tiệm cận $r_\\infty = L/2$, không bao giờ bắt kịp vì $\\theta\\to 0$ khi $t\\to\\infty$)."
    },
    {
      "idx": 14,
      "id": "1Z67nhoICbtxSrUt5cbKGw3-tlAfaWKjC",
      "time": "15:18:32",
      "title": "Bảng 14 — Ghi chú kết bảng viết CĐ 1",
      "decode": "Phần chốt bảng viết CĐ 1 — chuẩn bị bước sang CĐ 2 (Động lực học chất điểm Descartes)."
    }
  ],
  "problems": [
    {
      "id": "cd1-b1",
      "code": "Bài 1",
      "title": "Chứng minh công thức bán kính cong R bằng Vật lý",
      "level": "Khá",
      "tags": [
        "Bán kính cong",
        "Hình học vi phân"
      ],
      "statement": "Một chất điểm chuyển động trên đường cong phẳng $y = f(x)$. Bằng phương pháp Vật lý (xét cung tròn mật tiếp có bán kính $R$), hãy chứng minh công thức bán kính cong:\n$$R = \\frac{(1 + y'^2)^{3/2}}{|y''|}$$",
      "hint": "Dùng hai quan hệ vi phân: $\\tan\\alpha = y'$ và $ds = R|d\\alpha| = \\sqrt{1 + y'^2}\\,dx$.",
      "answer": "$R = \\dfrac{(1 + y'^2)^{3/2}}{|y''|}$.",
      "solution": "**Bước 1:** Gọi $\\alpha$ là góc hợp bởi tiếp tuyến tại điểm $M(x,y)$ với trục $Ox$. Ta có $\\tan\\alpha = \\frac{dy}{dx} = y'$.\n\n**Bước 2:** Đạo hàm hai vế theo biến $x$:\n$$\\frac{1}{\\cos^2\\alpha}\\cdot\\frac{d\\alpha}{dx} = y'' \\implies |d\\alpha| = \\frac{|y''|}{1 + \\tan^2\\alpha}\\,dx = \\frac{|y''|}{1 + y'^2}\\,dx$$\n\n**Bước 3:** Độ dài cung vi phân $ds = \\sqrt{dx^2 + dy^2} = \\sqrt{1 + y'^2}\\,dx$, đồng thời $ds = R|d\\alpha|$ (xem cung nhỏ như cung tròn bán kính $R$).\n\n**Bước 4:** Suy ra:\n$$R = \\frac{ds}{|d\\alpha|} = \\frac{\\sqrt{1+y'^2}\\,dx}{\\frac{|y''|}{1+y'^2}\\,dx} = \\frac{(1 + y'^2)^{3/2}}{|y''|}$$\n*(Kiểm tra thứ nguyên: $[y']=1$, $[y'']=\\text{m}^{-1} \\implies [R]=\\text{m}$ ✓!)*",
      "errata": "Đừng quên dấu giá trị tuyệt đối $|y''|$ ở mẫu vì bán kính cong luôn dương (kể cả đường cong lõm xuống như parabol ném xiên $y'' < 0$!)."
    },
    {
      "id": "cd1-b2",
      "code": "Bài 2",
      "title": "Thiết lập vận tốc & gia tốc trong hệ tọa độ trụ (cực)",
      "level": "Khá",
      "tags": [
        "Tọa độ cực",
        "Tọa độ trụ"
      ],
      "statement": "Một chất điểm $M$ được xác định trong hệ tọa độ trụ $(r, \\theta, z)$ với bộ ba vectơ cơ sở trực chuẩn $(\\vec{e}_r, \\vec{e}_\\theta, \\vec{e}_z)$. Chứng minh công thức vận tốc $\\vec{v}$ và gia tốc $\\vec{a}$ của $M$.",
      "hint": "Phân tích $\\vec{e}_r, \\vec{e}_\\theta$ theo $\\vec{e}_x, \\vec{e}_y$ cố định rồi đạo hàm hai lần theo thời gian.",
      "answer": "$\\vec{v} = \\dot{r}\\vec{e}_r + r\\dot{\\theta}\\vec{e}_\\theta + \\dot{z}\\vec{e}_z$; $\\vec{a} = (\\ddot{r}-r\\dot{\\theta}^2)\\vec{e}_r + (r\\ddot{\\theta}+2\\dot{r}\\dot{\\theta})\\vec{e}_\\theta + \\ddot{z}\\vec{e}_z$.",
      "solution": "**Bước 1: Đạo hàm bộ vectơ cơ sở quay**\n$$\\vec{e}_r = \\cos\\theta\\vec{e}_x + \\sin\\theta\\vec{e}_y, \\qquad \\vec{e}_\\theta = -\\sin\\theta\\vec{e}_x + \\cos\\theta\\vec{e}_y, \\qquad \\vec{e}_z = \\text{const}$$\nĐạo hàm theo $t$ (dùng quy tắc hàm hợp $\\frac{d}{dt} = \\dot{\\theta}\\frac{d}{d\\theta}$):\n$$\\dot{\\vec{e}}_r = (-\\sin\\theta\\vec{e}_x + \\cos\\theta\\vec{e}_y)\\dot{\\theta} = \\dot{\\theta}\\vec{e}_\\theta, \\qquad \\dot{\\vec{e}}_\\theta = (-\\cos\\theta\\vec{e}_x - \\sin\\theta\\vec{e}_y)\\dot{\\theta} = -\\dot{\\theta}\\vec{e}_r$$\n\n**Bước 2: Tính vận tốc $\\vec{v} = \\dot{\\vec{r}}$**\nVới $\\vec{r} = r\\vec{e}_r + z\\vec{e}_z$:\n$$\\vec{v} = \\dot{r}\\vec{e}_r + r\\dot{\\vec{e}}_r + \\dot{z}\\vec{e}_z = \\dot{r}\\vec{e}_r + r\\dot{\\theta}\\vec{e}_\\theta + \\dot{z}\\vec{e}_z$$\n\n**Bước 3: Tính gia tốc $\\vec{a} = \\dot{\\vec{v}}$**\n$$\\vec{a} = \\ddot{r}\\vec{e}_r + \\dot{r}(\\dot{\\theta}\\vec{e}_\\theta) + (\\dot{r}\\dot{\\theta} + r\\ddot{\\theta})\\vec{e}_\\theta + r\\dot{\\theta}(-\\dot{\\theta}\\vec{e}_r) + \\ddot{z}\\vec{e}_z$$\nGom các số hạng cùng phương:\n$$\\vec{a} = (\\ddot{r} - r\\dot{\\theta}^2)\\vec{e}_r + (r\\ddot{\\theta} + 2\\dot{r}\\dot{\\theta})\\vec{e}_\\theta + \\ddot{z}\\vec{e}_z$$\n*(Chú ý số hạng $2\\dot{r}\\dot{\\theta}\\vec{e}_\\theta$ chính là **gia tốc Coriolis**, còn $\\frac{1}{r}\\frac{d}{dt}(r^2\\dot{\\theta}) = r\\ddot{\\theta} + 2\\dot{r}\\dot{\\theta}$ cho thấy ngay khi $a_\\theta = 0$ thì $r^2\\dot{\\theta} = l = \\text{const}$ — dùng thẳng cho HSGQG Câu 1!)*",
      "errata": "Lỗi hay gặp nhất: quên số **2** ở $2\\dot{r}\\dot{\\theta}$ vì đạo hàm thiếu 1 trong 2 số hạng ($\\dot{r}\\dot{\\vec{e}}_r$ và $\\dot{r}\\dot{\\theta}\\vec{e}_\\theta$)."
    },
    {
      "id": "cd1-b3",
      "code": "Bài 3",
      "title": "Đổi phương trình quỹ đạo Descartes sang tọa độ cực",
      "level": "Cơ bản",
      "tags": [
        "Tọa độ cực",
        "Biến đổi"
      ],
      "statement": "Chuyển các phương trình đường cong sau sang hệ tọa độ cực $(r, \\theta)$ (với $x = r\\cos\\theta,\\; y = r\\sin\\theta$):\na) Đường tròn $x^2 + y^2 = ax$ ($a > 0$)\nb) Đường thẳng $y = 2a$ (cắt trục cực góc $\\theta$)\nc) Parabol $y^2 = 2px$ với gốc cực đặt tại tiêu điểm $F(p/2, 0)$ (dạng quỹ đạo conic!)",
      "hint": "Thay $x=r\\cos\\theta, y=r\\sin\\theta$; ở ý (c) đặt $x' = x - p/2$ để lấy $r = \\sqrt{x'^2 + y^2}$!",
      "answer": "a) $r = a\\cos\\theta$ · b) $r = \\dfrac{2a}{\\sin\\theta}$ · c) $r = \\dfrac{p}{1 - \\cos\\theta}$.",
      "solution": "**a)** $r^2(\\cos^2\\theta + \\sin^2\\theta) = ar\\cos\\theta \\implies r = a\\cos\\theta$ ($\\theta \\in [-\\pi/2; \\pi/2]$).\n\n**b)** $r\\sin\\theta = 2a \\implies r = \\dfrac{2a}{\\sin\\theta}$.\n\n**c)** Với gốc tại tiêu điểm $F(p/2,0)$: $x = p/2 + r\\cos\\theta,\\; y = r\\sin\\theta$. Thay vào $y^2 = 2px$:\n$$r^2\\sin^2\\theta = 2p\\left(\\frac{p}{2} + r\\cos\\theta\\right) \\iff r^2(1-\\cos^2\\theta) = p^2 + 2pr\\cos\\theta$$\nChuyển vế gom thành bình phương đủ:\n$$r^2 = (p + r\\cos\\theta)^2 \\implies r = p + r\\cos\\theta \\implies r = \\frac{p}{1 - \\cos\\theta}$$ *(đường conic với độ lệch tâm $e = 1$!)*",
      "errata": "Chú ý câu (c) chính là dạng tổng quát $\\frac{1}{r} = \\frac{1}{p}(1 - e\\cos\\theta)$ — quay lại y chang HSGQG 2026–2027 Câu 1!"
    },
    {
      "id": "cd1-b8",
      "code": "Bài 8",
      "title": "Chó đuổi người (Đường cong đuổi bắt — giải đủ 2 cách!)",
      "level": "HSG Tỉnh",
      "tags": [
        "Đuổi bắt",
        "Tích phân",
        "Kinh điển"
      ],
      "statement": "Một người đi thẳng đều dọc trục $Ox$ với vận tốc $v_0$ không đổi, xuất phát từ gốc $O$ tại $t=0$. Một con chó xuất phát cùng lúc từ điểm $M_0(0, L)$ trên trục $Oy$ và chạy với tốc độ $v$ không đổi sao cho vectơ vận tốc **luôn hướng thẳng về phía người**.\n1) Tìm phương trình quỹ đạo tương đối $r(\\theta)$, trong đó $r$ là khoảng cách giữa chó và người, $\\theta$ là góc hợp bởi đường nối chó–người với hướng chuyển động của người.\n2) Tìm điều kiện để chó bắt kịp người và thời gian đuổi kịp $t_{\\text{bắt}}$.\n3) Nếu $v = v_0$, khoảng cách giữa chó và người tiến tới giá trị nào khi $t \\to \\infty$?",
      "hint": "Ý 1: chiếu vận tốc của người & chó lên phương nối ($\\dot{r}$) và phương vuông góc ($r\\dot{\\theta}$). Ý 2: khử $\\int\\cos\\theta\\,dt$ bằng cách so sánh quãng đường theo phương $Ox$!",
      "answer": "1) $r(\\theta) = \\dfrac{L}{\\sin\\theta}\\left(\\tan\\dfrac{\\theta}{2}\\right)^{v/v_0}$ · 2) $v > v_0$, $t_{\\text{bắt}} = \\dfrac{Lv}{v^2 - v_0^2}$ · 3) $r_\\infty = \\dfrac{L}{2}$.",
      "solution": "**Cách giải nhanh bằng HQC gắn với người (khớp Bảng 8–12):**\n• Tại thời điểm $t$, khoảng cách $MA = r$, góc $\\theta = \\angle(\\vec{MA}, \\vec{e}_x)$ (lúc đầu $\\theta = \\pi/2, r = L$).\n• Tốc độ tiếp cận dọc theo $MA$: $\\dfrac{dr}{dt} = v_0\\cos\\theta - v$ (8).\n• Tốc độ quay vuông góc với $MA$: $r\\dfrac{d\\theta}{dt} = -v_0\\sin\\theta$ (7) *(dấu trừ vì góc $\\theta$ giảm dần từ $\\pi/2$ về $0$)*.\n\n**1) Quỹ đạo $r(\\theta)$:** Chia (8) cho (7) khử $dt$:\n$$\\frac{dr}{r} = \\left(\\frac{v}{v_0\\sin\\theta} - \\cot\\theta\\right)d\\theta$$\nTích phân hai vế từ $(r=L, \\theta=\\pi/2)$ đến $(r, \\theta)$:\n$$\\ln\\frac{r}{L} = \\frac{v}{v_0}\\ln\\left|\\tan\\frac{\\theta}{2}\\right| - \\ln(\\sin\\theta) \\implies r(\\theta) = \\frac{L}{\\sin\\theta}\\left(\\tan\\frac{\\theta}{2}\\right)^{v/v_0}$$\n\n**2) Thời gian đuổi kịp (mẹo tích phân tuyệt đẹp!):**\n• Tích phân (8) từ $0 \\to t_{\\text{bắt}}$ ($r: L \\to 0$): $-L = v_0\\int_0^t \\cos\\theta\\,dt - vt \\implies v_0 I = vt - L$.\n• Chiếu chuyển động lên phương $Ox$: khi bắt kịp, $x_{\\text{chó}} = x_{\\text{người}} \\implies \\int_0^t v\\cos\\theta\\,dt = v_0 t \\implies v I = v_0 t$.\n• Rút $I = \\frac{v_0 t}{v}$ thế vào PT trên:\n$$\\frac{v_0^2 t}{v} = vt - L \\iff t(v^2 - v_0^2) = Lv \\implies t_{\\text{bắt}} = \\frac{Lv}{v^2 - v_0^2} \\quad (v > v_0)$$\n\n**3) Khi $v = v_0$:** Tích phân (8) + chiếu $Ox$ cho $r_\\infty - L = v_0 I - v_0 t$ và $v_0 t - x_{\\text{chó}} = r_\\infty$ (vì $\\theta \\to 0$ nên $x_{\\text{người}}-x_{\\text{chó}} \\to r_\\infty$). Do đó $v_0 I = v_0 t - r_\\infty$. Cộng hai PT: $r_\\infty - L = -r_\\infty \\implies r_\\infty = \\dfrac{L}{2}$!",
      "errata": "Lỗi hay gặp: quên kiểm tra $\\theta$ giảm nên bỏ mất dấu **trừ** ở $r\\dot{\\theta} = -v_0\\sin\\theta$, dẫn đến $r(\\theta)$ bị phân kỳ thay vì tiến về 0!"
    }
  ]
};
