// --- ส่วนการตั้งค่า Firebase (เอามาจาก Firebase Console ของคุณ) ---
const firebaseConfig = {
  apiKey: "AIzaSyBmw2-Kqtp0qVhyNRwDt1EOphg4bU5bFNE",
  authDomain: "HomeWork.firebaseapp.com",
  databaseURL: "https://homework-71b5a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "homework-71b5a",
  storageBucket: "homework-71b5a.firebasestorage.app",
  messagingSenderId: "838563468752",
  appId: "1:838563468752:web:add00c3442af41601d55d5",
  measurementId: "G-NFKHFHF6G6"
};

// เริ่มต้น Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

const form = document.getElementById('homework-form');
const container = document.getElementById('task-container');
const datalist = document.getElementById('subject-list-options');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const editIdInput = document.getElementById('edit-id');

let tasks = [];
let subjects = [];

// 1. ฟังการเปลี่ยนแปลงจาก Firebase (Real-time Sync)
db.ref('homework_tasks').on('value', (snapshot) => {
    const data = snapshot.val();
    tasks = [];
    if (data) {
        // แปลง Object จาก Firebase เป็น Array
        for (let id in data) {
            tasks.push({ id, ...data[id] });
        }
    }
    renderTasks();
    updateSubjectList();
});

// 2. บันทึกหรือแก้ไขข้อมูล
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const subjectValue = document.getElementById('subject-input').value.trim();
    const taskValue = document.getElementById('task-input').value.trim();
    const dateValue = document.getElementById('date-input').value;
    const editId = editIdInput.value;

    const taskData = {
        subject: subjectValue,
        text: taskValue,
        deadline: dateValue,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
    };

    if (editId) {
        // แก้ไขงานเดิม
        db.ref('homework_tasks/' + editId).update(taskData);
    } else {
        // เพิ่มงานใหม่
        db.ref('homework_tasks').push(taskData);
    }

    resetForm();
});

// 3. ลบงาน
function deleteTask(id) {
    if (confirm) {
        db.ref('homework_tasks/' + id).remove();
    }
}

// 4. เตรียมข้อมูลสำหรับแก้ไข
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        document.getElementById('subject-input').value = task.subject;
        document.getElementById('task-input').value = task.text;
        document.getElementById('date-input').value = task.deadline;
        editIdInput.value = id;
        
        submitBtn.innerText = "ยืนยันการแก้ไข";
        submitBtn.style.background = "#10b981";
        cancelBtn.style.display = "block";
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function updateSubjectList() {
    // ดึงวิชาที่มีอยู่ในงานปัจจุบันมาแสดงใน Datalist
    const currentSubjects = [...new Set(tasks.map(t => t.subject))];
    const allSubjects = [...new Set([...subjects, ...currentSubjects])];
    datalist.innerHTML = allSubjects.map(s => `<option value="${s}">`).join('');
}

function renderTasks() {
    container.innerHTML = '';
    if (tasks.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#94a3b8; padding:20px;">งานหมดละค้าบ </p>';
        return;
    }

    const grouped = tasks.reduce((acc, task) => {
        if (!acc[task.subject]) acc[task.subject] = [];
        acc[task.subject].push(task);
        return acc;
    }, {});

    for (const subject in grouped) {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'subject-group';
        
        const tasksHTML = grouped[subject].map(task => `
            <div class="task-item">
                <div class="task-info">
                    <strong>${task.text}</strong>
                    <small>📅 ส่ง: ${task.deadline}</small>
                </div>
                <div class="action-btns">
                    <button class="edit-btn" onclick="editTask('${task.id}')">แก้ไข</button>
                    <button class="delete-btn" onclick="deleteTask('${task.id}')">ลบ</button>
                </div>
            </div>
        `).join('');

        groupDiv.innerHTML = `<div class="subject-header">📚 ${subject}</div><div>${tasksHTML}</div>`;
        container.appendChild(groupDiv);
    }
}

function resetForm() {
    form.reset();
    editIdInput.value = "";
    submitBtn.innerText = "บันทึกข้อมูล";
    submitBtn.style.background = "#6366f1";
    cancelBtn.style.display = "none";
}

cancelBtn.addEventListener('click', resetForm);

const toggleBtn = document.getElementById("theme-toggle");

// โหลดค่าที่เคยเลือก
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

// กดสลับ
toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
        toggleBtn.textContent = "☀️";
    } else {
        localStorage.setItem("theme", "light");
        toggleBtn.textContent = "🌙";
    }
});
if (document.body.classList.contains("dark")) {
    toggleBtn.textContent = "☀️";
    toggleBtn.style.background = "white";
} else {
    toggleBtn.textContent = "🌙";
    toggleBtn.style.background = "#0f172a";
}