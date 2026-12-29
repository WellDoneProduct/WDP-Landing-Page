(() => {
  const form = document.getElementById("contactForm"),
    group = form.elements.namedItem("projectType"),
    field = form.querySelector("#project");
  function sync() {
    const k = group.value;
    field.placeholder =
      k === "개선·연동"
        ? "예) 기존 ERP에서 주문을 불러와 거래처별 수수료를 정산하고 싶습니다."
        : "예) 영업팀이 받은 주문을 물류팀에서 다시 입력하고 있습니다.";
  }
  form
    .querySelectorAll('[name="projectType"]')
    .forEach((r) => r.addEventListener("change", sync));
  document.querySelectorAll("[data-kind]").forEach((a) =>
    a.addEventListener(
      "click",
      () => {
        group.value = a.dataset.kind;
        sync();
      },
      true,
    ),
  );
  document.querySelectorAll(".picked a").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document
        .querySelector(a.hash)
        .scrollIntoView({ block: "start", behavior: "instant" });
    }),
  );
  const list = document.getElementById("pickedList"),
    checks = [...document.querySelectorAll(".choices input")];
  const choicesAI = [...document.querySelectorAll("#ai-options input")],
    mirrors = [...document.querySelectorAll("[data-ai]")],
    tabsAI = [...document.querySelectorAll(".ais-menu button")];
  tabsAI.forEach(
    (tab, n) =>
      (tab.onclick = () =>
        tabsAI.forEach((t, i) => {
          t.setAttribute("aria-pressed", String(n === i));
          document.getElementById("ais-" + i).hidden = n !== i;
        })),
  );
  mirrors.forEach(
    (el, i) =>
      (el.onchange = () => {
        choicesAI[i].checked = el.checked;
        render();
      }),
  );
  let qty = 100;
  document.querySelectorAll("[data-delta]").forEach(
    (btn) =>
      (btn.onclick = () => {
        qty = Math.max(10, qty + Number(btn.dataset.delta));
        document.querySelector("#ais-qty").textContent = qty + "개";
        document.querySelector("#ais-total").textContent =
          (qty * 2000).toLocaleString("ko-KR") + "원";
        document.querySelector('[data-delta="-10"]').disabled = qty === 10;
      }),
  );
  function render() {
    mirrors.forEach((el, i) => (el.checked = choicesAI[i].checked));
    const active = checks.filter((el) => el.checked);
    list.replaceChildren();
    document.querySelector(".dock").textContent = active.length
      ? "선택한 기능으로 상담받기 (" + active.length + ")　→"
      : "개발 범위·비용 상담받기　→";
    document.querySelector(".pickbar a").textContent = active.length
      ? "선택한 기능으로 상담받기"
      : "개발 범위·비용 상담받기";
    document.getElementById("status").textContent = active.length
      ? "기능 " + active.length + "개 선택"
      : "선택한 기능 없음";
    if (!active.length)
      list.textContent = "미정 · 상담에서 함께 정할 수 있습니다.";
    active.forEach((el, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = el.value + " ×";
      b.setAttribute("aria-label", el.value + " 선택 해제");
      b.onclick = () => {
        el.checked = false;
        render();
        (
          list.children[i] ||
          list.lastElementChild ||
          form.querySelector(".picked a")
        ).focus({ preventScroll: true });
      };
      list.append(b);
    });
  }
  checks.forEach((el) => el.addEventListener("change", render));
  sync();
  render();
})();
