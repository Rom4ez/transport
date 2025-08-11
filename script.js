let userMode = 'read'; // 'read' или 'edit'
const ADMIN_PASSWORD = '987654321';

document.addEventListener('DOMContentLoaded', () => {
    // Показываем секцию авторизации при загрузке
    document.getElementById('authSection').style.display = 'flex';
    document.getElementById('planContent').style.display = 'none';
});

function login(mode) {
    if (mode === 'read') {
        console.log('📚 DEBUG: Вход в режим чтения');
        userMode = 'read';
        console.log('📚 DEBUG: userMode теперь =', userMode);
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('planContent').style.display = 'block';
        // Скрываем кнопки редактирования
        document.getElementById('addTaskBtn').style.display = 'none';
        document.getElementById('clearAllBtn').style.display = 'none';
        document.getElementById('accessInfo').innerHTML = 'Режим: <strong>Чтение</strong> (изменения запрещены)';
        document.getElementById('accessInfo').style.color = '#0c5460';
        setReadOnly(true);
        // Вызываем глобальную функцию рендеринга
        if (typeof window.renderTable === 'function') {
            window.renderTable();
        }
    } else if (mode === 'edit') {
        document.getElementById('passwordModal').style.display = 'block';
    }
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
}

function checkPassword() {
    const password = document.getElementById('adminPassword').value;
    if (password === ADMIN_PASSWORD) {
        console.log('✅ DEBUG: Пароль правильный, устанавливаем режим edit');
        userMode = 'edit';
        console.log('✅ DEBUG: userMode теперь =', userMode);
        // Сначала закрываем модальное окно пароля
            closePasswordModal();
            // Затем показываем основной контент
            document.getElementById('authSection').style.display = 'none';
            document.getElementById('planContent').style.display = 'block';
        // Показываем кнопки редактирования
            document.getElementById('addTaskBtn').style.display = 'inline-flex';
            document.getElementById('clearAllBtn').style.display = 'inline-flex';
            document.getElementById('saveArchiveBtn').style.display = 'inline-flex';
            document.getElementById('accessInfo').innerHTML = '<span style="color: #155724;">Режим: <strong>Редактирование</strong> (изменения разрешены)</span>';
            setReadOnly(false);
            // Вызываем глобальную функцию рендеринга
            if (typeof window.renderTable === 'function') {
                window.renderTable();
            }
    } else {
        const errorEl = document.getElementById('passwordError');
        errorEl.style.display = 'block';
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 3000);
    }
    // Очищаем поле пароля в любом случае
    document.getElementById('adminPassword').value = '';
}

function setReadOnly(isReadOnly) {
    const table = document.getElementById('planTable');
    if (isReadOnly) {
        table.classList.add('readonly');
    } else {
        table.classList.remove('readonly');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const offices = {
        'К46': 'пр. Космонавтов 46а',
        'У13а': 'Ульяновская 13а',
        'С20а': 'Совхозная 20а Склад',
        'Лен 20': 'Ленина, 20а',
        'Р28': 'Радищева 28',
        'Ш86': 'Шейнкмана 86',
        'НВ 19а': 'Народной Воли 19а',
        'НВ 65': 'Народной Воли 65',
        'Ц27': 'Циолковского 27',
        'Ам 14/1': 'Архангела Михаила 14/1',
        'М5': 'Малопрудная 5',
        'М5/4': 'Малопрудная 5/4',
        '8 март 12': '8 Марта 13',
        '8 март 51': '8 Марта 51',
        'Мал 164': 'Малышева 164',
        'Фм126': 'Фурманова 126',
        'Прочее': 'Прочие адреса'
    };

    const fromOfficeSelect = document.getElementById('fromOffice');
    const toOfficeSelect = document.getElementById('toOffice');
    const editFromOfficeSelect = document.getElementById('editFromOffice');
    const editToOfficeSelect = document.getElementById('editToOffice');

    for (const shortName in offices) {
        const option = new Option(`${shortName} (${offices[shortName]})`, shortName);
        fromOfficeSelect.add(option.cloneNode(true));
        toOfficeSelect.add(option.cloneNode(true));
        editFromOfficeSelect.add(option.cloneNode(true));
        editToOfficeSelect.add(option.cloneNode(true));
    }

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let editTaskId = null;

    // Убрали автосоздание тестовых задач - загружаем только с сервера

    const addTaskForm = document.getElementById('addTaskForm');
    const editTaskForm = document.getElementById('editTaskForm');

    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fromOffice = document.getElementById('fromOffice').value;
        const toOffice = document.getElementById('toOffice').value;
        
        const fromAddress = fromOffice === 'Прочее' ? 
            document.getElementById('fromCustomAddressInput').value : fromOffice;
        const toAddress = toOffice === 'Прочее' ? 
            document.getElementById('toCustomAddressInput').value : toOffice;
            
        const newTask = {
            id: Date.now().toString(),
            from: fromAddress,
            to: toAddress,
            fromType: fromOffice,
            toType: toOffice,
            recipient: document.getElementById('recipient').value,
            item: document.getElementById('item').value,
            quantity: document.getElementById('quantity').value,
            note: document.getElementById('note').value
        };
        tasks.push(newTask);
        renderTable();
        closeAddTaskModal();
        addTaskForm.reset();
        // Скрыть поля произвольных адресов
        document.getElementById('fromCustomAddress').style.display = 'none';
        document.getElementById('toCustomAddress').style.display = 'none';
    });

    editTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const editFromOffice = document.getElementById('editFromOffice').value;
        const editToOffice = document.getElementById('editToOffice').value;
        
        const editFromAddress = editFromOffice === 'Прочее' ? 
            document.getElementById('editFromCustomAddressInput').value : editFromOffice;
        const editToAddress = editToOffice === 'Прочее' ? 
            document.getElementById('editToCustomAddressInput').value : editToOffice;
            
        tasks = tasks.map(task => {
            if (task.id === editTaskId) {
                return {
                    ...task,
                    from: editFromAddress,
                    to: editToAddress,
                    fromType: editFromOffice,
                    toType: editToOffice,
                    recipient: document.getElementById('editRecipient').value,
                    item: document.getElementById('editItem').value,
                    quantity: document.getElementById('editQuantity').value,
                    note: document.getElementById('editNote').value
                };
            }
            return task;
        });
        renderTable();
        closeEditTaskModal();
    });


    // Удаляем старые функции, которые больше не нужны
    // function saveAndRender() { ... }
    // function saveToLocalStorage(currentDate) { ... }

    window.openAddTaskModal = () => document.getElementById('addTaskModal').style.display = 'block';
    window.closeAddTaskModal = () => document.getElementById('addTaskModal').style.display = 'none';
    window.openEditTaskModal = (id) => {
        editTaskId = id;
        const task = tasks.find(t => t.id === id);
        if (task) {
            // Установка значений для офисов
            const fromType = task.fromType || task.from;
            const toType = task.toType || task.to;
            
            document.getElementById('editFromOffice').value = fromType;
            document.getElementById('editToOffice').value = toType;
            
            // Если это произвольный адрес, показать поле и заполнить его
            if (fromType === 'Прочее') {
                document.getElementById('editFromCustomAddress').style.display = 'block';
                document.getElementById('editFromCustomAddressInput').value = task.from;
                document.getElementById('editFromCustomAddressInput').required = true;
            } else {
                document.getElementById('editFromCustomAddress').style.display = 'none';
                document.getElementById('editFromCustomAddressInput').required = false;
            }
            
            if (toType === 'Прочее') {
                document.getElementById('editToCustomAddress').style.display = 'block';
                document.getElementById('editToCustomAddressInput').value = task.to;
                document.getElementById('editToCustomAddressInput').required = true;
            } else {
                document.getElementById('editToCustomAddress').style.display = 'none';
                document.getElementById('editToCustomAddressInput').required = false;
            }
            
            document.getElementById('editRecipient').value = task.recipient;
            document.getElementById('editItem').value = task.item;
            document.getElementById('editQuantity').value = task.quantity;
            document.getElementById('editNote').value = task.note;
        }
        document.getElementById('editTaskModal').style.display = 'block';
    };
    window.closeEditTaskModal = () => document.getElementById('editTaskModal').style.display = 'none';

    window.deleteTask = (id) => {
        if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
            tasks = tasks.filter(task => task.id !== id);
            renderTable();
        }
    };

    window.clearAllTasks = () => {
        if (confirm('Вы уверены, что хотите удалить все задачи?')) {
            tasks = [];
            renderTable();
        }
    };

    function renderTable() {
        console.log('🔧 DEBUG: renderTable вызвана');
        console.log('🔧 DEBUG: Задачи для рендеринга:', tasks);
        
        const tableBody = document.getElementById('planTableBody');
        tableBody.innerHTML = '';

        if (tasks.length === 0) {
            console.log('🔧 DEBUG: Нет задач для отображения');
            return;
        }

        // Группируем задачи по офисам
        const officeGroups = {};
        
        tasks.forEach(task => {
            // Группируем по офису откуда (загрузка)
            if (!officeGroups[task.from]) {
                officeGroups[task.from] = { loadTasks: [], unloadTasks: [] };
            }
            officeGroups[task.from].loadTasks.push(task);
            
            // Группируем по офису куда (выгрузка)
            if (!officeGroups[task.to]) {
                officeGroups[task.to] = { loadTasks: [], unloadTasks: [] };
            }
            officeGroups[task.to].unloadTasks.push(task);
        });
        
        console.log('🔧 DEBUG: Сгруппированные по офисам задачи:', officeGroups);

        // Создаем массив ключей офисов в правильном порядке
        const officeOrder = Object.keys(offices);
        const sortedOffices = Object.keys(officeGroups).sort((a, b) => {
            const indexA = officeOrder.indexOf(a);
            const indexB = officeOrder.indexOf(b);
            // Если офис не найден в списке, помещаем его в конец
            if (indexA === -1 && indexB === -1) return a.localeCompare(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });

        sortedOffices.forEach(office => {
            const group = officeGroups[office];
            const loadTasks = group.loadTasks || [];
            const unloadTasks = group.unloadTasks || [];
            
            // Считаем общее количество строк для офиса (включая заголовки разделов)
            let totalRows = 0;
            if (loadTasks.length > 0) totalRows += 1 + loadTasks.length; // +1 для заголовка "Загрузка"
            if (unloadTasks.length > 0) totalRows += 1 + unloadTasks.length; // +1 для заголовка "Выгрузка"
            
            let isFirstRowForOffice = true;
            
            // ЗАГРУЗКА
            if (loadTasks.length > 0) {
                console.log(`🔧 DEBUG: Создаем раздел ЗАГРУЗКА для офиса ${office}, задач: ${loadTasks.length}`);
                
                // Строка-заголовок "Загрузка"
                const loadHeaderRow = document.createElement('tr');
                
                // Добавляем ячейку офиса только в первую строку
                if (isFirstRowForOffice) {
                    const officeCell = document.createElement('td');
                    officeCell.textContent = office;
                    officeCell.rowSpan = totalRows;
                    officeCell.className = 'office-cell';
                    loadHeaderRow.appendChild(officeCell);
                    isFirstRowForOffice = false;
                    console.log(`🔧 DEBUG: Добавлена ячейка офиса: ${office} с rowSpan: ${totalRows}`);
                }
                
                const loadHeaderCell = document.createElement('td');
                loadHeaderCell.colSpan = 8; // Покрываем все остальные колонки
                loadHeaderCell.textContent = 'Загрузка';
                loadHeaderCell.className = 'section-header load-header';
                loadHeaderRow.appendChild(loadHeaderCell);
                tableBody.appendChild(loadHeaderRow);
                
                // Строки задач для загрузки
                loadTasks.forEach(task => {
                    const row = createTaskRow(task, false); // false = не добавлять ячейку офиса
                    tableBody.appendChild(row);
                });
            }
            
            // ВЫГРУЗКА
            if (unloadTasks.length > 0) {
                console.log(`🔧 DEBUG: Создаем раздел ВЫГРУЗКА для офиса ${office}, задач: ${unloadTasks.length}`);
                
                // Строка-заголовок "Выгрузка"
                const unloadHeaderRow = document.createElement('tr');
                
                // Добавляем ячейку офиса только в первую строку
                if (isFirstRowForOffice) {
                    const officeCell = document.createElement('td');
                    officeCell.textContent = office;
                    officeCell.rowSpan = totalRows;
                    officeCell.className = 'office-cell';
                    unloadHeaderRow.appendChild(officeCell);
                    isFirstRowForOffice = false;
                    console.log(`🔧 DEBUG: Добавлена ячейка офиса: ${office} с rowSpan: ${totalRows}`);
                }
                
                const unloadHeaderCell = document.createElement('td');
                unloadHeaderCell.colSpan = 8; // Покрываем все остальные колонки
                unloadHeaderCell.textContent = 'Выгрузка';
                unloadHeaderCell.className = 'section-header unload-header';
                unloadHeaderRow.appendChild(unloadHeaderCell);
                tableBody.appendChild(unloadHeaderRow);
                
                // Строки задач для выгрузки
                unloadTasks.forEach(task => {
                    const row = createTaskRow(task, false); // false = не добавлять ячейку офиса
                    tableBody.appendChild(row);
                });
            }
        });
    }


    function createTaskRow(task, includeOfficeCell = true) {
        const row = document.createElement('tr');
        
        // Отладочная информация
        console.log('🔧 DEBUG createTaskRow: userMode =', userMode);
        
        // В режиме чтения скрываем кнопки действий
        const actionsContent = userMode === 'edit' ? `
            <div class="action-buttons">
                <button onclick="openEditTaskModal('${task.id}')" class="action-btn edit-btn" title="Редактировать задачу">
                    <img src="icon/edit.svg" alt="Редактировать" class="action-icon">
                </button>
                <button onclick="deleteTask('${task.id}')" class="action-btn delete-btn" title="Удалить задачу">
                    <img src="icon/trash.svg" alt="Удалить" class="action-icon">
                </button>
            </div>
        ` : '<span class="read-only-text">Только чтение</span>';
        
        console.log('🔧 DEBUG createTaskRow: actionsContent =', actionsContent);
        
        // Создаем ячейки для данных задачи
        // Не включаем ячейку офиса, так как она уже добавлена в заголовок
        row.innerHTML = `
            <td>${task.from}</td>
            <td>${task.to}</td>
            <td>${task.recipient}</td>
            <td>${task.item}</td>
            <td>${task.quantity}</td>
            <td>${task.note}</td>
            <td></td>
            <td class="actions-column">${actionsContent}</td>
        `;
        return row;
    }

    // Правильно форматируем сегодняшнюю дату
    const todayDate = new Date();
    const year = todayDate.getFullYear();
    const month = String(todayDate.getMonth() + 1).padStart(2, '0');
    const day = String(todayDate.getDate()).padStart(2, '0');
    const today = `${year}-${month}-${day}`;
    
    document.getElementById('planDate').value = today;
    
    // Инициализируем современный календарь
    initModernCalendar();
    
    // Загружаем план для текущей даты при старте
    loadPlanForDate(today);
    
    // Убрали автосоздание тестового плана - теперь все планы загружаются с сервера
    
    // Функция для изменения даты плана
    window.updatePlanDate = () => {
        const selectedDateStr = document.getElementById('planDate').value;
        if (selectedDateStr) {
            const newDate = new Date(selectedDateStr + 'T00:00:00');
            selectedDate = newDate;
            updateDateDisplay(newDate);
        }
        loadPlanForDate(selectedDateStr);
    };
    
    // Загружаем план для выбранной даты (сначала с сервера, потом из localStorage)
// Загружаем план для выбранной даты с сервера
function loadPlanForDate(date) {
    fetch(`load_plan.php?date=${date}`)
        .then(async response => {
            if (!response.ok) {
                const res = await response.json().catch(() => ({ error: 'Неизвестная ошибка сервера' }));
                throw new Error(res.error || `HTTP ${response.status}`);
            }
            return response.json();
        })
        .then(result => {
            if (result.success) {
                tasks = result.tasks || [];
                renderTable();
            } else {
                throw new Error(result.error || 'Ошибка загрузки плана');
            }
        })
        .catch(error => {
            alert(`Не удалось загрузить план: ${error.message}`);
            console.error("Ошибка при загрузке плана:", error);
            tasks = [];
            renderTable();
        });
}

    // Функция для показа/скрытия полей произвольных адресов
    window.toggleCustomAddress = (type) => {
        const selectId = type === 'from' ? 'fromOffice' : 
                        type === 'to' ? 'toOffice' : 
                        type === 'editFrom' ? 'editFromOffice' : 'editToOffice';
        
        const customFieldId = type === 'from' ? 'fromCustomAddress' : 
                             type === 'to' ? 'toCustomAddress' : 
                             type === 'editFrom' ? 'editFromCustomAddress' : 'editToCustomAddress';
        
        const select = document.getElementById(selectId);
        const customField = document.getElementById(customFieldId);
        
        if (select.value === 'Прочее') {
            customField.style.display = 'block';
            const input = customField.querySelector('input');
            input.required = true;
        } else {
            customField.style.display = 'none';
            const input = customField.querySelector('input');
            input.required = false;
            input.value = '';
        }
    };

    renderTable();
    
    // Делаем renderTable глобально доступной
    window.renderTable = renderTable;
    
    // Функция для форматирования даты по-русски
    function formatRussianDate(date) {
        const months = {
            '01': 'января', '02': 'февраля', '03': 'марта', '04': 'апреля',
            '05': 'мая', '06': 'июня', '07': 'июля', '08': 'августа',
            '09': 'сентября', '10': 'октября', '11': 'ноября', '12': 'декабря'
        };
        
        const parts = date.split('-');
        if (parts.length === 3) {
            const day = parseInt(parts[2]);
            const month = months[parts[1]];
            const year = parts[0];
            return `${day} ${month} ${year} года`;
        }
        return date;
    }

    window.printPlan = () => {
        console.log('🖨️ DEBUG: printPlan вызвана');
        
        // Перед печатью сохраняем план в localStorage
        const currentDate = document.getElementById('planDate').value;
        if (currentDate && tasks.length > 0) {
            // Сохраняем в localStorage
            const savedPlans = JSON.parse(localStorage.getItem('planHistory')) || {};
            savedPlans[currentDate] = {
                date: currentDate,
                tasks: [...tasks],
                savedAt: new Date().toISOString()
            };
            localStorage.setItem('planHistory', JSON.stringify(savedPlans));
            console.log('💾 План сохранен перед печатью');
        }
        
        // Форматируем дату для красивого отображения в печати
        const dateInput = document.getElementById('planDate');
        const printDateTitle = document.getElementById('printDateTitle');
        const dateValue = dateInput.value;
        
        console.log('🖨️ DEBUG: Текущая дата:', dateValue);
        console.log('🖨️ DEBUG: Задачи перед печатью:', tasks);
        
        // ВАЖНО: Убеждаемся что таблица отрендерена перед печатью
        renderTable();
        
        // Проверяем содержимое таблицы после рендеринга
        const tableBody = document.getElementById('planTableBody');
        console.log('🖨️ DEBUG: Содержимое таблицы после рендеринга:');
        console.log('🖨️ DEBUG: Количество строк в таблице:', tableBody.children.length);
        for (let i = 0; i < tableBody.children.length; i++) {
            const row = tableBody.children[i];
            console.log(`🖨️ DEBUG: Строка ${i}:`, row.outerHTML);
        }
        
        if (dateValue) {
            const date = new Date(dateValue);
            const formattedDate = date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            // Заполняем элемент для печати
            printDateTitle.textContent = `План на ${formattedDate}`;
            
            setTimeout(() => {
                window.print();
                // Очищаем после печати
                setTimeout(() => {
                    printDateTitle.textContent = '';
                }, 100);
            }, 100);
        } else {
            window.print();
        }
    };
    
});

// Функции современного календаря
let currentCalendarDate = new Date();
let selectedDate = null;
let isCalendarOpen = false;

// Российские праздники 2025 года (основные)
const russianHolidays2025 = {
    '2025-01-01': 'Новый год',
    '2025-01-02': 'Новогодние каникулы',
    '2025-01-03': 'Новогодние каникулы',
    '2025-01-04': 'Новогодние каникулы',
    '2025-01-05': 'Новогодние каникулы',
    '2025-01-06': 'Новогодние каникулы',
    '2025-01-07': 'Рождество',
    '2025-01-08': 'Новогодние каникулы',
    '2025-02-23': 'День защитника Отечества',
    '2025-03-08': 'Международный женский день',
    '2025-05-01': 'Праздник Весны и Труда',
    '2025-05-09': 'День Победы',
    '2025-06-12': 'День России',
    '2025-11-04': 'День народного единства',
    '2025-12-31': 'Новый год'
};

function initModernCalendar() {
    const today = new Date();
    selectedDate = today;
    updateDateDisplay(today);
    
    // Закрываем календарь при клике вне его
    document.addEventListener('click', function(event) {
        const calendar = document.getElementById('calendarDropdown');
        const picker = document.querySelector('.modern-date-picker');
        
        if (!calendar.contains(event.target) && !picker.contains(event.target)) {
            calendar.style.display = 'none';
            isCalendarOpen = false;
        }
    });
}

function toggleCalendar() {
    const dropdown = document.getElementById('calendarDropdown');
    
    if (isCalendarOpen) {
        dropdown.style.display = 'none';
        isCalendarOpen = false;
    } else {
        dropdown.style.display = 'block';
        isCalendarOpen = true;
        renderCalendar();
    }
}

function updateDateDisplay(date) {
    const display = document.getElementById('currentDateDisplay');
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    
    if (isToday) {
        display.textContent = 'Сегодня';
    } else {
        const options = {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        };
        display.textContent = date.toLocaleDateString('ru-RU', options);
    }
}

function renderCalendar() {
    const monthYearEl = document.getElementById('calendarMonthYear');
    const datesEl = document.getElementById('calendarDates');
    
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    // Обновляем заголовок
    const monthNames = [
        'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
        'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
    ];
    monthYearEl.textContent = `${monthNames[month]} ${year}`;
    
    // Очищаем даты
    datesEl.innerHTML = '';
    
    // Первый день месяца
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Понедельник = 1, воскресенье = 0, преобразуем в 0-6 где понедельник = 0
    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;
    
    // Дни предыдущего месяца
    const prevMonthYear = month === 0 ? year - 1 : year;
    const prevMonthNum = month === 0 ? 11 : month - 1;
    const prevMonthLastDay = new Date(prevMonthYear, prevMonthNum + 1, 0).getDate();
    
    for (let i = startDay - 1; i >= 0; i--) {
        const dayNum = prevMonthLastDay - i;
        const date = new Date(prevMonthYear, prevMonthNum, dayNum);
        const dateEl = createDateElement(dayNum, false, date);
        dateEl.classList.add('other-month');
        datesEl.appendChild(dateEl);
    }
    
    // Дни текущего месяца
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateEl = createDateElement(day, false, date);
        
        // Проверяем выбранную дату (только она будет выделена синим)
        if (selectedDate && date.toDateString() === selectedDate.toDateString()) {
            dateEl.classList.add('selected');
        }
        
        // Проверяем выходные дни
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            dateEl.classList.add('weekend');
        }
        
        // Проверяем праздники
        const dateStr = date.toISOString().split('T')[0];
        if (russianHolidays2025[dateStr]) {
            dateEl.classList.add('holiday');
            dateEl.title = russianHolidays2025[dateStr];
        }
        
        datesEl.appendChild(dateEl);
    }
    
    // Дополняем следующим месяцем
    const nextMonthYear = month === 11 ? year + 1 : year;
    const nextMonthNum = month === 11 ? 0 : month + 1;
    const currentCells = startDay + lastDay.getDate();
    const remainingCells = 42 - currentCells;
    
    for (let day = 1; day <= remainingCells && remainingCells > 0; day++) {
        const date = new Date(nextMonthYear, nextMonthNum, day);
        const dateEl = createDateElement(day, false, date);
        dateEl.classList.add('other-month');
        datesEl.appendChild(dateEl);
    }
}

function createDateElement(day, isOtherMonth, fullDate = null) {
    const dateEl = document.createElement('div');
    dateEl.className = 'calendar-date';
    dateEl.textContent = day;
    
    // Разрешаем клики на все даты, если передана полная дата
    if (fullDate) {
        dateEl.onclick = () => selectDate(fullDate);
    }
    
    return dateEl;
}

function selectDate(date) {
    selectedDate = new Date(date);
    updateDateDisplay(selectedDate);
    
    // Исправляем проблему с часовыми поясами
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    document.getElementById('planDate').value = dateStr;
    
    // Закрываем календарь
    document.getElementById('calendarDropdown').style.display = 'none';
    isCalendarOpen = false;
    
    // Обновляем план
    if (typeof updatePlanDate === 'function') {
        updatePlanDate();
    }
}

function previousMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
}

function goToToday() {
    const today = new Date();
    currentCalendarDate = new Date(today);
    selectDate(today);
    renderCalendar();
}

// Функция сохранения плана в архив
// Функция сохранения плана в базу данных
function saveToArchive() {
    const currentDate = document.getElementById('planDate').value;
    
    if (!currentDate) {
        alert('Выберите дату плана для сохранения!');
        return;
    }

    // Отправляем текущие задачи (из переменной tasks) на сервер
    const data = {
        date: currentDate,
        tasks: tasks // Используем актуальный массив задач
    };
    
    console.log('💾 Сохранение плана на сервер:', data);

    fetch('save_plan.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json; charset=utf-8'
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            alert(result.message);
            console.log(`✅ План для ${currentDate} успешно сохранен.`);
        } else {
            alert('Ошибка сохранения: ' + result.error);
            console.error('Ошибка сохранения:', result.error);
        }
    })
    .catch(error => {
        alert('Критическая ошибка связи с сервером при сохранении.');
        console.error('Ошибка связи с сервером:', error);
    });
}
