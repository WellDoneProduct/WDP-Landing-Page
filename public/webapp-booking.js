(() => {
  const $ = (id) => document.getElementById(id),
    slots = [...document.querySelectorAll("[data-slot]")],
    action = $("reschedule");
  const zoom = $("bookingZoom");
  if (zoom) {
    zoom.onclick = () => {
      const expanded = zoom.getAttribute("aria-expanded") !== "true";
      zoom.setAttribute("aria-expanded", String(expanded));
      zoom.textContent = expanded ? "전체 화면으로 돌아가기" : "예약 앱 확대하기";
      zoom.scrollIntoView({ block: "start" });
    };
  }
  let current = 14,
    choice = 16;
  const fmt = (t) => "오후 " + (t - 12) + "시";
  const rows = [
    [10, "김민서", "제품 상담", "박준호"],
    [11, "최우진", "쇼룸 투어", "김지우"],
    [13.5, "정유진", "제품 상담", "김지우"],
    [15.5, "윤서준", "쇼룸 투어", "박준호"],
    [18.5, "한지안", "방문 상담", "김지우"],
  ];
  function render(changed) {
    $("entries").innerHTML = [
      ...rows,
      [current, "이수진", "방문 상담", "김지우"],
    ]
      .sort((a, b) => a[0] - b[0])
      .map(([time, name, kind, staff]) => {
        const hit = name === "이수진";
        return (
          '<div class="bookrow ' +
          (hit ? "activeRow" + (changed ? " pulse" : "") : "") +
          '"><span>' +
          Math.floor(time) +
          (time % 1 ? ":30" : ":00") +
          "</span><span>" +
          name +
          "</span><span>" +
          kind +
          "</span><span>" +
          staff +
          '</span><span><i class="' +
          (time < 12 ? "done" : "") +
          '">' +
          (time < 12
            ? "방문 완료"
            : hit && changed
              ? "시간 변경"
              : "예약 확정") +
          "</i></span></div>"
        );
      })
      .join("");
    $("userTime").textContent = "오후 " + (current - 12) + ":00";
    slots.forEach((b) => {
      b.setAttribute("aria-pressed", +b.dataset.slot === choice);
      b.classList.toggle("now", +b.dataset.slot === current);
    });
    document.querySelector(".booking small").textContent = changed
      ? "시간 변경 완료"
      : "예약 확정";
    action.textContent = changed
      ? "✓  예약 변경 완료"
      : choice === current
        ? "현재 예약 시간입니다"
        : fmt(choice) + "로 변경";
    action.disabled = choice === current;
  }
  slots.forEach(
    (b) =>
      (b.onclick = () => {
        choice = +b.dataset.slot;
        render(false);
      }),
  );
  action.onclick = () => {
    let prev = current;
    current = choice;
    choice = current;
    render(true);
    $("demoNote").textContent =
      "예약 변경 완료 · 이수진 고객의 방문 시간이 " +
      fmt(prev) +
      "에서 " +
      fmt(current) +
      "로 변경됐습니다.";
  };
  render(false);
})();
