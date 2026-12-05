// ===== Step 2: Student class with encapsulation =====
class Student {
  #name;
  #grades = [];
  #attendance;

  constructor(name, g1, g2, g3, attendance) {
    this.name = name;
    this.grades = [g1, g2, g3];
    this.attendance = attendance;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("الرجاء إدخال اسم الطالب.");
    }
    this.#name = value.trim();
  }

  get grades() { return [...this.#grades]; }
  // Security guard: validates every grade
  set grades(list) {
    list.forEach((v) => Student.#validate(v, "الدرجة"));
    this.#grades = list.map(Number);
  }

  get attendance() { return this.#attendance; }
  set attendance(value) {
    Student.#validate(value, "نسبة الحضور");
    this.#attendance = Number(value);
  }

  get average() {
    return this.#grades.reduce((a, b) => a + b, 0) / this.#grades.length;
  }

  static #validate(value, label) {
    if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
      throw new Error(`${label} لا يمكن أن تكون فارغة، أدخل رقماً صحيحاً.`);
    }
    const n = Number(value);
    if (n < 0 || n > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
    }
  }
}

// ===== Step 3: DOM & Try/Catch =====
const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1 = document.getElementById("grade1");
const grade2 = document.getElementById("grade2");
const grade3 = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

const escapeHTML = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1.value,
      grade2.value,
      grade3.value,
      attendanceInput.value
    );
    studentsList.push(student);

    const div = document.createElement("div");
    div.className = "item";
    div.textContent = `✅ ${student.name}`;
    studentsBox.appendChild(div);

    [nameInput, grade1, grade2, grade3, attendanceInput].forEach((i) => (i.value = ""));
    errorBox.textContent = "";
  } catch (error) {
    errorBox.textContent = error.message; // shown on screen, not console
  }
};

// ===== Step 4: Mercy committee (Filter / Map / Reduce) =====
mercyBtn.onclick = function () {
  // Filter: students with average between 40 and 49
  const struggling = studentsList.filter((s) => s.average >= 40 && s.average <= 49);

  // Map: add 5 mercy points to each average
  const adjusted = struggling.map((s) => ({ name: s.name, newAvg: s.average + 5 }));

  // Reduce: sum the new averages, then divide by count (guard against zero)
  const total = adjusted.reduce((sum, s) => sum + s.newAvg, 0);
  const overall = adjusted.length > 0 ? total / adjusted.length : 0;

  // Template literals for HTML output
  reportBox.innerHTML = `
    <p><strong>عدد الطلاب المتعثرين:</strong> ${adjusted.length}</p>
    <ul>
      ${adjusted.map((s) => `<li>${escapeHTML(s.name)} — المتوسط بعد الرأفة: ${s.newAvg.toFixed(2)}</li>`).join("")}
    </ul>
    <p><strong>المتوسط العام بعد الرأفة:</strong> ${overall.toFixed(2)}</p>
  `;
};
