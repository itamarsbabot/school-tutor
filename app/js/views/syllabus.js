import { h, toast } from "../render.js";
import { gx } from "../gender.js";
import { store } from "../store.js";
import { SYLLABUS } from "../curriculum.js";
import { openChatWith } from "./chat.js";

const STATES = [
  ["", "○ עוד לא"],
  ["learning", "📖 לומדים עכשיו"],
  ["done", "✓ למדנו"],
];

import { SITE } from "../config.js";

const gradeLabel = (u) => (u.grades && u.grades.length > 1 ? `כיתות ${u.grades[0]}׳–${u.grades.at(-1)}׳` : `כיתה ${u.grade}׳`);

export function syllabusView() {
  const subject = store.subject;
  const s = SYLLABUS[subject];

  const stateBtn = (t) => {
    const b = h("button", { type: "button", class: "state-btn" });
    const sync = () => {
      const st = store.topicState(t.id);
      b.textContent = STATES.find(([k]) => k === st)[1];
      b.dataset.state = st;
    };
    b.addEventListener("click", () => {
      const i = STATES.findIndex(([k]) => k === store.topicState(t.id));
      store.setTopicState(t.id, STATES[(i + 1) % STATES.length][0]);
      sync();
    });
    sync();
    return b;
  };

  const grades = [...new Set(s.units.map((u) => u.grade))];
  const el = h("section", { class: "syllabus" },
    h("div", { class: "view-head" }, h("h2", {}, "הסילבוס ", h("span", { class: "muted" }, `· ${s.full}`))),
    h("p", { class: "muted" },
      gx(`סמני מה כבר למדתם ומה לומדים עכשיו. המורה, התרגולים והמבחנים ישתמשו רק בנושאים המסומנים (אם לא סימנת כלום – בנושאי הכיתה שבהגדרות).`)),
    ...grades.map((g) => h("div", { class: "grade-block" },
      h("h3", { class: "grade-title" }, gradeLabel(s.units.find((u) => u.grade === g))),
      ...s.units.filter((u) => u.grade === g).map((u) => h("details", { class: "unit", open: (u.grades || [u.grade]).includes(store.settings.grade || SITE.defaultGrade) },
        h("summary", {}, h("b", {}, u.title), h("span", { class: "muted small" }, ` · ${u.topics.length} נושאים`)),
        h("div", { class: "row small-row" },
          h("button", { class: "btn small ghost", onclick: (e) => {
            for (const t of u.topics) store.setTopicState(t.id, "done");
            e.target.closest("details").querySelectorAll(".state-btn").forEach((b) => { b.textContent = STATES[2][1]; b.dataset.state = "done"; });
            toast("כל היחידה סומנה כנלמדה");
          } }, gx("סמני הכל כנלמד"))),
        ...u.topics.map((t) => h("div", { class: "topic" },
          h("div", { class: "topic-main" },
            h("b", {}, t.name),
            h("ul", { class: "subs" }, ...t.subs.map((x) => h("li", {}, x)))),
          h("div", { class: "topic-actions" },
            stateBtn(t),
            h("button", { class: "btn small ghost", onclick: () => openChatWith("tutor", `אני רוצה ללמוד את הנושא: ${t.name} (${t.subs.join(", ")}). תתחילי מהבסיס ותבני לי הבנה עמוקה.`) }, "🎓 ללמוד"),
            h("a", { class: "btn small ghost", href: `#/practice?topic=${encodeURIComponent(t.name)}` }, "🎯 לתרגל")))))))),
    h("hr"),
    h("p", { class: "muted small" }, "הסדר בכל בית ספר יכול להיות שונה – הכי מדויק לסמן לפי פריסת החומר שהמורה נתן/ה."),
  );
  return { el };
}
