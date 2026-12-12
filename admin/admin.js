(function () {
  var site = null;
  var tab = "dashboard";
  var userLabel = "admin";
  var inboxCount = 0;
  var openGroups = { overview: true, content: true, home: true, config: true };

  var VIEWS = {
    dashboard: "Tổng quan",
    inbox: "Hộp thư liên hệ",
    news: "Tin tức",
    services: "Dịch vụ",
    articles: "Trang dịch vụ",
    photos: "Hình ảnh",
    home: "Trang chủ",
    company: "Thông tin công ty",
    about: "Giới thiệu",
    crane: "Xe cẩu",
    account: "Tài khoản",
    pages: "Tất cả trang"
  };

  var NAV = [
    { id: "overview", label: "TỔNG QUAN", items: [["dashboard", "Tổng quan"]] },
    { id: "content", label: "NỘI DUNG", items: [["pages", "Tất cả trang"], ["inbox", "Hộp thư liên hệ"], ["news", "Tin tức"], ["services", "Dịch vụ"], ["articles", "Trang dịch vụ"], ["photos", "Hình ảnh"]] },
    { id: "home", label: "TRANG CHỦ", items: [["home", "Slideshow / Trang chủ"], ["about", "Giới thiệu"], ["crane", "Cho thuê xe cẩu"]] },
    { id: "config", label: "CẤU HÌNH", items: [["company", "Thông tin website"], ["account", "Tài khoản"]] }
  ];

  var SERVICES = [
    ["website-care", "Chăm Sóc Website", "Cập nhật nội dung, hình ảnh, backup định kỳ.", "✎"],
    ["google-ads", "Google Ads", "Quản lý chiến dịch, ngân sách, chuyển đổi.", "▣"],
    ["website-upgrade", "Nâng Cấp Website", "Tính năng mới, cải thiện UI/UX.", "🚀"],
    ["hosting", "Nâng Cấp Hosting", "Quản lý hosting, SSL, tốc độ.", "🖥"],
    ["fanpage", "Marketing Fanpage", "Lịch đăng bài, quản lý nội dung.", "📣", "https://www.butphamarketing.com/facebook"],
    ["maps", "Marketing Maps", "Google Business Profile, SEO Maps.", "📍", "https://www.butphamarketing.com/google-maps"],
    ["tech", "Liên Hệ Kỹ Thuật", "Hỗ trợ kỹ thuật chuyên nghiệp, tận tâm.", "☎", "https://zalo.me/0937417982"],
    ["renewal", "Thông Tin Gia Hạn", "Ngày gia hạn, hosting và tên miền.", "📅"]
  ];

  var login = document.getElementById("login");
  var app = document.getElementById("app");
  var main = document.getElementById("main");
  var modal = document.getElementById("modal");
  var modalBox = document.getElementById("modal-box");

  paintServices(document.getElementById("svc-desktop"));
  paintServices(document.getElementById("svc-mobile"));

  document.getElementById("toggle-pass").addEventListener("click", function () {
    var input = document.getElementById("admin-password");
    input.type = input.type === "password" ? "text" : "password";
  });

  document.getElementById("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var data = new FormData(e.target);
    signIn(data.get("email"), data.get("password")).then(function (ok) {
      if (!ok) document.getElementById("login-err").textContent = "Email hoặc mật khẩu không đúng.";
    });
  });

  document.getElementById("save").addEventListener("click", saveSite);
  document.getElementById("burger").addEventListener("click", function () {
    document.getElementById("drawer").hidden = false;
  });
  document.getElementById("drawer-bg").addEventListener("click", function () {
    document.getElementById("drawer").hidden = true;
  });
  document.getElementById("modal-bg").addEventListener("click", closeModal);

  fetch("/api/me").then(function (res) { return res.json(); }).then(function (data) {
    if (data.ok) {
      userLabel = data.user || "admin";
      openApp();
    }
  });

  function signIn(email, password) {
    return fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, user: email, password: password })
    }).then(function (res) {
      if (!res.ok) return false;
      return res.json().then(function (data) {
        userLabel = data.user || email || "admin";
        openApp();
        return true;
      });
    }).catch(function () { return false; });
  }

  function paintServices(root) {
    if (!root) return;
    root.innerHTML = "";
    SERVICES.forEach(function (s) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sk-svc";
      btn.innerHTML = "<i>" + s[3] + "</i><strong>" + s[1] + "</strong><span>" + s[2] + "</span>";
      btn.addEventListener("click", function () { onService(s); });
      root.appendChild(btn);
    });
  }

  function onService(s) {
    if (s[4]) {
      window.open(s[4], "_blank", "noopener");
      return;
    }
    if (s[0] === "renewal") return openRenewalGate();
    openServiceModal(s[0]);
  }

  function openServiceModal(id) {
    var html = "";
    if (id === "website-care") {
      html = "<h2>BẢNG GIÁ CHĂM SÓC WEBSITE</h2><div class='pkg'>" +
        pkg("10 bài viết/tháng", "1.000.000đ", ["Viết bài SEO", "Tối ưu Onpage cơ bản", "Cập nhật hình ảnh", "Báo cáo tháng"]) +
        pkg("20 bài viết/tháng", "2.000.000đ", ["Viết bài SEO chuyên sâu", "Tối ưu từ khóa", "Internal Link", "Báo cáo & đề xuất cải thiện"], true) +
        pkg("30 bài viết/tháng", "2.500.000đ", ["Chiến lược Content", "SEO + CTA", "Tối ưu tốc độ", "Hỗ trợ ưu tiên"]) +
        "</div>" + contactBtn();
    } else if (id === "google-ads") {
      html = "<h2>DỊCH VỤ GOOGLE ADS</h2><p class='center sk-muted'>Chi phí quản lý</p><p class='center' style='font-size:28px;font-weight:900;color:#6d28d9;margin:0'>1.000.000đ <small>/ tháng</small></p><p><b>Bao gồm:</b></p><ul><li>Thiết lập chiến dịch</li><li>Tối ưu từ khóa</li><li>Theo dõi chuyển đổi</li><li>Báo cáo hàng tháng</li><li>Hỗ trợ kỹ thuật</li></ul>" + contactBtn();
    } else if (id === "website-upgrade") {
      html = "<h2>NÂNG CẤP WEBSITE</h2><div class='row'><div class='item'><h3>Tính năng hiện có</h3><ul><li>Trang chủ</li><li>Dịch vụ</li><li>Tin tức</li><li>Liên hệ</li><li>Form liên hệ</li><li>Responsive mobile</li></ul></div><div class='item'><h3>Đề xuất nâng cấp</h3><ul><li>AI Chat hỗ trợ khách hàng</li><li>Landing Page chuyển đổi</li><li>Tích hợp CRM</li><li>Theo dõi chuyển đổi</li><li>Tối ưu tốc độ nâng cao</li></ul></div></div>" + contactBtn();
    } else if (id === "hosting") {
      var rows = [["3GB","3.348.000đ/năm"],["5GB","4.872.000đ/năm"],["7GB","6.000.000đ/năm"],["10GB","7.200.000đ/năm"],["20GB","12.000.000đ/năm"],["50GB","24.000.000đ/năm"],["100GB","43.200.000đ/năm"]];
      html = "<h2>BẢNG GIÁ HOSTING</h2><table class='host-table'><thead><tr><th>Dung lượng</th><th>Giá (VNĐ/năm)</th></tr></thead><tbody>" +
        rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") +
        "</tbody></table>" + contactBtn();
    }
    showModal(html);
  }

  function pkg(title, price, feats, hot) {
    return "<div class='sk-pkg'>" + (hot ? "<span class='hot'>Phổ biến</span>" : "") + "<h3>" + title + "</h3><b>" + price + "</b><ul>" + feats.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul></div>";
  }

  function contactBtn() {
    return "<p class='center'><a class='btn' href='https://zalo.me/0937417982' target='_blank' rel='noopener'>Liên hệ kỹ thuật</a></p>";
  }

  function openRenewalGate() {
    showModal("<h2>Xác thực quản trị</h2><p class='sk-muted'>Nhập mật khẩu Admin để xem thông tin gia hạn website.</p><label>Mật khẩu Admin<input id='renew-pass' type='password' required></label><p class='sk-err' id='renew-err'></p><p class='center'><button class='btn' type='button' id='renew-go'>Xác nhận</button></p>");
    document.getElementById("renew-go").addEventListener("click", function () {
      var email = document.getElementById("admin-email").value;
      var password = document.getElementById("renew-pass").value;
      fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, user: email, password: password })
      }).then(function (res) {
        if (!res.ok) throw new Error("fail");
        showModal("<h2>THÔNG TIN GIA HẠN WEBSITE</h2><div class='item'><small>Tên miền</small><p><b>xecauthienphu.com</b></p></div><div class='item'><small>Ngày gia hạn / hosting</small><p>Liên hệ kỹ thuật Bứt Phá Marketing (093.741.7982) để xem ngày gia hạn và gói đang dùng. Không ghi số liệu giả trên trang này.</p></div>" + contactBtn());
      }).catch(function () {
        document.getElementById("renew-err").textContent = "Mật khẩu không đúng. Vui lòng thử lại.";
      });
    });
  }

  function showModal(html) {
    modalBox.innerHTML = html;
    modal.hidden = false;
  }
  function closeModal() { modal.hidden = true; }

  function openApp() {
    login.hidden = true;
    app.hidden = false;
    setUserChip();
    fetch("/api/site").then(function (res) {
      if (!res.ok) throw new Error("site");
      return res.json();
    }).then(function (data) {
      site = data;
      renderSide();
      render();
    }).catch(function () {
      site = {
        news: [], services: [], photos: [], articles: [],
        company: { yards: [] },
        home: { highlights: [], stats: [], slides: [], checks: [] },
        about: { paragraphs: [] },
        crane: { bullets: [] }
      };
      renderSide();
      render();
    });
    refreshInboxCount();
  }

  function setUserChip() {
    var initial = (userLabel || "A").trim().charAt(0).toUpperCase();
    document.getElementById("user-label").textContent = userLabel;
    document.getElementById("user-initial").textContent = initial;
  }

  function refreshInboxCount() {
    fetch("/api/leads").then(function (res) { return res.json(); }).then(function (leads) {
      inboxCount = Array.isArray(leads) ? leads.length : 0;
      renderSide();
    }).catch(function () {});
  }

  function logout() {
    fetch("/api/logout", { method: "POST" }).then(function () { location.reload(); });
  }

  function renderSide() {
    paintNav(document.getElementById("sidebar"));
    paintNav(document.getElementById("sidebar-m"));
  }

  function paintNav(root) {
    if (!root) return;
    root.innerHTML = "";
    var brand = document.createElement("div");
    brand.className = "sk-side-brand";
    brand.innerHTML = "<div class='sk-side-mark'><img src='/images/logo-butpha.png' alt=''></div><div><strong>BỨT PHÁ MARKETING</strong><small>NÂNG CẨU THIÊN PHÚ</small></div>";
    root.appendChild(brand);
    var nav = document.createElement("nav");
    nav.className = "sk-nav";
    NAV.forEach(function (group) {
      var wrap = document.createElement("div");
      wrap.className = "sk-nav-group";
      var lab = document.createElement("button");
      lab.type = "button";
      lab.className = "sk-nav-label";
      lab.innerHTML = "<span>" + group.label + "</span><span>" + (openGroups[group.id] ? "▾" : "▸") + "</span>";
      lab.addEventListener("click", function () {
        openGroups[group.id] = !openGroups[group.id];
        renderSide();
      });
      wrap.appendChild(lab);
      if (openGroups[group.id]) {
        group.items.forEach(function (item) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "item" + (item[0] === tab ? " on" : "");
          btn.textContent = item[1];
          if (item[0] === "inbox" && inboxCount) {
            var badge = document.createElement("span");
            badge.className = "badge";
            badge.textContent = inboxCount > 9 ? "9+" : String(inboxCount);
            btn.appendChild(badge);
          }
          btn.addEventListener("click", function () {
            tab = item[0];
            document.getElementById("drawer").hidden = true;
            renderSide();
            render();
          });
          wrap.appendChild(btn);
        });
      }
      nav.appendChild(wrap);
    });
    root.appendChild(nav);
    var foot = document.createElement("div");
    foot.className = "sk-side-foot";
    foot.innerHTML = "<div class='sk-side-user'><div class='sk-avatar'>" + (userLabel || "A").charAt(0).toUpperCase() + "</div><div><strong>" + userLabel + "</strong><br><small>Quản trị viên</small></div></div>";
    var out = document.createElement("button");
    out.type = "button";
    out.className = "sk-logout";
    out.textContent = "Đăng xuất";
    out.addEventListener("click", logout);
    foot.appendChild(out);
    root.appendChild(foot);
  }

  function render() {
    document.getElementById("page-title").textContent = VIEWS[tab] || "Quản trị";
    main.innerHTML = "";
    if (tab === "dashboard") dashboardTab();
    if (tab === "pages") pagesTab();
    if (tab === "company") companyTab();
    if (tab === "home") homeTab();
    if (tab === "services") servicesTab();
    if (tab === "articles") articlesTab();
    if (tab === "photos") photosTab();
    if (tab === "news") newsTab();
    if (tab === "about") aboutTab();
    if (tab === "crane") craneTab();
    if (tab === "inbox") leadsTab();
    if (tab === "account") accountTab();
  }

  function metaCount(input) {
    var note = document.createElement("small");
    note.className = "sk-count";
    function paint() {
      var n = input.value.length;
      note.textContent = n + " ký tự" + (n >= 120 && n <= 160 ? " — đủ mô tả" : " — cần 120–160");
    }
    input.addEventListener("input", paint);
    paint();
    return note;
  }

  function imagePicker(parent, value) {
    var lab = document.createElement("label");
    lab.textContent = "Ảnh có sẵn";
    var select = document.createElement("select");
    var chosen = value || "/images/thumb/boc-cont.jpg";
    var first = document.createElement("option");
    first.value = chosen;
    first.textContent = chosen;
    select.appendChild(first);
    lab.appendChild(select);
    parent.appendChild(lab);
    fetch("/api/images").then(function (res) { return res.json(); }).then(function (images) {
      if (!Array.isArray(images) || !images.length) return;
      select.innerHTML = "";
      images.forEach(function (src) {
        var option = document.createElement("option");
        option.value = src;
        option.textContent = src;
        if (src === chosen) option.selected = true;
        select.appendChild(option);
      });
    }).catch(function () {});
    return select;
  }

  function composeBox() {
    var box = document.createElement("section");
    box.className = "card";
    var h2 = document.createElement("h2");
    h2.textContent = "Viết bài mới";
    box.appendChild(h2);
    function line(label, value, area) {
      var lab = document.createElement("label");
      lab.textContent = label;
      var input = document.createElement(area ? "textarea" : "input");
      input.value = value || "";
      lab.appendChild(input);
      box.appendChild(lab);
      return input;
    }
    var h1 = line("Tiêu đề bài", "", false);
    var slug = line("Đường dẫn", "", false);
    slug.placeholder = "rut-cont-vi-du";
    var description = line("Mô tả 120–160 ký tự", "", true);
    var body = line("Nội dung", "", true);
    body.placeholder = "Đoạn mở đầu.\n\nĐoạn tiếp theo. Cách một dòng trống giữa các đoạn.";
    body.rows = 8;
    description.parentNode.appendChild(metaCount(description));
    var image = imagePicker(box, "/images/thumb/boc-cont.jpg");
    var save = document.createElement("button");
    save.type = "button";
    save.className = "sk-save";
    save.textContent = "Đăng bài";
    var msg = document.createElement("p");
    msg.className = "sk-note";
    save.addEventListener("click", function () {
      save.disabled = true;
      msg.textContent = "Đang đăng...";
      fetch("/api/article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          h1: h1.value,
          slug: slug.value,
          description: description.value,
          body: body.value,
          image: image.value
        })
      }).then(function (res) { return res.json(); }).then(function (data) {
        save.disabled = false;
        msg.textContent = data.ok ? "Đã đăng " + data.url : (data.error || "Không đăng được");
      }).catch(function () {
        save.disabled = false;
        msg.textContent = "Không đăng được";
      });
    });
    box.appendChild(save);
    box.appendChild(msg);
    main.appendChild(box);
  }

  function pagesTab() {
    var h = document.createElement("h1");
    h.textContent = "Tất cả trang";
    main.appendChild(h);
    var note = document.createElement("p");
    note.className = "sk-note";
    note.textContent = "Khách viết bài ở đây. Trên web, bài được ghi lên GitHub rồi Vercel tự đăng. Ảnh dùng file có sẵn trong /images/, chưa cần kho riêng.";
    main.appendChild(note);
    composeBox();
    var search = document.createElement("input");
    search.className = "sk-search";
    search.placeholder = "Tìm tên file hoặc tiêu đề";
    main.appendChild(search);
    var list = document.createElement("div");
    list.className = "sk-page-list";
    main.appendChild(list);
    var editor = document.createElement("div");
    main.appendChild(editor);
    fetch("/api/pages").then(function (res) {
      if (res.status === 401) { location.reload(); return []; }
      return res.json();
    }).then(function (pages) {
      if (!Array.isArray(pages)) return;
      function draw() {
        var q = search.value.trim().toLowerCase();
        list.innerHTML = "";
        pages.filter(function (p) {
          return !q || (p.file + " " + p.title + " " + p.h1).toLowerCase().indexOf(q) !== -1;
        }).forEach(function (p) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sk-page-row";
          var strong = document.createElement("strong");
          strong.textContent = p.h1 || p.file;
          var small = document.createElement("small");
          small.textContent = p.file;
          btn.appendChild(strong);
          btn.appendChild(small);
          btn.addEventListener("click", function () { edit(p); });
          list.appendChild(btn);
        });
      }
      function edit(p) {
        editor.innerHTML = "";
        var box = document.createElement("section");
        box.className = "card";
        var h2 = document.createElement("h2");
        h2.textContent = p.file;
        box.appendChild(h2);
        var waiting = document.createElement("p");
        waiting.className = "sk-note";
        waiting.textContent = "Đang mở trang...";
        box.appendChild(waiting);
        editor.appendChild(box);
        fetch("/api/pages?file=" + encodeURIComponent(p.file)).then(function (res) {
          return res.json();
        }).then(function (page) {
          if (!page || page.ok === false) throw new Error("page");
          waiting.remove();
          fill(page);
        }).catch(function () {
          waiting.textContent = "Không mở được nội dung đầy đủ.";
          fill(p);
        });
        function fill(page) {
          function line(label, value, area) {
            var lab = document.createElement("label");
            lab.textContent = label;
            var input = document.createElement(area ? "textarea" : "input");
            input.value = value || "";
            lab.appendChild(input);
            box.appendChild(lab);
            return input;
          }
          if (!page.editable) {
            var limit = document.createElement("p");
            limit.className = "sk-note";
            limit.textContent = "Bài có sẵn chỉ sửa tiêu đề, mô tả và H1. Bài tạo bằng form Viết bài mới sửa được cả nội dung và ảnh.";
            box.appendChild(limit);
          }
          var title = line("Tiêu đề", page.title, false);
          var description = line("Mô tả", page.description, true);
          if (page.editable) description.parentNode.appendChild(metaCount(description));
          var h1 = line("H1", page.h1, false);
          var body = null;
          var image = null;
          if (page.editable) {
            body = line("Nội dung", page.body, true);
            body.rows = 10;
          }
          if (page.image) image = imagePicker(box, page.image);
          var save = document.createElement("button");
          save.type = "button";
          save.className = "sk-save";
          save.textContent = "Lưu trang";
          var msg = document.createElement("p");
          msg.className = "sk-note";
          save.addEventListener("click", function () {
            save.disabled = true;
            var payload = { file: p.file, title: title.value, description: description.value, h1: h1.value };
            if (body) payload.body = body.value;
            if (image) payload.image = image.value;
            fetch("/api/pages", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload)
            }).then(function (res) { return res.json(); }).then(function (data) {
              save.disabled = false;
              msg.textContent = data.ok ? "Đã lưu vào " + data.file : (data.error || "Không lưu được");
              if (data.ok) {
                p.title = data.title;
                p.description = data.description;
                p.h1 = data.h1;
                draw();
              }
            }).catch(function () {
              save.disabled = false;
              msg.textContent = "Không lưu được";
            });
          });
          box.appendChild(save);
          box.appendChild(msg);
        }
      }
      search.addEventListener("input", draw);
      draw();
    });
  }

  function go(id) {
    tab = id;
    renderSide();
    render();
  }

  function dashboardTab() {
    var h = document.createElement("h1");
    h.textContent = "Bảng điều khiển";
    main.appendChild(h);
    var quick = document.createElement("nav");
    quick.className = "sk-quick";
    [
      ["company", "Cấu hình Website", "Thông tin công ty, bãi xe", "gold"],
      ["account", "Tài khoản", "Đổi mật khẩu quản trị", "green"],
      ["inbox", "Thư liên hệ", "Yêu cầu khách gửi", "violet"],
      ["pages", "Tất cả trang", "Tiêu đề, mô tả, H1 của từng file", "blue"]
    ].forEach(function (item) {
      var a = document.createElement("button");
      a.type = "button";
      a.className = item[3];
      a.innerHTML = "<strong>" + item[1] + "</strong><small>" + item[2] + "</small>";
      a.addEventListener("click", function () { go(item[0]); });
      quick.appendChild(a);
    });
    main.appendChild(quick);
    var status = document.createElement("div");
    status.className = "sk-status";
    status.innerHTML =
      "<article><small>Nội dung</small><strong>" + ((site.news || []).length) + " tin</strong><span>" + ((site.services || []).length) + " dịch vụ · " + ((site.photos || []).length) + " ảnh</span></article>" +
      "<article><small>Hộp thư</small><strong>" + inboxCount + " yêu cầu</strong><span>Form trang chủ lưu trên máy chủ</span></article>" +
      "<article><small>CMS</small><strong>Bài HTML</strong><span>Viết và sửa trong Tất cả trang. Web ghi bài lên GitHub rồi tự đăng.</span></article>";
    main.appendChild(status);
    var sub = document.createElement("h2");
    sub.textContent = "Quản lý nội dung";
    main.appendChild(sub);
    var links = document.createElement("nav");
    links.className = "sk-shortcuts";
    [
      ["home", "Trang chủ", "Hero, giới thiệu, số liệu"],
      ["services", "Dịch vụ", "Thẻ trang chủ và chân trang"],
      ["news", "Tin tức", "Bài viết SEO"],
      ["photos", "Hình ảnh", "Album /hinh-anh"],
      ["about", "Giới thiệu", "Trang công ty"],
      ["crane", "Xe cẩu", "Nội dung trang cẩu"],
      ["inbox", "Hộp thư", "Lead khách gửi"],
      ["company", "Cấu hình", "Điện thoại, bãi xe, logo"]
    ].forEach(function (item) {
      var a = document.createElement("button");
      a.type = "button";
      a.innerHTML = "<strong>" + item[1] + "</strong><small>" + item[2] + "</small>";
      a.addEventListener("click", function () { go(item[0]); });
      links.appendChild(a);
    });
    main.appendChild(links);
  }

  function card(title) {
    var box = document.createElement("section");
    box.className = "card";
    if (title) {
      var h2 = document.createElement("h2");
      h2.textContent = title;
      box.appendChild(h2);
    }
    main.appendChild(box);
    return box;
  }

  function field(parent, label, obj, key, area) {
    var lab = document.createElement("label");
    lab.textContent = label;
    var input = document.createElement(area ? "textarea" : "input");
    input.value = obj[key] || "";
    input.addEventListener("input", function () { obj[key] = input.value; });
    lab.appendChild(input);
    parent.appendChild(lab);
    return input;
  }

  function imageField(parent, label, obj, key) {
    var lab = document.createElement("label");
    lab.textContent = label;
    var wrap = document.createElement("div");
    wrap.className = "img-field";
    var input = document.createElement("input");
    input.value = obj[key] || "";
    input.placeholder = "Dán link ảnh hoặc tải file";
    input.addEventListener("input", function () { obj[key] = input.value; });
    var file = document.createElement("input");
    file.type = "file";
    file.accept = "image/png,image/jpeg,image/webp,image/gif";
    file.addEventListener("change", function () {
      var chosen = file.files && file.files[0];
      if (!chosen) return;
      var reader = new FileReader();
      reader.onload = function () {
        fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: reader.result })
        }).then(function (res) { return res.json(); }).then(function (data) {
          if (!data.url) throw new Error(data.error || "upload");
          obj[key] = data.url;
          input.value = data.url;
        }).catch(function () { alert("Không tải được ảnh. Ảnh tối đa 3MB."); });
      };
      reader.readAsDataURL(chosen);
    });
    wrap.appendChild(input);
    wrap.appendChild(file);
    lab.appendChild(wrap);
    parent.appendChild(lab);
  }

  function check(parent, label, obj, key) {
    var lab = document.createElement("label");
    lab.className = "check";
    var input = document.createElement("input");
    input.type = "checkbox";
    input.checked = obj[key] !== false;
    input.addEventListener("change", function () { obj[key] = input.checked; });
    lab.appendChild(input);
    lab.appendChild(document.createTextNode(label));
    parent.appendChild(lab);
  }

  function listButtons(parent, list, index) {
    var bar = document.createElement("div");
    bar.className = "actions";
    button(bar, "Lên", function () { move(list, index, -1); });
    button(bar, "Xuống", function () { move(list, index, 1); });
    button(bar, "Xóa", function () { list.splice(index, 1); render(); });
    parent.appendChild(bar);
  }

  function button(parent, text, fn, ghost) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn small" + (ghost ? " ghost" : "");
    btn.textContent = text;
    btn.addEventListener("click", fn);
    parent.appendChild(btn);
    return btn;
  }

  function move(list, index, dir) {
    var next = index + dir;
    if (next < 0 || next >= list.length) return;
    var item = list.splice(index, 1)[0];
    list.splice(next, 0, item);
    render();
  }

  function lines(parent, label, list) {
    var box = card(label);
    list.forEach(function (line, i) {
      var input = document.createElement("input");
      input.value = line;
      input.addEventListener("input", function () { list[i] = input.value; });
      box.appendChild(input);
    });
    button(box, "Thêm dòng", function () { list.push(""); render(); }, true);
  }

  function companyTab() {
    var c = site.company;
    var box = card("Thông tin công ty");
    field(box, "Tên công ty", c, "name");
    field(box, "Địa chỉ", c, "address");
    field(box, "Hotline chính", c, "phone");
    field(box, "Hotline phụ", c, "phone2");
    field(box, "Email", c, "email");
    field(box, "Website", c, "website");
    field(box, "Mã số thuế", c, "tax");
    field(box, "Số Zalo", c, "zalo");
    field(box, "Link Facebook", c, "facebook");
    field(box, "Dòng chữ chạy", c, "ticker", true);
    field(box, "Dòng cuối trang", c, "tagline");
    imageField(box, "Logo", c, "logo");
    imageField(box, "Ảnh chữ thương hiệu", c, "wordmark");
    var yards = card("Bãi xe");
    c.yards.forEach(function (yard, i) {
      var input = document.createElement("input");
      input.value = yard;
      input.addEventListener("input", function () { c.yards[i] = input.value; });
      yards.appendChild(input);
    });
    button(yards, "Thêm bãi xe", function () { c.yards.push("Bãi xe: "); render(); }, true);
  }

  function accountTab() {
    var pass = card("Đổi mật khẩu quản trị");
    var input = document.createElement("input");
    input.type = "password";
    input.placeholder = "Mật khẩu mới, tối thiểu 6 ký tự";
    pass.appendChild(input);
    button(pass, "Đổi mật khẩu", function () {
      fetch("/api/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: input.value })
      }).then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.error || "Chưa đổi được. Mật khẩu cần ít nhất 6 ký tự.");
          input.value = "";
          alert("Đã đổi mật khẩu.");
        });
      }).catch(function (err) { alert(err.message || "Chưa đổi được. Mật khẩu cần ít nhất 6 ký tự."); });
    });
  }

  function homeTab() {
    var h = site.home;
    var box = card("Giới thiệu");
    field(box, "Tiêu đề", h, "introTitle");
    field(box, "Chữ nhấn", h, "introAccent");
    field(box, "Nội dung", h, "introText", true);
    imageField(box, "Ảnh giới thiệu", h, "introImage");
    lines(main, "Bốn ý ngắn", h.checks);
    var hi = card("Bốn điểm nổi bật");
    h.highlights.forEach(function (item) {
      var block = document.createElement("div");
      block.className = "item";
      field(block, "Tiêu đề", item, "title");
      field(block, "Mô tả", item, "text");
      hi.appendChild(block);
    });
    var stats = card("Con số");
    h.stats.forEach(function (item) {
      var block = document.createElement("div");
      block.className = "row";
      field(block, "Số", item, "value");
      field(block, "Đơn vị", item, "unit");
      field(block, "Nhãn", item, "label");
      stats.appendChild(block);
    });
    var slides = card("Ảnh đầu trang");
    h.slides.forEach(function (item, i) {
      var block = document.createElement("div");
      block.className = "item";
      imageField(block, "Ảnh", item, "src");
      field(block, "Mô tả ảnh", item, "alt");
      listButtons(block, h.slides, i);
      slides.appendChild(block);
    });
    button(slides, "Thêm ảnh đầu trang", function () {
      h.slides.push({ src: "", alt: "" });
      render();
    }, true);
    var rest = card("Khối hình, đặt hẹn, tin");
    field(rest, "Tiêu đề hình ảnh", h, "shotTitle");
    field(rest, "Chữ nhấn hình ảnh", h, "shotAccent");
    field(rest, "Dòng dẫn hình ảnh", h, "shotLead");
    imageField(rest, "Ảnh đặt hẹn", h, "bookImage");
    field(rest, "Tiêu đề đặt hẹn", h, "bookTitle");
    field(rest, "Chữ nhấn đặt hẹn", h, "bookAccent");
    field(rest, "Dòng dẫn đặt hẹn", h, "bookLead", true);
    field(rest, "Tiêu đề tin", h, "newsTitle");
    field(rest, "Chữ nhấn tin", h, "newsAccent");
    field(rest, "Dòng dẫn tin", h, "newsLead");
  }

  function servicesTab() {
    var box = card("Dịch vụ trên trang chủ và chân trang");
    site.services.forEach(function (item, i) {
      var block = document.createElement("div");
      block.className = "item";
      field(block, "Tên dịch vụ", item, "title");
      field(block, "Link", item, "href");
      imageField(block, "Ảnh", item, "image");
      check(block, "Hiện trên trang chủ", item, "home");
      check(block, "Hiện ở chân trang", item, "footer");
      listButtons(block, site.services, i);
      box.appendChild(block);
    });
    button(box, "Thêm dịch vụ", function () {
      site.services.push({ title: "Dịch vụ mới", href: "dich-vu.html", image: "", home: true, footer: true });
      render();
    }, true);
  }

  function articlesTab() {
    var box = card("Nội dung trang Dịch vụ");
    site.articles.forEach(function (item, i) {
      var block = document.createElement("div");
      block.className = "item";
      field(block, "Mã neo, ví dụ nang-cau", item, "id");
      field(block, "Tiêu đề", item, "title");
      imageField(block, "Ảnh", item, "image");
      field(block, "Nội dung", item, "body", true);
      listButtons(block, site.articles, i);
      box.appendChild(block);
    });
    button(box, "Thêm bài", function () {
      site.articles.push({ id: "bai-moi", title: "Bài mới", image: "", body: "" });
      render();
    }, true);
  }

  function photosTab() {
    var box = card("Album hình ảnh");
    site.photos.forEach(function (item, i) {
      var block = document.createElement("div");
      block.className = "item";
      imageField(block, "Ảnh", item, "src");
      field(block, "Mô tả", item, "alt");
      listButtons(block, site.photos, i);
      box.appendChild(block);
    });
    button(box, "Thêm ảnh", function () {
      site.photos.push({ src: "", alt: "" });
      render();
    }, true);
  }

  function newsTab() {
    var box = card("Tin tức và kinh nghiệm");
    site.news.forEach(function (item, i) {
      var block = document.createElement("div");
      block.className = "item";
      field(block, "Tiêu đề", item, "title");
      field(block, "Tóm tắt", item, "excerpt", true);
      field(block, "Link", item, "href");
      imageField(block, "Ảnh", item, "image");
      var bulletLabel = document.createElement("label");
      bulletLabel.textContent = "Các gạch đầu dòng, mỗi ý một dòng";
      var bullets = document.createElement("textarea");
      bullets.value = (item.bullets || []).join("\n");
      bullets.addEventListener("input", function () {
        item.bullets = bullets.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      });
      bulletLabel.appendChild(bullets);
      block.appendChild(bulletLabel);
      check(block, "Hiện 3 tin đầu trang chủ", item, "home");
      listButtons(block, site.news, i);
      box.appendChild(block);
    });
    button(box, "Thêm tin", function () {
      site.news.push({ title: "Tin mới", excerpt: "", image: "", href: "tin-tuc.html", home: false, bullets: [] });
      render();
    }, true);
  }

  function aboutTab() {
    var box = card("Trang giới thiệu");
    imageField(box, "Ảnh", site.about, "image");
    site.about.paragraphs.forEach(function (line, i) {
      var area = document.createElement("textarea");
      area.value = line;
      area.addEventListener("input", function () { site.about.paragraphs[i] = area.value; });
      box.appendChild(area);
    });
    button(box, "Thêm đoạn", function () { site.about.paragraphs.push(""); render(); }, true);
  }

  function craneTab() {
    var c = site.crane;
    var box = card("Trang cho thuê xe cẩu");
    field(box, "Tiêu đề", c, "title");
    field(box, "Đoạn mở đầu", c, "lead", true);
    imageField(box, "Ảnh lớn", c, "image");
    field(box, "Đoạn kết", c, "closing", true);
    lines(main, "Danh sách hạng mục", c.bullets);
  }

  function leadsTab() {
    var box = card("Yêu cầu đặt hẹn và liên hệ");
    fetch("/api/leads").then(function (res) { return res.json(); }).then(function (leads) {
      inboxCount = leads.length || 0;
      renderSide();
      if (!leads.length) {
        var p = document.createElement("p");
        p.className = "sk-muted";
        p.textContent = "Chưa có yêu cầu.";
        box.appendChild(p);
        return;
      }
      var table = document.createElement("table");
      table.innerHTML = "<tr><th>Thời gian</th><th>Khách</th><th>Nội dung</th><th></th></tr>";
      leads.forEach(function (lead) {
        var tr = document.createElement("tr");
        tr.innerHTML = "<td></td><td></td><td></td><td></td>";
        tr.children[0].textContent = new Date(lead.at).toLocaleString("vi-VN");
        tr.children[1].textContent = lead.ten + "\n" + lead.sdt;
        tr.children[2].textContent = (lead.dv ? lead.dv + "\n" : "") + (lead.nd || "");
        button(tr.children[3], "Xóa", function () {
          fetch("/api/leads/" + encodeURIComponent(lead.id), { method: "DELETE" }).then(render);
        }, true);
        table.appendChild(tr);
      });
      box.appendChild(table);
    }).catch(function () {
      var p = document.createElement("p");
      p.className = "sk-note";
      p.textContent = "Hộp thư chỉ lưu khi website chạy bằng server.js trên máy này.";
      box.appendChild(p);
    });
  }

  function saveSite() {
    fetch("/api/site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(site)
    }).then(function (res) {
      if (!res.ok) throw new Error("fail");
      var note = document.createElement("p");
      note.className = "sk-ok";
      note.textContent = "Đã lưu. Mở lại trang website để xem nội dung mới.";
      main.prepend(note);
    }).catch(function () { alert("Chưa lưu được. Admin ghi file khi chạy server.js (máy local)."); });
  }
})();
