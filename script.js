let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let chart;

// Notification permission
if (Notification.permission !== "granted") {
    Notification.requestPermission();
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
    const title = document.getElementById("taskTitle").value.trim();
    const priority = document.getElementById("taskPriority").value;
    const date = document.getElementById("taskDate").value;

    if (!title || !date) return alert("Fill all fields");

    tasks.push({
        id: Date.now(),
        title,
        priority,
        date,
        completed:false,
        notified:false,
        preNotified:false
    });

    saveTasks();
    renderTasks();
}

function renderTasks() {
    const list = document.getElementById("taskList");
    list.innerHTML="";
    const now = new Date();

    tasks.filter(task=>{
        if(currentFilter==="today")
            return new Date(task.date).toDateString()===now.toDateString();
        if(currentFilter==="pending") return !task.completed;
        if(currentFilter==="completed") return task.completed;
        return true;
    }).forEach(task=>{
        const li=document.createElement("li");
        const taskDate=new Date(task.date);
        if(taskDate<now && !task.completed) li.classList.add("overdue");
        li.classList.add(`priority-${task.priority}`);
        if(task.completed) li.classList.add("completed");

        li.innerHTML=`
            <input type="checkbox" ${task.completed?"checked":""}
            onchange="toggleComplete(${task.id})">
            <div>
                <strong>${task.title}</strong><br>
                Due: ${taskDate.toLocaleString()}<br>
                ${getCountdown(taskDate)}
            </div>
            <div>
                <button onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });

    updateDashboard();
}

function getCountdown(date){
    const diff=date-new Date();
    if(diff<=0) return "⚠ Overdue";
    const h=Math.floor(diff/(1000*60*60));
    const m=Math.floor((diff/(1000*60))%60);
    return `⏳ ${h}h ${m}m left`;
}

function toggleComplete(id){
    tasks=tasks.map(t=>t.id===id?{...t,completed:!t.completed}:t);
    saveTasks();
    renderTasks();
}

function deleteTask(id){
    tasks=tasks.filter(t=>t.id!==id);
    saveTasks();
    renderTasks();
}

function filterTasks(filter){
    currentFilter=filter;
    renderTasks();
}

// Dashboard
function updateDashboard(){
    const total=tasks.length;
    const completed=tasks.filter(t=>t.completed).length;
    const pending=tasks.filter(t=>!t.completed).length;
    const overdue=tasks.filter(t=>!t.completed && new Date(t.date)<new Date()).length;

    document.getElementById("totalTasks").innerText=total;
    document.getElementById("completedTasks").innerText=completed;
    document.getElementById("pendingTasks").innerText=pending;
    document.getElementById("overdueTasks").innerText=overdue;

    updateChart(completed,pending,overdue);
}

// Chart
function updateChart(completed,pending,overdue){
    if(chart) chart.destroy();
    const ctx=document.getElementById("taskChart");
    chart=new Chart(ctx,{
        type:"doughnut",
        data:{
            labels:["Completed","Pending","Overdue"],
            datasets:[{
                data:[completed,pending,overdue],
                backgroundColor:["green","orange","red"]
            }]
        }
    });
}

// Notifications
setInterval(()=>{
    const now=new Date();
    tasks.forEach(task=>{
        if(task.completed) return;
        const diff=new Date(task.date)-now;

        if(diff<=86400000 && diff>0 && !task.preNotified){
            new Notification("Reminder: 1 Day Left",{body:task.title});
            task.preNotified=true;
        }

        if(diff<=0 && !task.notified){
            new Notification("Task Due!",{body:task.title});
            task.notified=true;
        }
    });
    saveTasks();
},60000);

// Dark Mode
const toggle=document.getElementById("themeToggle");

function loadTheme(){
    if(localStorage.getItem("theme")==="dark"){
        document.body.classList.add("dark");
        toggle.innerText="☀ Light Mode";
    }
}

toggle.onclick=function(){
    document.body.classList.toggle("dark");
    if(document.body.classList.contains("dark")){
        localStorage.setItem("theme","dark");
        toggle.innerText="☀ Light Mode";
    }else{
        localStorage.setItem("theme","light");
        toggle.innerText="🌙 Dark Mode";
    }
};

loadTheme();
renderTasks();