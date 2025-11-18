/* ========== Helpers ========== */
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);
function toast(msg, time = 2500){
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=> t.classList.remove("show"), time);
}

/* ========== THEME (Dark / Light) ========== */
const root = document.documentElement;
const THEME_KEY = "edu_theme";
function applyTheme(theme){
  if(theme === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
  localStorage.setItem(THEME_KEY, theme);
}
const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
applyTheme(savedTheme);
$("#themeToggle").addEventListener("click", ()=>{
  const newTheme = root.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
  toast(`Chế độ ${newTheme === "dark" ? "tối" : "sáng"}`);
});

/* ========== SIDEBAR Toggle ========== */
const sidebar = $("#sidebar");
$("#openSidebar").addEventListener("click", ()=>{
  sidebar.classList.toggle("active");
  sidebar.setAttribute("aria-hidden", !sidebar.classList.contains("active"));
});
window.addEventListener("click", (e)=>{
  if(!sidebar.contains(e.target) && !$("#openSidebar").contains(e.target)){
    sidebar.classList.remove("active");
  }
});

/* ========== AUTH (Front-end demo using localStorage) ========== */
const authModal = $("#authModal");
const authTitle = $("#authTitle");
const authForm = $("#authForm");
const authEmail = $("#authEmail");
const authPassword = $("#authPassword");
const authSubmit = $("#authSubmit");
const authMessage = $("#authMessage");
let isRegisterMode = false;

function openAuth(mode){
  isRegisterMode = (mode === "register");
  authTitle.textContent = isRegisterMode ? "Đăng ký" : "Đăng nhập";
  authSubmit.textContent = isRegisterMode ? "Đăng ký" : "Đăng nhập";
  authMessage.textContent = "";
  authModal.classList.add("show");
  authModal.setAttribute("aria-hidden", "false");
}
function closeAuth(){
  authModal.classList.remove("show");
  authModal.setAttribute("aria-hidden", "true");
  authForm.reset();
}

$("#loginBtn").addEventListener("click", ()=> openAuth("login"));
$("#registerBtn").addEventListener("click", ()=> openAuth("register"));
$("#closeAuth").addEventListener("click", closeAuth);
$("#switchToRegister").addEventListener("click", ()=> openAuth("register"));

authForm.addEventListener("submit", (ev)=>{
  ev.preventDefault();
  const email = authEmail.value.trim().toLowerCase();
  const pass = authPassword.value.trim();
  if(!email || !pass){ authMessage.textContent = "Vui lòng điền đủ thông tin"; return; }

  // read users from localStorage
  let users = JSON.parse(localStorage.getItem("edu_users") || "[]");

  if(isRegisterMode){
    if(users.find(u => u.email === email)){ authMessage.textContent = "Email đã tồn tại"; return; }
    users.push({email, password: pass, role: "teacher"});
    localStorage.setItem("edu_users", JSON.stringify(users));
    localStorage.setItem("edu_current", JSON.stringify({email}));
    toast("Đăng ký thành công");
    closeAuth();
  } else {
    const user = users.find(u => u.email === email && u.password === pass);
    if(!user){ authMessage.textContent = "Sai email hoặc mật khẩu"; return; }
    localStorage.setItem("edu_current", JSON.stringify({email}));
    toast("Đăng nhập thành công");
    closeAuth();
  }
});

$("#logoutBtn").addEventListener("click", ()=>{
  localStorage.removeItem("edu_current");
  toast("Đã đăng xuất");
});

/* ========== PARALLAX (hero) ========== */
const parallaxLayers = document.querySelectorAll(".parallax.layer");
window.addEventListener("scroll", ()=>{
  const scY = window.scrollY;
  parallaxLayers.forEach(layer=>{
    const speed = parseFloat(layer.dataset.speed) || 0.3;
    layer.style.transform = `translateY(${scY * speed}px)`;
  });
});

/* ========== REVEAL + ZOOM using IntersectionObserver ========== */
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting) entry.target.classList.add("visible");
  });
}, {threshold: 0.12});
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

/* ========== LOAD DATA FROM data.json (simulate DB) ========== */
async function loadData(){
  try {
    const res = await fetch("data.json");
    const data = await res.json();

    // summary
    $("#summaryText").innerHTML = data.summary;

    // platformDefinition
    $("#platformDefinition").textContent = data.platformDefinition;

    // extracurricularList
    const extr = $("#extracurricularList");
    extr.innerHTML = data.extracurricular.map(x => `<li>${x}</li>`).join("");

    // models
    $("#tamText").textContent = data.models.TAM;
    $("#tpackText").textContent = data.models.TPACK;
    $("#samrText").textContent = data.models.SAMR;

    // platforms cards
    const grid = $("#platformGrid");
    grid.innerHTML = data.platforms.map(p => `
      <div class="card platform-card reveal">
        <img src="${p.logo}" alt="${p.name} logo" style="width:72px;display:block;margin:8px auto" />
        <h3>${p.name}</h3>
        <p class="muted">${p.description}</p>
        <ul>
          ${p.features.map(f => `<li>${f}</li>`).join("")}
        </ul>
        <p><strong>Ưu điểm:</strong> ${p.pros.join(", ")}</p>
        <p><strong>Hạn chế:</strong> ${p.cons.join(", ")}</p>
      </div>
    `).join("");

    // compare rows
    const tbody = $("#compareRows");
    tbody.innerHTML = data.compareRows.map(r => `
      <tr><td>${r.criteria}</td><td>${r.gc}</td><td>${r.ms}</td></tr>
    `).join("");

    // reasons
    $("#reasonsList").innerHTML = data.reasons.map(r=>`<li>${r}</li>`).join("");

    // resources
    $("#resources").innerHTML = data.resources.map(res => `
      <div class="card">
        <h4>${res.title}</h4>
        <p class="muted">${res.desc}</p>
        ${res.link ? `<p><a href="${res.link}" target="_blank" rel="noopener">Xem tài liệu</a></p>` : ""}
      </div>
    `).join("");

    // bind download plan
    $("#downloadPlan").addEventListener("click", ()=>{
      const blob = new Blob([data.deploymentPlanText], {type:"text/plain"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "deployment-plan.txt";
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      toast("Đã tải lộ trình triển khai");
    });

  } catch(err){
    console.error(err);
    $("#summaryText").textContent = "Không tải được dữ liệu. Vui lòng kiểm tra data.json";
  }
}
loadData();

/* ========== SMALL UI: startPilot action ========== */
$("#startPilot").addEventListener("click", ()=>{
  const cur = JSON.parse(localStorage.getItem("edu_current") || "null");
  if(!cur){ toast("Vui lòng đăng nhập để bắt đầu pilot"); openAuth("login"); return; }
  // simulate creating pilot record in localStorage
  const pilots = JSON.parse(localStorage.getItem("edu_pilots") || "[]");
  pilots.push({owner: cur.email, classes: 5, createdAt: new Date().toISOString()});
  localStorage.setItem("edu_pilots", JSON.stringify(pilots));
  toast("Pilot 5 lớp đã được khởi tạo (mô phỏng)");
});
