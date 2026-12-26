const get = (selector) => document.querySelector(selector);
const copy = get("#copy");
const save = get("#save");
const modal = get("dialog");
const input = get("input");
let timer;

function notify(message) {
  clearTimeout(timer);
  get("output").textContent = message;
  timer = setTimeout(() => (get("output").textContent = ""), 2500);
}

function resize(delta) {
  const current = parseFloat(getComputedStyle(copy).fontSize);
  copy.style.fontSize = Math.min(24, Math.max(14, current + delta)) + "px";
}
get("#minus").onclick = () => resize(-1);
get("#plus").onclick = () => resize(1);

try {
  save.setAttribute("aria-pressed", localStorage.getItem("pulse-story") === "true");
} catch {
  /* 저장소가 차단되면 현재 탭에서만 표시 */
}
save.onclick = () => {
  const active = save.getAttribute("aria-pressed") !== "true";
  save.setAttribute("aria-pressed", active);
  try {
    localStorage.setItem("pulse-story", String(active));
  } catch {}
  notify(active ? "기사를 스크랩했습니다." : "스크랩을 취소했습니다.");
};

function openDialog(title, text, type) {
  get("dialog h2").textContent = title;
  get("dialog p").textContent = text;
  input.type = type;
  input.value = "";
  input.setAttribute("aria-label", title);
  input.placeholder = type === "email" ? "name@example.com" : "검색어 입력";
  modal.showModal();
  input.focus();
}
get("#close").onclick = () => modal.close();
get("#search").onclick = () => openDialog("기사 검색", "현재 기사에서 찾을 단어를 입력하세요.", "search");
document.querySelectorAll(".subscribe").forEach((button) => {
  button.onclick = () =>
    openDialog("뉴스레터 구독", "실습 화면입니다. 이메일은 저장하거나 전송하지 않습니다.", "email");
});
get("form").onsubmit = (event) => {
  event.preventDefault();
  if (input.type === "email") {
    modal.close();
    input.value = "";
    notify("구독 신청 체험을 완료했습니다.");
    return;
  }
  const word = input.value.trim().toLowerCase();
  const target = [...document.querySelectorAll("h1, .subtitle, #copy > *")].find(
    (el) => word && el.textContent.toLowerCase().includes(word),
  );
  if (!target) {
    get("dialog p").textContent = "일치하는 내용이 없습니다.";
    return;
  }
  modal.close();
  target.scrollIntoView({ block: "center" });
  target.animate([{ backgroundColor: "#b3f6d8" }, {}], 1800);
};

get("#share").onclick = async () => {
  if (location.protocol === "file:") {
    notify("웹에 게시하면 주소를 공유할 수 있습니다.");
    return;
  }
  try {
    await navigator.clipboard.writeText(location.href);
    notify("기사 주소를 복사했습니다.");
  } catch {
    prompt("아래 주소를 복사하세요.", location.href);
  }
};
