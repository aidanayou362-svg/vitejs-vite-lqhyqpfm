import { useState, useEffect, useRef } from “react”;

// Темы по информатике НИШ
const CS_TOPICS = [
{ id: “algo”, label: “Алгоритмы и логика” },
{ id: “prog”, label: “Программирование” },
{ id: “data”, label: “Структуры данных” },
{ id: “db”, label: “Базы данных” },
{ id: “net”, label: “Сети и интернет” },
{ id: “cyber”, label: “Кибербезопасность” },
{ id: “office”, label: “Офисные программы” },
{ id: “web”, label: “Веб-разработка” },
];

const GRADES = [“5”, “4”, “3”, “2”, “—”];
const CODE_LEVELS = [“Новичок”, “Базовый”, “Средний”, “Продвинутый”];

const STORAGE_KEY = “nis_cs_tracker_v2”;

function loadData() {
try {
const raw = localStorage.getItem(STORAGE_KEY);
return raw ? JSON.parse(raw) : { classes: [], students: [] };
} catch { return { classes: [], students: [] }; }
}
function saveData(d) {
try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {}
}

const COLORS = [”#00d4ff”,”#7c3aed”,”#10b981”,”#f59e0b”,”#ef4444”,”#8b5cf6”,”#06b6d4”,”#ec4899”];

function gradeColor(g) {
if (g === 5 || g === “5”) return “#4ade80”;
if (g === 4 || g === “4”) return “#60a5fa”;
if (g === 3 || g === “3”) return “#fbbf24”;
if (g === 2 || g === “2”) return “#f87171”;
return “#334155”;
}

export default function App() {
const [data, setData] = useState(loadData);
const [view, setView] = useState(“dashboard”);
const [selectedClass, setSelectedClass] = useState(null);
const [selectedStudent, setSelectedStudent] = useState(null);
const [aiSummary, setAiSummary] = useState(””);
const [aiLoading, setAiLoading] = useState(false);
const [newClassName, setNewClassName] = useState(””);
const [newStudentName, setNewStudentName] = useState(””);
const [toast, setToast] = useState(null);

const persist = (next) => { setData(next); saveData(next); };
const showToast = (msg, type = “success”) => {
setToast({ msg, type });
setTimeout(() => setToast(null), 2500);
};

const addClass = () => {
if (!newClassName.trim()) return;
const cls = { id: Date.now().toString(), name: newClassName.trim(), color: COLORS[data.classes.length % COLORS.length] };
persist({ …data, classes: […data.classes, cls] });
setNewClassName(””);
showToast(`Класс "${cls.name}" добавлен`);
setView(“dashboard”);
};

const addStudent = () => {
if (!newStudentName.trim() || !selectedClass) return;
const s = {
id: Date.now().toString(),
classId: selectedClass.id,
name: newStudentName.trim(),
topicGrades: {},
codeLevel: “Базовый”,
language: “”,
strengths: “”,
weaknesses: “”,
projects: “”,
behavior: “”,
notes: “”,
};
persist({ …data, students: […data.students, s] });
setNewStudentName(””);
showToast(`${s.name} добавлен(а)`);
setView(“class”);
};

const updateStudent = (updated) => {
const students = data.students.map(s => s.id === updated.id ? updated : s);
persist({ …data, students });
setSelectedStudent(updated);
};

const deleteStudent = (id) => {
if (!confirm(“Удалить ученика?”)) return;
persist({ …data, students: data.students.filter(s => s.id !== id) });
setView(“class”);
showToast(“Ученик удалён”, “error”);
};

const deleteClass = (id) => {
if (!confirm(“Удалить класс и всех учеников?”)) return;
persist({ classes: data.classes.filter(c => c.id !== id), students: data.students.filter(s => s.classId !== id) });
setView(“dashboard”);
showToast(“Класс удалён”, “error”);
};

const generateSummary = async (student) => {
setAiLoading(true);
setAiSummary(””);
const cls = data.classes.find(c => c.id === student.classId);
const topicsText = CS_TOPICS
.filter(t => student.topicGrades[t.id])
.map(t => `${t.label}: ${student.topicGrades[t.id]}`)
.join(”, “) || “оценки не выставлены”;

```
const prompt = `Ты помощник учителя информатики НИШ (Назарбаев Интеллектуальная Школа). Составь профессиональное и тёплое резюме для родительского собрания.
```

Ученик: ${student.name}
Класс: ${cls?.name || “—”}
Предмет: Информатика и ИКТ
Оценки по темам: ${topicsText}
Уровень программирования: ${student.codeLevel}
Язык программирования: ${student.language || “не указан”}
Сильные стороны: ${student.strengths || “не указаны”}
Области для улучшения: ${student.weaknesses || “не указаны”}
Проекты и работы: ${student.projects || “не указаны”}
Поведение и активность: ${student.behavior || “не указаны”}
Дополнительные заметки: ${student.notes || “нет”}

Напиши 3-4 предложения на русском языке. Начни с имени ученика. Упомяни конкретные успехи в информатике. Дай 1-2 практических совета родителям как помочь ребёнку дома. Тон тёплый и профессиональный.`;

```
try {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    })
  });
  const d = await res.json();
  setAiSummary(d.content?.map(b => b.text || "").join("") || "Ошибка генерации");
} catch {
  setAiSummary("Не удалось сгенерировать. Проверь подключение.");
}
setAiLoading(false);
```

};

const classStudents = (classId) => data.students.filter(s => s.classId === classId);

return (
<div style={S.root}>
<style>{css}</style>

```
  {toast && (
    <div style={{ ...S.toast, background: toast.type === "error" ? "#ef4444" : "#10b981" }}>
      {toast.msg}
    </div>
  )}

  <header style={S.header}>
    <div style={S.headerLeft}>
      <div style={S.logoBox}><span style={S.logoIcon}>{"</>"}</span></div>
      <div>
        <div style={S.headerTitle}>CS Tracker <span style={S.badge}>НИШ</span></div>
        <div style={S.headerSub}>Информатика · Мониторинг учеников</div>
      </div>
    </div>
    <nav style={S.nav}>
      <button style={view === "dashboard" ? S.navActive : S.navBtn} onClick={() => setView("dashboard")}>🗂 Классы</button>
      {selectedClass && (
        <button style={view === "class" ? S.navActive : S.navBtn} onClick={() => setView("class")}>{selectedClass.name}</button>
      )}
      {selectedStudent && (
        <button style={view === "student" ? S.navActive : S.navBtn} onClick={() => setView("student")}>{selectedStudent.name.split(" ")[0]}</button>
      )}
    </nav>
  </header>

  <main style={S.main}>

    {/* DASHBOARD */}
    {view === "dashboard" && (
      <div style={S.fade}>
        <div style={S.pageHeader}>
          <div>
            <h1 style={S.h1}>Мои классы</h1>
            <p style={S.sub}>{data.classes.length} кл. · {data.students.length} учеников</p>
          </div>
          <button style={S.primaryBtn} onClick={() => setView("add-class")}>+ Новый класс</button>
        </div>
        {data.classes.length === 0 && (
          <div style={S.empty}>
            <div style={S.emptyIcon}>💻</div>
            <div style={S.emptyText}>Добавь первый класс чтобы начать</div>
            <div style={{ color: "#475569", fontSize: 13, marginTop: 6 }}>10А, 9Б, 8В...</div>
          </div>
        )}
        <div style={S.classGrid}>
          {data.classes.map(cls => {
            const sts = classStudents(cls.id);
            const filled = sts.filter(s => Object.keys(s.topicGrades).length > 0).length;
            return (
              <div key={cls.id} style={S.classCard} onClick={() => { setSelectedClass(cls); setView("class"); }}>
                <div style={{ ...S.classAccent, background: cls.color }} />
                <div style={S.classCardInner}>
                  <div style={S.classCardTop}>
                    <div style={S.className}>{cls.name}</div>
                    <button style={S.delBtnSm} onClick={e => { e.stopPropagation(); deleteClass(cls.id); }}>✕</button>
                  </div>
                  <div style={S.classStats}>
                    <span style={S.statChip}>{sts.length} уч.</span>
                    {filled > 0 && <span style={{ ...S.statChip, background: "#0f2d1a", color: "#4ade80" }}>📊 {filled} заполнено</span>}
                  </div>
                  <div style={S.classPreview}>
                    {sts.slice(0, 5).map(s => (
                      <span key={s.id} style={{ ...S.avaSmall, background: cls.color + "33", color: cls.color }}>{s.name[0]}</span>
                    ))}
                    {sts.length > 5 && <span style={S.moreChip}>+{sts.length - 5}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )}

    {/* ADD CLASS */}
    {view === "add-class" && (
      <div style={S.fade}>
        <button style={S.backBtn} onClick={() => setView("dashboard")}>← Назад</button>
        <div style={S.formCard}>
          <div style={S.formIcon}>🏫</div>
          <h2 style={{ ...S.h2, textTransform: "none", letterSpacing: 0, fontSize: 18 }}>Новый класс</h2>
          <input style={S.input} placeholder="Например: 10А, 9Б, 11В..."
            value={newClassName} onChange={e => setNewClassName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addClass()} autoFocus />
          <button style={S.primaryBtn} onClick={addClass}>Создать</button>
        </div>
      </div>
    )}

    {/* CLASS VIEW */}
    {view === "class" && selectedClass && (
      <div style={S.fade}>
        <button style={S.backBtn} onClick={() => setView("dashboard")}>← Все классы</button>
        <div style={S.pageHeader}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: selectedClass.color, flexShrink: 0 }} />
              <h1 style={S.h1}>{selectedClass.name}</h1>
            </div>
            <p style={S.sub}>{classStudents(selectedClass.id).length} учеников · Информатика</p>
          </div>
          <button style={S.primaryBtn} onClick={() => setView("add-student")}>+ Добавить ученика</button>
        </div>
        {classStudents(selectedClass.id).length === 0 && (
          <div style={S.empty}><div style={S.emptyIcon}>👤</div><div style={S.emptyText}>В классе пока нет учеников</div></div>
        )}
        <div style={S.studentGrid}>
          {classStudents(selectedClass.id).map(s => {
            const tc = Object.keys(s.topicGrades).length;
            const avg = tc > 0 ? (Object.values(s.topicGrades).reduce((a, b) => a + parseInt(b), 0) / tc).toFixed(1) : null;
            return (
              <div key={s.id} style={S.studentCard} onClick={() => { setSelectedStudent(s); setAiSummary(""); setView("student"); }}>
                <div style={{ ...S.studentAva, background: selectedClass.color + "22", color: selectedClass.color }}>{s.name[0]}</div>
                <div style={S.studentInfo}>
                  <div style={S.studentName}>{s.name}</div>
                  <div style={S.studentMeta}>
                    <span style={S.levelPill}>{s.codeLevel}</span>
                    {s.language && <span style={S.langPill}>#{s.language}</span>}
                    {avg && <span style={{ fontSize: 11, color: gradeColor(Math.round(parseFloat(avg))), fontWeight: 700 }}>ср. {avg}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 3 }}>
                  {CS_TOPICS.slice(0, 5).map(t => (
                    <div key={t.id} style={{ width: 8, height: 8, borderRadius: "50%", background: s.topicGrades[t.id] ? gradeColor(parseInt(s.topicGrades[t.id])) : "#1e293b" }} />
                  ))}
                </div>
                <span style={S.arrow}>›</span>
              </div>
            );
          })}
        </div>
      </div>
    )}

    {/* ADD STUDENT */}
    {view === "add-student" && selectedClass && (
      <div style={S.fade}>
        <button style={S.backBtn} onClick={() => setView("class")}>← {selectedClass.name}</button>
        <div style={S.formCard}>
          <div style={S.formIcon}>👤</div>
          <h2 style={{ ...S.h2, textTransform: "none", letterSpacing: 0, fontSize: 18 }}>Новый ученик</h2>
          <p style={{ ...S.sub, marginBottom: 4 }}>Класс: {selectedClass.name}</p>
          <input style={S.input} placeholder="Фамилия Имя"
            value={newStudentName} onChange={e => setNewStudentName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addStudent()} autoFocus />
          <button style={S.primaryBtn} onClick={addStudent}>Добавить</button>
        </div>
      </div>
    )}

    {/* STUDENT VIEW */}
    {view === "student" && selectedStudent && (
      <StudentView
        student={selectedStudent}
        cls={data.classes.find(c => c.id === selectedStudent.classId)}
        onUpdate={updateStudent}
        onDelete={deleteStudent}
        onBack={() => setView("class")}
        aiSummary={aiSummary}
        aiLoading={aiLoading}
        onGenerate={() => generateSummary(selectedStudent)}
        onClearSummary={() => setAiSummary("")}
      />
    )}
  </main>
</div>
```

);
}

function StudentView({ student, cls, onUpdate, onDelete, onBack, aiSummary, aiLoading, onGenerate, onClearSummary }) {
const [s, setS] = useState(student);
const [copied, setCopied] = useState(false);
useEffect(() => { setS(student); }, [student.id]);

const change = (field, val) => { const next = { …s, [field]: val }; setS(next); onUpdate(next); };
const setTopicGrade = (id, grade) => {
const g = { …s.topicGrades };
if (grade === “—”) delete g[id]; else g[id] = grade;
change(“topicGrades”, g);
};
const copySummary = () => {
navigator.clipboard.writeText(aiSummary).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
};

return (
<div style={S.fade}>
<button style={S.backBtn} onClick={onBack}>← {cls?.name}</button>

```
  <div style={S.studentHeader}>
    <div style={{ ...S.bigAva, background: cls?.color + "22", color: cls?.color }}>{s.name[0]}</div>
    <div style={{ flex: 1 }}>
      <h1 style={S.h1}>{s.name}</h1>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 6 }}>
        <span style={S.levelPill}>{s.codeLevel}</span>
        {s.language && <span style={S.langPill}>#{s.language}</span>}
        <span style={{ ...S.statChip, color: "#475569" }}>{cls?.name} · Информатика</span>
      </div>
    </div>
    <button style={S.delBtnSm} onClick={() => onDelete(s.id)}>Удалить</button>
  </div>

  {/* CODING PROFILE */}
  <section style={S.section}>
    <h2 style={S.h2}>💻 Профиль программиста</h2>
    <div style={S.profileGrid}>
      <div>
        <div style={S.fieldLabel}>Уровень программирования</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {CODE_LEVELS.map(l => (
            <button key={l}
              style={{ ...S.levelBtn, ...(s.codeLevel === l ? S.levelBtnActive : {}) }}
              onClick={() => change("codeLevel", l)}>{l}</button>
          ))}
        </div>
      </div>
      <div>
        <div style={S.fieldLabel}>Язык / технология</div>
        <input style={S.input} value={s.language} onChange={e => change("language", e.target.value)}
          placeholder="Python, JavaScript, Scratch..." />
      </div>
    </div>
  </section>

  {/* TOPIC GRADES */}
  <section style={S.section}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
      <h2 style={{ ...S.h2, margin: 0 }}>📊 Темы информатики</h2>
      <span style={{ fontSize: 11, color: "#475569" }}>
        {CS_TOPICS.filter(t => s.topicGrades[t.id]).length}/{CS_TOPICS.length} заполнено
      </span>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {CS_TOPICS.map(topic => (
        <div key={topic.id} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span style={{ width: 180, fontSize: 12, color: "#64748b", flexShrink: 0 }}>{topic.label}</span>
          <div style={{ display: "flex", gap: 5 }}>
            {GRADES.map(g => (
              <button key={g} style={{
                width: 32, height: 28, border: "1px solid", borderRadius: 7,
                cursor: "pointer", fontSize: 12, fontWeight: 700, transition: "all .1s", fontFamily: "inherit",
                background: (s.topicGrades[topic.id] === g || (!s.topicGrades[topic.id] && g === "—"))
                  ? (g === "—" ? "#1e293b" : gradeColor(g)) : "transparent",
                color: (s.topicGrades[topic.id] === g || (!s.topicGrades[topic.id] && g === "—")) ? "#fff" : "#475569",
                borderColor: g === "—" ? "#334155" : gradeColor(g),
              }} onClick={() => setTopicGrade(topic.id, g)}>{g}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>

  {/* CHARACTERISTICS */}
  <section style={S.section}>
    <h2 style={S.h2}>🧠 Характеристика</h2>
    <div style={S.fieldsGrid}>
      <label style={S.label}>
        💪 Сильные стороны
        <textarea style={S.textarea} value={s.strengths} onChange={e => change("strengths", e.target.value)}
          placeholder="Хорошо пишет код, разбирается в алгоритмах, быстро учит новое..." rows={3} />
      </label>
      <label style={S.label}>
        ⚠️ Области для улучшения
        <textarea style={S.textarea} value={s.weaknesses} onChange={e => change("weaknesses", e.target.value)}
          placeholder="Нужно больше практики с отладкой, слабо с теорией..." rows={3} />
      </label>
      <label style={S.label}>
        🚀 Проекты и практические работы
        <textarea style={S.textarea} value={s.projects} onChange={e => change("projects", e.target.value)}
          placeholder="Сделал сайт на HTML, написал бота, создал игру на Python..." rows={3} />
      </label>
      <label style={S.label}>
        🎯 Активность и вовлечённость
        <textarea style={S.textarea} value={s.behavior} onChange={e => change("behavior", e.target.value)}
          placeholder="Активно участвует, задаёт хорошие вопросы, помогает другим..." rows={3} />
      </label>
    </div>
    <label style={{ ...S.label, marginTop: 12 }}>
      📝 Заметки для родительского собрания
      <textarea style={S.textarea} value={s.notes} onChange={e => change("notes", e.target.value)}
        placeholder="Личные наблюдения, ситуации которые важно обсудить..." rows={3} />
    </label>
  </section>

  {/* AI SUMMARY */}
  <section style={S.aiSection}>
    <div style={S.aiHeader}>
      <div>
        <h2 style={{ ...S.h2, color: "#e2e8f0", margin: "0 0 4px", textTransform: "none", letterSpacing: 0, fontSize: 16 }}>✨ Резюме для родителей</h2>
        <p style={{ color: "#475569", fontSize: 12, margin: 0 }}>AI составит текст для собрания с учётом успехов по информатике</p>
      </div>
      <button style={S.aiBtn} onClick={onGenerate} disabled={aiLoading}>
        {aiLoading ? <><span style={S.spinner} /> Генерирую...</> : "⚡ Сгенерировать"}
      </button>
    </div>
    {aiLoading && (
      <div style={{ padding: "16px 0" }}>
        {["анализирую оценки...", "составляю текст...", "добавляю советы..."].map((t, i) => (
          <div key={i} style={{ color: "#00d4ff", fontSize: 12, opacity: 0, animation: `blink 1.8s ease ${i * 0.6}s infinite` }}>› {t}</div>
        ))}
      </div>
    )}
    {aiSummary && !aiLoading && (
      <div style={S.aiResult}>
        <p style={S.aiText}>{aiSummary}</p>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={S.copyBtn} onClick={copySummary}>{copied ? "✓ Скопировано!" : "📋 Копировать"}</button>
          <button style={{ ...S.copyBtn, background: "transparent", color: "#475569", border: "1px solid #334155" }} onClick={onClearSummary}>Очистить</button>
        </div>
      </div>
    )}
  </section>
</div>
```

);
}

const S = {
root: { minHeight: “100vh”, background: “#080f1a”, fontFamily: “‘DM Mono’,‘Fira Code’,‘Courier New’,monospace”, color: “#e2e8f0” },
header: { display: “flex”, alignItems: “center”, justifyContent: “space-between”, padding: “14px 28px”, borderBottom: “1px solid #0d1f35”, background: “#080f1aee”, position: “sticky”, top: 0, zIndex: 100 },
headerLeft: { display: “flex”, alignItems: “center”, gap: 12 },
logoBox: { background: “linear-gradient(135deg,#00d4ff22,#7c3aed22)”, border: “1px solid #00d4ff44”, borderRadius: 10, width: 40, height: 40, display: “flex”, alignItems: “center”, justifyContent: “center” },
logoIcon: { color: “#00d4ff”, fontWeight: 700, fontSize: 13 },
headerTitle: { fontSize: 16, fontWeight: 700, color: “#f1f5f9”, letterSpacing: -0.5 },
badge: { background: “#00d4ff22”, color: “#00d4ff”, fontSize: 11, padding: “2px 7px”, borderRadius: 20, border: “1px solid #00d4ff44”, marginLeft: 6 },
headerSub: { fontSize: 11, color: “#334155”, marginTop: 2 },
nav: { display: “flex”, gap: 6 },
navBtn: { background: “transparent”, border: “1px solid #0d1f35”, color: “#475569”, padding: “5px 12px”, borderRadius: 8, cursor: “pointer”, fontSize: 12 },
navActive: { background: “#00d4ff15”, border: “1px solid #00d4ff44”, color: “#00d4ff”, padding: “5px 12px”, borderRadius: 8, cursor: “pointer”, fontSize: 12, fontWeight: 700 },
main: { maxWidth: 860, margin: “0 auto”, padding: “28px 20px” },
fade: { animation: “fadeIn .2s ease” },
pageHeader: { display: “flex”, alignItems: “flex-start”, justifyContent: “space-between”, marginBottom: 24, flexWrap: “wrap”, gap: 12 },
h1: { fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: -1, color: “#f1f5f9”, fontFamily: “‘DM Sans’,sans-serif” },
h2: { fontSize: 11, fontWeight: 700, margin: “0 0 14px”, color: “#475569”, textTransform: “uppercase”, letterSpacing: 1.5 },
sub: { color: “#475569”, margin: “4px 0 0”, fontSize: 13 },
primaryBtn: { background: “linear-gradient(135deg,#00d4ff,#0ea5e9)”, color: “#000”, border: “none”, padding: “9px 18px”, borderRadius: 9, cursor: “pointer”, fontWeight: 800, fontSize: 13 },
backBtn: { background: “transparent”, border: “none”, color: “#475569”, cursor: “pointer”, fontSize: 13, marginBottom: 18, padding: 0, fontFamily: “inherit” },
delBtnSm: { background: “transparent”, border: “1px solid #1e293b”, color: “#475569”, padding: “4px 10px”, borderRadius: 6, cursor: “pointer”, fontSize: 11, fontFamily: “inherit” },
classGrid: { display: “grid”, gridTemplateColumns: “repeat(auto-fill,minmax(200px,1fr))”, gap: 14 },
classCard: { background: “#0d1a2e”, borderRadius: 14, overflow: “hidden”, cursor: “pointer”, transition: “transform .15s,box-shadow .15s”, border: “1px solid #0d1f35” },
classAccent: { height: 3 },
classCardInner: { padding: 18 },
classCardTop: { display: “flex”, alignItems: “center”, justifyContent: “space-between”, marginBottom: 10 },
className: { fontWeight: 800, fontSize: 18, color: “#f1f5f9”, fontFamily: “‘DM Sans’,sans-serif” },
classStats: { display: “flex”, gap: 6, marginBottom: 12, flexWrap: “wrap” },
statChip: { background: “#0f172a”, color: “#64748b”, padding: “2px 8px”, borderRadius: 20, fontSize: 11, border: “1px solid #1e293b” },
classPreview: { display: “flex”, gap: 5 },
avaSmall: { width: 26, height: 26, borderRadius: “50%”, display: “flex”, alignItems: “center”, justifyContent: “center”, fontWeight: 700, fontSize: 12 },
moreChip: { background: “#1e293b”, color: “#64748b”, padding: “0 7px”, borderRadius: 20, fontSize: 11, display: “flex”, alignItems: “center” },
empty: { textAlign: “center”, padding: “60px 20px” },
emptyIcon: { fontSize: 44, marginBottom: 10 },
emptyText: { color: “#475569”, fontSize: 15 },
formCard: { background: “#0d1a2e”, borderRadius: 16, padding: 28, maxWidth: 420, display: “flex”, flexDirection: “column”, gap: 14, border: “1px solid #0d1f35” },
formIcon: { fontSize: 32 },
input: { background: “#080f1a”, border: “1px solid #1e293b”, color: “#f1f5f9”, padding: “10px 14px”, borderRadius: 9, fontSize: 13, outline: “none”, width: “100%”, boxSizing: “border-box”, fontFamily: “inherit” },
studentGrid: { display: “flex”, flexDirection: “column”, gap: 8 },
studentCard: { background: “#0d1a2e”, borderRadius: 11, padding: “12px 16px”, display: “flex”, alignItems: “center”, gap: 12, cursor: “pointer”, transition: “background .12s”, border: “1px solid #0d1f35” },
studentAva: { width: 38, height: 38, borderRadius: “50%”, display: “flex”, alignItems: “center”, justifyContent: “center”, fontWeight: 800, fontSize: 16, flexShrink: 0, fontFamily: “‘DM Sans’,sans-serif” },
studentInfo: { flex: 1 },
studentName: { fontWeight: 700, fontSize: 14, color: “#e2e8f0”, fontFamily: “‘DM Sans’,sans-serif” },
studentMeta: { display: “flex”, gap: 5, flexWrap: “wrap”, marginTop: 4 },
levelPill: { background: “#0f172a”, border: “1px solid #1e293b”, color: “#60a5fa”, padding: “1px 7px”, borderRadius: 20, fontSize: 10 },
langPill: { background: “#0f2d1a”, color: “#4ade80”, padding: “1px 7px”, borderRadius: 20, fontSize: 10 },
arrow: { color: “#1e293b”, fontSize: 20 },
studentHeader: { display: “flex”, alignItems: “center”, gap: 16, marginBottom: 22, flexWrap: “wrap” },
bigAva: { width: 52, height: 52, borderRadius: “50%”, display: “flex”, alignItems: “center”, justifyContent: “center”, fontWeight: 800, fontSize: 22, flexShrink: 0, fontFamily: “‘DM Sans’,sans-serif” },
section: { background: “#0d1a2e”, borderRadius: 14, padding: 20, marginBottom: 14, border: “1px solid #0d1f35” },
profileGrid: { display: “grid”, gridTemplateColumns: “1fr 1fr”, gap: 16 },
fieldLabel: { fontSize: 11, color: “#475569”, textTransform: “uppercase”, letterSpacing: 1, marginBottom: 8 },
levelBtn: { background: “transparent”, border: “1px solid #1e293b”, color: “#475569”, padding: “5px 10px”, borderRadius: 8, cursor: “pointer”, fontSize: 12, fontFamily: “inherit” },
levelBtnActive: { background: “#1e3a5f”, border: “1px solid #60a5fa”, color: “#60a5fa” },
fieldsGrid: { display: “grid”, gridTemplateColumns: “1fr 1fr”, gap: 14 },
label: { display: “flex”, flexDirection: “column”, gap: 7, fontSize: 11, color: “#475569”, textTransform: “uppercase”, letterSpacing: 0.8, fontWeight: 600 },
textarea: { background: “#080f1a”, border: “1px solid #1e293b”, color: “#e2e8f0”, padding: “9px 11px”, borderRadius: 9, fontSize: 13, outline: “none”, resize: “vertical”, fontFamily: “‘DM Sans’,‘Segoe UI’,sans-serif”, lineHeight: 1.6, textTransform: “none” },
aiSection: { background: “linear-gradient(135deg,#0d1a2e,#0a1628)”, borderRadius: 14, padding: 22, marginBottom: 32, border: “1px solid #00d4ff22” },
aiHeader: { display: “flex”, alignItems: “flex-start”, justifyContent: “space-between”, marginBottom: 16, gap: 12, flexWrap: “wrap” },
aiBtn: { background: “linear-gradient(135deg,#00d4ff,#7c3aed)”, color: “#fff”, border: “none”, padding: “9px 18px”, borderRadius: 9, cursor: “pointer”, fontWeight: 700, fontSize: 13, display: “flex”, alignItems: “center”, gap: 7, fontFamily: “inherit”, flexShrink: 0 },
aiResult: { background: “#080f1a”, borderRadius: 10, padding: 18, border: “1px solid #1e293b” },
aiText: { color: “#cbd5e1”, lineHeight: 1.8, fontSize: 14, margin: “0 0 14px”, fontFamily: “‘DM Sans’,sans-serif” },
copyBtn: { background: “#00d4ff”, color: “#000”, border: “none”, padding: “7px 16px”, borderRadius: 8, cursor: “pointer”, fontWeight: 700, fontSize: 12, fontFamily: “inherit” },
toast: { position: “fixed”, top: 16, right: 16, color: “#fff”, padding: “10px 18px”, borderRadius: 9, fontWeight: 700, fontSize: 13, zIndex: 999, boxShadow: “0 4px 20px #0008”, animation: “fadeIn .2s ease” },
spinner: { display: “inline-block”, width: 13, height: 13, border: “2px solid #ffffff44”, borderTopColor: “#fff”, borderRadius: “50%”, animation: “spin 0.6s linear infinite” },
};

const css = `
@import url(‘https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap’);

- { box-sizing: border-box; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes blink { 0%,100%{opacity:0} 40%,60%{opacity:1} }
  button:disabled { opacity:.5; cursor:not-allowed; }
  @media(max-width:600px){
  [data-grid=“fields”]{grid-template-columns:1fr!important}
  [data-grid=“profile”]{grid-template-columns:1fr!important}
  }
  `;