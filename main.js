
      document.addEventListener("DOMContentLoaded", function () {
        // العناصر الرئيسية
        const taskInput = document.getElementById("task-input");
        const daySelect = document.getElementById("day-select");
        const addBtn = document.getElementById("add-btn");
        const daysContainer = document.getElementById("days-container");
        const totalTasksSpan = document.getElementById("total-tasks");
        const completedTasksSpan = document.getElementById("completed-tasks");
        const filterBtns = document.querySelectorAll(".filter-btn");
        const sortBtns = document.querySelectorAll(".sort-btn");
        const notification = document.getElementById("notification");
        const prevWeekBtn = document.getElementById("prev-week");
        const nextWeekBtn = document.getElementById("next-week");
        const currentWeekSpan = document.getElementById("current-week");

        // حالة التطبيق
        let currentFilter = "all";
        let currentSort = "newest";
        let currentWeekOffset = 0; // للأسبوع الحالي
        let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

        // أيام الأسبوع
        const daysOfWeek = [
          { id: "saturday", name: "السبت", tasks: [] },
          { id: "sunday", name: "الأحد", tasks: [] },
          { id: "monday", name: "الاثنين", tasks: [] },
          { id: "tuesday", name: "الثلاثاء", tasks: [] },
          { id: "wednesday", name: "الأربعاء", tasks: [] },
          { id: "thursday", name: "الخميس", tasks: [] },
          { id: "friday", name: "الجمعة", tasks: [] },
        ];

        // تهيئة التطبيق
        function init() {
          updateWeekTitle();
          organizeTasksByDay();
          renderDays();
          updateStats();

          // إضافة event listeners
          addBtn.addEventListener("click", addTask);
          taskInput.addEventListener("keypress", function (e) {
            if (e.key === "Enter") addTask();
          });

          filterBtns.forEach((btn) => {
            btn.addEventListener("click", function () {
              filterBtns.forEach((b) => b.classList.remove("active"));
              this.classList.add("active");
              currentFilter = this.dataset.filter;
              renderDays();
            });
          });

          sortBtns.forEach((btn) => {
            btn.addEventListener("click", function () {
              sortBtns.forEach((b) => b.classList.remove("active"));
              this.classList.add("active");
              currentSort = this.dataset.sort;
              renderDays();
            });
          });

          prevWeekBtn.addEventListener("click", () => changeWeek(-1));
          nextWeekBtn.addEventListener("click", () => changeWeek(1));
        }

        // تحديث عنوان الأسبوع
        function updateWeekTitle() {
          const today = new Date();
          const startDate = new Date(today);
          startDate.setDate(
            today.getDate() - today.getDay() + currentWeekOffset * 7
          );

          const endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 6);

          const options = { day: "numeric", month: "numeric" };
          currentWeekSpan.textContent = `أسبوع ${startDate.toLocaleDateString(
            "ar-EG",
            options
          )} - ${endDate.toLocaleDateString("ar-EG", options)}`;
        }

        // تغيير الأسبوع
        function changeWeek(offset) {
          currentWeekOffset += offset;
          updateWeekTitle();
          organizeTasksByDay();
          renderDays();
        }

        // تنظيم المهام حسب اليوم
        function organizeTasksByDay() {
          // إعادة تهيئة المهام لكل يوم
          daysOfWeek.forEach((day) => {
            day.tasks = [];
          });

          // توزيع المهام على الأيام
          tasks.forEach((task) => {
            const day = daysOfWeek.find((d) => d.id === task.day);
            if (day) {
              day.tasks.push(task);
            }
          });
        }

        // إضافة مهمة جديدة
        function addTask() {
          const taskText = taskInput.value.trim();
          const selectedDay = daySelect.value;

          if (taskText === "") return;

          const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            day: selectedDay,
            date: new Date().toLocaleDateString("ar-EG"),
            priority: "medium",
          };

          tasks.push(newTask);
          saveTasks();
          organizeTasksByDay();
          renderDays();
          updateStats();
          showNotification("تم إضافة المهمة بنجاح!");

          taskInput.value = "";
          taskInput.focus();
        }

        // عرض الأيام والمهام
        function renderDays() {
          daysContainer.innerHTML = "";

          daysOfWeek.forEach((day) => {
            const dayElement = document.createElement("div");
            dayElement.className = "day-card";

            let dayTasks = day.tasks;

            // تطبيق التصفية
            if (currentFilter === "active") {
              dayTasks = day.tasks.filter((task) => !task.completed);
            } else if (currentFilter === "completed") {
              dayTasks = day.tasks.filter((task) => task.completed);
            }

            // تطبيق الترتيب
            if (currentSort === "newest") {
              dayTasks.sort((a, b) => b.id - a.id);
            } else if (currentSort === "oldest") {
              dayTasks.sort((a, b) => a.id - b.id);
            }

            dayElement.innerHTML = `
                        <div class="day-header">${day.name}</div>
                        <div class="day-content">
                            ${
                              dayTasks.length > 0
                                ? dayTasks
                                    .map(
                                      (task) => `
                                    <div class="task-item ${
                                      task.completed ? "completed" : ""
                                    }">
                                        <input type="checkbox" class="task-checkbox" ${
                                          task.completed ? "checked" : ""
                                        }>
                                        <div style="flex: 1;">
                                            <div class="task-text">${
                                              task.text
                                            }</div>
                                            <div class="task-date">
                                                <i class="far fa-calendar"></i> ${
                                                  task.date
                                                }
                                            </div>
                                        </div>
                                        <div class="task-actions">
                                            <button class="task-btn edit-btn"><i class="fas fa-edit"></i></button>
                                            <button class="task-btn delete-btn"><i class="fas fa-trash"></i></button>
                                        </div>
                                    </div>
                                `
                                    )
                                    .join("")
                                : `<div class="empty-state">
                                    <i class="fas fa-inbox"></i>
                                    <p>لا توجد مهام لهذا اليوم</p>
                                </div>`
                            }
                        </div>
                    `;

            daysContainer.appendChild(dayElement);

            // إضافة event listeners للمهام
            const taskItems = dayElement.querySelectorAll(".task-item");
            taskItems.forEach((item, index) => {
              const task = dayTasks[index];
              if (!task) return;

              const checkbox = item.querySelector(".task-checkbox");
              const deleteBtn = item.querySelector(".delete-btn");
              const editBtn = item.querySelector(".edit-btn");

              checkbox.addEventListener("change", () => toggleTask(task.id));
              deleteBtn.addEventListener("click", () => deleteTask(task.id));
              editBtn.addEventListener("click", () => editTask(task.id));
            });
          });
        }

        // تبديل حالة المهمة
        function toggleTask(id) {
          tasks = tasks.map((task) => {
            if (task.id === id) {
              return { ...task, completed: !task.completed };
            }
            return task;
          });

          saveTasks();
          organizeTasksByDay();
          renderDays();
          updateStats();
          showNotification("تم تحديث حالة المهمة!");
        }

        // حذف المهمة
        function deleteTask(id) {
          if (confirm("هل أنت متأكد من أنك تريد حذف هذه المهمة؟")) {
            tasks = tasks.filter((task) => task.id !== id);
            saveTasks();
            organizeTasksByDay();
            renderDays();
            updateStats();
            showNotification("تم حذف المهمة!");
          }
        }

        // تعديل المهمة
        function editTask(id) {
          const task = tasks.find((t) => t.id === id);
          if (!task) return;

          const newText = prompt("عدل نص المهمة:", task.text);
          if (newText !== null && newText.trim() !== "") {
            tasks = tasks.map((t) => {
              if (t.id === id) {
                return { ...t, text: newText.trim() };
              }
              return t;
            });

            saveTasks();
            organizeTasksByDay();
            renderDays();
            showNotification("تم تعديل المهمة بنجاح!");
          }
        }

        // حفظ المهام في localStorage
        function saveTasks() {
          localStorage.setItem("tasks", JSON.stringify(tasks));
        }

        // تحديث الإحصائيات
        function updateStats() {
          const total = tasks.length;
          const completed = tasks.filter((task) => task.completed).length;

          totalTasksSpan.textContent = total;
          completedTasksSpan.textContent = completed;
        }

        // عرض الإشعار
        function showNotification(message) {
          notification.querySelector("span").textContent = message;
          notification.classList.add("show");

          setTimeout(() => {
            notification.classList.remove("show");
          }, 3000);
        }

        // بدء التطبيق
        init();
      });
      if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
