let currentRole = 'المدير';
let isUploading = false;

// Toggle functions
function toggleSearch() {
    document.getElementById('searchDropdown').classList.toggle('show');
}

function toggleRole() {
    document.getElementById('roleMenu').classList.toggle('show');
}

function toggleNotifications() {
    showToast('🔔 الإشعارات', '5 إشعارات جديدة');
}

function toggleMobileMenu() {
    document.getElementById('mobileMenu').classList.toggle('show');
    document.getElementById('mobileOverlay').classList.toggle('show');
}

// Role selection
document.querySelectorAll('.role-item').forEach(item => {
    item.addEventListener('click', function () {
        document.querySelectorAll('.role-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');

        currentRole = this.dataset.role;
        document.getElementById('currentRole').textContent = currentRole;
        document.getElementById('pageTitle').textContent = `لوحة التحكم - ${currentRole}`;
        document.getElementById('pageSubtitle').textContent = this.dataset.subtitle;

        document.getElementById('roleMenu').classList.remove('show');
        showToast('✅ تم التغيير', `تم تبديل الدور إلى ${currentRole}`);
    });
});

// Enhanced tab switching
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    document.querySelectorAll('.projects-content, .monthly-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');

    if (tab === 'projects') {
        animateProjectBars();
    }
}

function animateProjectBars() {
    const fills = document.querySelectorAll('.project-fill');
    fills.forEach((fill, index) => {
        setTimeout(() => {
            const width = fill.dataset.width || fill.style.width;
            fill.style.width = '0%';
            setTimeout(() => {
                fill.style.width = width;
            }, 200);
        }, index * 250);
    });
}

// Modal Functions
function openUploadModal() {
    document.getElementById('uploadModal').classList.add('show');
}

function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('show');
    resetUpload();
}

function resetUpload() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadTab');
    const uploadBtn = document.getElementById('uploadBtn');
    const spinner = document.getElementById('uploadSpinner');
    const addedItems = document.getElementById('addedItems');

    fileInput.value = '';
    uploadArea.classList.remove('dragover');
    uploadBtn.disabled = false;
    spinner.style.display = 'none';
    uploadBtn.innerHTML = '<i class="fas fa-cogs"></i> معالجة البيانات';
    document.getElementById('manualInput').value = '';
    addedItems.innerHTML = '';
    switchUploadTab('upload'); // Reset to upload tab
}

// Drag & Drop
const fileUploadArea = document.getElementById('uploadTab');
const fileInput = document.getElementById('fileInput');

['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    fileUploadArea.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

['dragenter', 'dragover'].forEach(eventName => {
    fileUploadArea.addEventListener(eventName, () => fileUploadArea.classList.add('dragover'), false);
});

['dragleave', 'drop'].forEach(eventName => {
    fileUploadArea.addEventListener(eventName, () => fileUploadArea.classList.remove('dragover'), false);
});

fileUploadArea.addEventListener('drop', handleDrop, false);

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    fileInput.files = files;
    if (files.length > 0) {
        processData();
    }
}

fileUploadArea.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', function () {
    if (this.files.length > 0) {
        processData();
    }
});

// Toggle Upload Tab
function switchUploadTab(tab) {
    const uploadTab = document.getElementById('uploadTab');
    const manualTab = document.getElementById('manualTab');
    const uploadBtn = document.getElementById('uploadTabBtn');
    const manualBtn = document.getElementById('manualTabBtn');
    const processBtn = document.getElementById('uploadBtn');

    if (tab === 'upload') {
        uploadTab.style.display = 'block';
        manualTab.style.display = 'none';
        uploadBtn.classList.add('active');
        manualBtn.classList.remove('active');
        processBtn.innerHTML = '<i class="fas fa-upload"></i> معالجة البيانات';
    } else {
        uploadTab.style.display = 'none';
        manualTab.style.display = 'block';
        manualBtn.classList.add('active');
        uploadBtn.classList.remove('active');
        processBtn.innerHTML = '<i class="fas fa-keyboard"></i> معالجة البيانات';
    }
}

function processData() {
    const activeTab = document.getElementById('uploadTab').style.display === 'block' ? 'upload' : 'manual';
    const addedItems = document.getElementById('addedItems');

    if (activeTab === 'upload') {
        const fileInput = document.getElementById('fileInput');
        if (fileInput.files.length === 0) {
            showToast('❌ خطأ', 'يرجى اختيار ملف أولاً', 'error');
            return;
        }
        const file = fileInput.files[0];
        const li = document.createElement('li');
        li.textContent = `ملف: ${file.name}`;
        addedItems.appendChild(li);
        fileInput.value = '';
        showToast('✅ تم الإضافة', `تم إضافة الملف ${file.name} إلى القائمة`);
    } else {
        const manualInput = document.getElementById('manualInput');
        if (!manualInput.value.trim()) {
            showToast('❌ خطأ', 'يرجى إدخال البيانات أولاً', 'error');
            return;
        }
        const lines = manualInput.value.trim().split('\n');
        lines.forEach(line => {
            if (line.trim()) {
                const li = document.createElement('li');
                li.textContent = line.trim();
                addedItems.appendChild(li);
            }
        });
        const count = lines.length;
        manualInput.value = '';
        showToast('✅ تم الإضافة', `تم إضافة ${count} صنف إلى القائمة`);
    }
}

function clearData() {
    const addedItems = document.getElementById('addedItems');
    addedItems.innerHTML = '';
    showToast('🗑️ تم المسح', 'تم مسح جميع البيانات من القائمة');
}

// Enhanced Toast
function showToast(title, message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastTitle = document.getElementById('toastTitle');
    const toastMessage = document.getElementById('toastMessage');

    toast.classList.remove('show', 'error');
    toastIcon.innerHTML = type === 'error' ? '<i class="fas fa-times-circle"></i>' : '<i class="fas fa-check-circle"></i>';
    toastTitle.textContent = title;
    toastMessage.textContent = message;

    if (type === 'error') {
        toast.classList.add('error');
    }

    void toast.offsetWidth;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Quick Actions
function addSupplier() {
    showToast('✅ مورد جديد', 'تم إضافة المورد بنجاح في 2 ثانية');
}

function addCustomer() {
    showToast('✅ عميل جديد', 'تم تسجيل العميل بنجاح');
}

function addTransaction() {
    showToast('✅ معاملة جديدة', 'تم تسجيل المعاملة بنجاح');
}

// Additional Functions
function quickSearch(type) {
    const searches = {
        orders: 'تم الانتقال إلى طلبات التوريد',
        suppliers: 'تم الانتقال إلى الموردين',
        customers: 'تم الانتقال إلى العملاء',
        reports: 'تم الانتقال إلى التقارير'
    };
    showToast('🔍 بحث سريع', searches[type]);
    document.getElementById('searchDropdown').classList.remove('show');
}

function switchPage(page) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');

    const pages = {
        dashboard: 'لوحة التحكم',
        suppliers: 'الموردين',
        customers: 'العملاء',
        orders: 'الطلبات'
    };
    showToast('📄 الصفحة', `تم الانتقال إلى ${pages[page]}`);

    // Close mobile menu if open
    document.getElementById('mobileMenu').classList.remove('show');
    document.getElementById('mobileOverlay').classList.remove('show');
}

function viewOrder(id) {
    showToast('📋 تفاصيل الطلب', `عرض طلب #${id}`);
}

function viewAllOrders() {
    showToast('📋 جميع الطلبات', 'تم الانتقال إلى قائمة الطلبات');
}

function viewAllActivity() {
    showToast('📈 جميع الأنشطة', 'تم الانتقال إلى سجل الأنشطة');
}

function showProfile() {
    showToast('👤 الملف الشخصي', 'عرض الملف الشخصي');
}

// Close dropdowns
document.addEventListener('click', function (event) {
    const searchDropdown = document.getElementById('searchDropdown');
    const roleMenu = document.getElementById('roleMenu');

    if (!event.target.closest('.search-container')) {
        searchDropdown.classList.remove('show');
    }
    if (!event.target.closest('.role-dropdown')) {
        roleMenu.classList.remove('show');
    }
});

// Close modal on overlay click
document.getElementById('uploadModal').addEventListener('click', function (e) {
    if (e.target === this) {
        closeUploadModal();
    }
});

// Initialize animations
window.addEventListener('load', () => {
    setTimeout(() => {
        animateProjectBars();
    }, 800);

    setTimeout(() => {
        showToast('🎉 مرحباً بك', 'لوحة التحكم جاهزة للعمل');
    }, 1200);
});

// Auto animate stats on hover
document.querySelectorAll('.stat-card').forEach(card => {
    card.addEventListener('mouseenter', function () {
        const value = this.querySelector('.stat-value');
        value.style.transform = 'scale(1.1)';
    });

    card.addEventListener('mouseleave', function () {
        const value = this.querySelector('.stat-value');
        value.style.transform = 'scale(1)';
    });
});