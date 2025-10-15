function sendWhatsApp(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const message = settings.defaultMessage.replace('{name}', customer.name);
    const phone = customer.phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    
    window.open(url, '_blank');
    showNotification('جاري فتح واتساب...', 'success');
}

function sendBulkWhatsApp() {
    const message = document.getElementById('bulkMessage').value;
    if (!message) {
        showNotification('الرجاء كتابة نص الرسالة!', 'error');
        return;
    }

    if (customers.length === 0) {
        showNotification('لا يوجد عملاء لإرسال الرسائل!', 'error');
        return;
    }

    let count = 0;
    customers.forEach((customer, index) => {
        setTimeout(() => {
            const personalizedMessage = message.replace('{name}', customer.name);
            const phone = customer.phone.replace(/[^0-9]/g, '');
            const url = `https://wa.me/${phone}?text=${encodeURIComponent(personalizedMessage)}`;
            window.open(url, '_blank');
            count++;
        }, index * 2000); 
    });

    showNotification(`جاري إرسال ${customers.length} رسالة...`, 'success');
}

function sendToInactive() {
    const message = document.getElementById('inactiveMessage').value;
    if (!message) {
        showNotification('الرجاء كتابة نص الرسالة!', 'error');
        return;
    }

    const inactiveCustomers = customers.filter(c => c.status === 'inactive');
    
    if (inactiveCustomers.length === 0) {
        showNotification('لا يوجد عملاء غير نشطين!', 'error');
        return;
    }

    inactiveCustomers.forEach((customer, index) => {
        setTimeout(() => {
            const personalizedMessage = message.replace('{name}', customer.name);
            const phone = customer.phone.replace(/[^0-9]/g, '');
            const url = `https://wa.me/${phone}?text=${encodeURIComponent(personalizedMessage)}`;
            window.open(url, '_blank');
        }, index * 2000);
    });

    showNotification(`جاري إرسال ${inactiveCustomers.length} رسالة للعملاء غير النشطين...`, 'success');
}

function saveDefaultMessage() {
    settings.defaultMessage = document.getElementById('defaultMessage').value;
    saveData();
    showNotification('تم حفظ الرسالة الافتراضية!', 'success');
}

function exportData() {
    const data = {
        customers,
        sales,
        settings,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `databuddy_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('تم تصدير البيانات بنجاح!', 'success');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            
            if (data.customers) customers = data.customers;
            if (data.sales) sales = data.sales;
            if (data.settings) settings = data.settings;
            
            saveData();
            renderCustomers();
            renderSales();
            updateDashboard();
            updateCharts();
            document.getElementById('defaultMessage').value = settings.defaultMessage;
            
            showNotification('تم استيراد البيانات بنجاح!', 'success');
        } catch (error) {
            showNotification('خطأ في استيراد البيانات!', 'error');
        }
    };
    reader.readAsText(file);
}

function clearAllData() {
    if (!confirm('⚠️ هل أنت متأكد من حذف جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء!')) return;
    
    customers = [];
    sales = [];
    saveData();
    renderCustomers();
    renderSales();
    updateDashboard();
    updateCharts();
    showNotification('تم مسح جميع البيانات!', 'success');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function askAssistant(question) {
    document.getElementById('assistantInput').value = question;
    sendMessage();
}

function sendMessage() {
    const input = document.getElementById('assistantInput');
    const message = input.value.trim();
    
    if (!message || isAssistantTyping) return;
    
    addMessageToChat(message, 'user');
    input.value = '';
    
    isAssistantTyping = true;
    showTypingIndicator();
    
    setTimeout(() => {
        const response = generateAIResponse(message);
        hideTypingIndicator();
        addMessageToChat(response, 'ai');
        updateAIInsights();
        isAssistantTyping = false;
    }, 1000 + Math.random() * 2000);
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function showTypingIndicator() {
    const chatContainer = document.getElementById('chatContainer');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message ai-message';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function addMessageToChat(message, sender) {
    const chatContainer = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('ar-JO', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${sender === 'user' ? '👤' : '🤖'}</div>
        <div class="message-content">
            <div class="message-text">${message}</div>
            <div class="message-time">${timeString}</div>
        </div>
    `;
    
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function generateAIResponse(question) {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('مبيعات') || lowerQuestion.includes('بيع') || lowerQuestion.includes('ربح')) {
        return generateSalesAnalysis();
    }
    
    if (lowerQuestion.includes('غير نشط') || lowerQuestion.includes('نشطين') || lowerQuestion.includes('عملاء')) {
        return generateInactiveCustomersAnalysis();
    }
    
    if (lowerQuestion.includes('تحسين') || lowerQuestion.includes('نصيحة') || lowerQuestion.includes('اقتراح')) {
        return generateImprovementSuggestions();
    }
    
    if (lowerQuestion.includes('تحليل') || lowerQuestion.includes('بيانات') || lowerQuestion.includes('تقرير')) {
        return generateGeneralAnalysis();
    }
    
    const defaultResponses = [
        "يمكنني مساعدتك في تحليل بيانات المبيعات والعملاء. هل تريد تحليلاً محدداً؟",
        "أنا هنا لمساعدتك في فهم بياناتك بشكل أفضل. ما الذي تريد معرفته؟",
        "يمكنني تقديم نصائح لتحسين أداء متجرك وزيادة المبيعات. ما هو مجال اهتمامك؟",
        "لدي تحليلات حول عملائك ومبيعاتك. هل تريد رؤية تقرير مفصل؟",
        "أستطيع مساعدتك في:\n• تحليل أداء المبيعات\n• نصائح للعملاء غير النشطين\n• اقتراحات لتحسين الأداء\n• تقارير شاملة"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

function generateSalesAnalysis() {
    const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
    const avgSale = sales.length > 0 ? totalSales / sales.length : 0;
    const lastMonthSales = getLastMonthSales();
    
    let analysis = `📊 **تحليل المبيعات**:\n\n`;
    analysis += `• إجمالي المبيعات: ${totalSales.toFixed(2)} دينار\n`;
    analysis += `• متوسط قيمة البيع: ${avgSale.toFixed(2)} دينار\n`;
    analysis += `• عدد عمليات البيع: ${sales.length}\n\n`;
    
    if (lastMonthSales > 0) {
        const growth = ((totalSales - lastMonthSales) / lastMonthSales * 100).toFixed(1);
        analysis += `📈 نمو المبيعات عن الشهر الماضي: ${growth}%\n\n`;
    }
    
    analysis += `💡 **نصيحة**: ${getSalesAdvice()}`;
    
    return analysis;
}

function generateInactiveCustomersAnalysis() {
    const inactiveCustomers = customers.filter(c => c.status === 'inactive');
    const inactivePercentage = customers.length > 0 ? 
        (inactiveCustomers.length / customers.length * 100).toFixed(1) : 0;
    
    let analysis = `👥 **تحليل العملاء غير النشطين**:\n\n`;
    analysis += `• عدد العملاء غير النشطين: ${inactiveCustomers.length}\n`;
    analysis += `• نسبة العملاء غير النشطين: ${inactivePercentage}%\n\n`;
    
    if (inactiveCustomers.length > 0) {
        analysis += `💡 **اقتراحات للتعامل مع العملاء غير النشطين**:\n`;
        analysis += `1. إرسال رسالة ودية للاطمئنان\n`;
        analysis += `2. تقديم عرض خاص لإعادتهم\n`;
        analysis += `3. سؤال عن سبب توقفهم عن الشراء\n`;
        analysis += `4. تحديثهم بالمنتجات الجديدة\n`;
    } else {
        analysis += `🎉 ممتاز! لا يوجد عملاء غير نشطين حالياً.`;
    }
    
    return analysis;
}

function generateImprovementSuggestions() {
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter(c => c.status === 'active').length;
    const inactivePercentage = totalCustomers > 0 ? 
        (totalCustomers - activeCustomers) / totalCustomers * 100 : 0;
    
    let suggestions = `💡 **اقتراحات لتحسين الأداء**:\n\n`;
    
    if (inactivePercentage > 30) {
        suggestions += `🔴 **تركيز عالي**: نسبة العملاء غير النشطين مرتفعة (${inactivePercentage.toFixed(1)}%)\n`;
        suggestions += `• ركز على استعادة العملاء غير النشطين\n`;
        suggestions += `• أنشئ حملة رسائل مخصصة لهم\n`;
    } else if (inactivePercentage > 15) {
        suggestions += `🟡 **تحسين مستمر**: نسبة العملاء غير النشطين مقبولة (${inactivePercentage.toFixed(1)}%)\n`;
        suggestions += `• حافظ على التواصل مع العملاء النشطين\n`;
        suggestions += `• خطط لحملات ولاء للعملاء\n`;
    } else {
        suggestions += `🟢 **أداء ممتاز**: نسبة العملاء غير النشطين منخفضة (${inactivePercentage.toFixed(1)}%)\n`;
        suggestions += `• استمر في استراتيجيتك الحالية\n`;
        suggestions += `• فكر في التوسع لعملاء جدد\n`;
    }
    
    suggestions += `\n📈 **لزيادة المبيعات**:\n`;
    suggestions += `• قدم عروض حصرية للعملاء المميزين\n`;
    suggestions += `• أنشئ برنامج ولاء للعملاء الدائمين\n`;
    suggestions += `• استخدم الرسائل الشخصية في التواصل\n`;
    
    return suggestions;
}

function generateGeneralAnalysis() {
    const totalSalesAmount = sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
    const activeCustomersCount = customers.filter(c => c.status === 'active').length;
    const customerValue = activeCustomersCount > 0 ? totalSalesAmount / activeCustomersCount : 0;
    
    let analysis = `📈 **التقرير الشامل**:\n\n`;
    analysis += `👥 **العملاء**:\n`;
    analysis += `• الإجمالي: ${customers.length} عميل\n`;
    analysis += `• النشطين: ${activeCustomersCount} عميل\n`;
    analysis += `• غير النشطين: ${customers.length - activeCustomersCount} عميل\n\n`;
    
    analysis += `💰 **المبيعات**:\n`;
    analysis += `• الإجمالي: ${totalSalesAmount.toFixed(2)} دينار\n`;
    analysis += `• عدد العمليات: ${sales.length}\n`;
    analysis += `• متوسط قيمة العميل: ${customerValue.toFixed(2)} دينار\n\n`;
    
    analysis += `🎯 **التوصيات**:\n`;
    analysis += `${getGeneralAdvice()}`;
    
    return analysis;
}

function getSalesAdvice() {
    const avgSale = sales.length > 0 ? 
        sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0) / sales.length : 0;
    
    if (avgSale < 50) {
        return "ركز على بيع منتجات ذات قيمة أعلى أو تقديم عروض مجمعة لزيادة متوسط البيع.";
    } else if (avgSale < 100) {
        return "أداء جيد! فكر في برنامج ولاء لزيادة تكرار الشراء من العملاء الحاليين.";
    } else {
        return "ممتاز! حافظ على جودة الخدمة وابحث عن فرص للتوسع في أسواق جديدة.";
    }
}

function getGeneralAdvice() {
    const activeRate = customers.length > 0 ? 
        customers.filter(c => c.status === 'active').length / customers.length : 0;
    
    if (activeRate < 0.5) {
        return "• ركز على استعادة العملاء غير النشطين\n• حسن تجربة العملاء الحاليين\n• طور استراتيجية تواصل فعالة";
    } else if (activeRate < 0.8) {
        return "• حافظ على مستوى الخدمة الحالي\n• طور برنامج ولاء للعملاء\n• وسع قاعدة عملائك";
    } else {
        return "• أداء ممتاز! استمر في الاستراتيجية الحالية\n• فكر في التوسع أو إضافة خدمات جديدة\n• ركز على الاحتفاظ بالعملاء المميزين";
    }
}

function getLastMonthSales() {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    
    return sales
        .filter(sale => new Date(sale.date) >= oneMonthAgo)
        .reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
}

function updateAIInsights() {
    const insightsContainer = document.getElementById('aiInsights');
    const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
    const activeCustomers = customers.filter(c => c.status === 'active').length;
    const inactiveCustomers = customers.length - activeCustomers;
    const inactivePercentage = customers.length > 0 ? (inactiveCustomers / customers.length * 100).toFixed(1) : 0;
    
    insightsContainer.innerHTML = `
        <div class="insight-card">
            <div class="insight-header">
                <div class="insight-icon">📊</div>
                <div class="insight-title">أداء المبيعات</div>
            </div>
            <div class="insight-content">
                ${sales.length > 0 ? 
                    `مبيعاتك تظهر ${totalSales > 1000 ? 'نمواً قوياً' : 'بداية جيدة'}. متوسط البيع ${(totalSales/sales.length).toFixed(2)} دينار.` :
                    `ابدأ بتسجيل مبيعاتك الأولى لمشاهدة التحليلات.`
                }
            </div>
            <div class="insight-stats">
                <div class="stat-badge">${sales.length} عملية بيع</div>
                <div class="stat-badge">${totalSales.toFixed(2)} دينار</div>
            </div>
        </div>
        
        <div class="insight-card">
            <div class="insight-header">
                <div class="insight-icon">👥</div>
                <div class="insight-title">صحة قاعدة العملاء</div>
            </div>
            <div class="insight-content">
                ${customers.length > 0 ? 
                    `لديك ${activeCustomers} عميل نشط و${inactiveCustomers} عميل غير نشط (${inactivePercentage}%).` :
                    `أضف عملاءك الأوليين لبدء التحليل.`
                }
            </div>
            <div class="insight-stats">
                <div class="stat-badge">${activeCustomers} نشطين</div>
                <div class="stat-badge">${inactiveCustomers} غير نشطين</div>
            </div>
        </div>
        
        <div class="insight-card">
            <div class="insight-header">
                <div class="insight-icon">💡</div>
                <div class="insight-title">نصيحة سريعة</div>
            </div>
            <div class="insight-content">
                ${getQuickAdvice()}
            </div>
        </div>
    `;
}

function getQuickAdvice() {
    if (customers.length === 0) {
        return "ابدأ بإضافة عملائك الأوليين ثم تسجيل مبيعاتك لمشاهدة تحليلات مفصلة.";
    }
    
    const inactiveRate = (customers.length - customers.filter(c => c.status === 'active').length) / customers.length;
    
    if (inactiveRate > 0.4) {
        return "ركز على استعادة العملاء غير النشطين من خلال رسائل مخصصة وعروض خاصة.";
    } else if (sales.length < customers.length * 0.5) {
        return "حاول زيادة وتيرة الشراء من العملاء الحاليين من خلال عروض موسمية.";
    } else {
        return "أداء ممتاز! فكر في التوسع بإضافة عملاء جدد أو منتجات جديدة.";
    }
}

// إضافة الأحداث المستخدمة في التطبيق
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

window.addEventListener('load', init);

        // إضافة مكتبة SheetJS ديناميكياً إذا لم تكن موجودة
        function loadSheetJS() {
            if (typeof XLSX === 'undefined') {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
                script.onload = function() {
                    showNotification('تم تحميل مكتبة Excel بنجاح!', 'success');
                };
                script.onerror = function() {
                    showNotification('فشل في تحميل مكتبة Excel!', 'error');
                };
                document.head.appendChild(script);
            }
        }

        // تحميل المكتبة عند فتح الصفحة
        window.addEventListener('load', function() {
            loadSheetJS();
        });

        // وظائف الاستيراد والتصدير المطلوبة
        function openExportModal() {
            document.getElementById('exportModal').classList.add('active');
        }

        function openImportModal() {
            document.getElementById('importModal').classList.add('active');
        }

        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
        }

        // وظائف التصدير
        function exportToExcel() {
            if (typeof XLSX === 'undefined') {
                showNotification('⚠️ مكتبة Excel غير متوفرة. جاري تحميلها...', 'error');
                loadSheetJS();
                return;
            }

            try {
                // إنشاء بيانات العملاء لـ Excel
                const customerData = customers.map(customer => {
                    const purchases = getCustomerPurchases(customer.id);
                    return {
                        'الاسم': customer.name,
                        'الهاتف': customer.phone,
                        'البريد الإلكتروني': customer.email || '',
                        'الحالة': customer.status === 'active' ? 'نشط' : 'غير نشط',
                        'ملاحظات': customer.notes || '',
                        'عدد المشتريات': purchases.count,
                        'إجمالي المشتريات': purchases.total,
                        'تاريخ الإضافة': new Date(customer.createdAt).toLocaleDateString('ar-JO')
                    };
                });

                // إنشاء بيانات المبيعات لـ Excel
                const salesData = sales.map(sale => {
                    const customer = customers.find(c => c.id === sale.customerId);
                    return {
                        'العميل': customer ? customer.name : 'عميل محذوف',
                        'المبلغ': parseFloat(sale.amount),
                        'التاريخ': new Date(sale.date).toLocaleDateString('ar-JO'),
                        'الوصف': sale.description || '',
                        'تاريخ التسجيل': new Date(sale.createdAt).toLocaleDateString('ar-JO')
                    };
                });

                // إنشاء workbook مع أوراق متعددة
                const wb = XLSX.utils.book_new();
                
                // ورقة العملاء
                const wsCustomers = XLSX.utils.json_to_sheet(customerData);
                XLSX.utils.book_append_sheet(wb, wsCustomers, 'العملاء');
                
                // ورقة المبيعات
                const wsSales = XLSX.utils.json_to_sheet(salesData);
                XLSX.utils.book_append_sheet(wb, wsSales, 'المبيعات');
                
                // ورقة الإحصائيات
                const statsData = [
                    {'الإحصائية': 'إجمالي العملاء', 'القيمة': customers.length},
                    {'الإحصائية': 'العملاء النشطين', 'القيمة': customers.filter(c => c.status === 'active').length},
                    {'الإحصائية': 'العملاء غير النشطين', 'القيمة': customers.filter(c => c.status === 'inactive').length},
                    {'الإحصائية': 'إجمالي المبيعات', 'القيمة': sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0)},
                    {'الإحصائية': 'عدد عمليات البيع', 'القيمة': sales.length},
                    {'الإحصائية': 'متوسط قيمة البيع', 'القيمة': sales.length > 0 ? sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0) / sales.length : 0}
                ];
                const wsStats = XLSX.utils.json_to_sheet(statsData);
                XLSX.utils.book_append_sheet(wb, wsStats, 'الإحصائيات');

                // حفظ الملف
                XLSX.writeFile(wb, `databuddy_export_${Date.now()}.xlsx`);
                showNotification('تم تصدير البيانات إلى Excel بنجاح!', 'success');
                closeModal('exportModal');
            } catch (error) {
                console.error('Excel export error:', error);
                showNotification('خطأ في تصدير ملف Excel!', 'error');
            }
        }

        function exportToCSV() {
            try {
                let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
                
                // بيانات العملاء
                csvContent += "=== بيانات العملاء ===\n";
                csvContent += "الاسم,الهاتف,البريد الإلكتروني,الحالة,ملاحظات,عدد المشتريات,إجمالي المشتريات,تاريخ الإضافة\n";
                
                customers.forEach(customer => {
                    const purchases = getCustomerPurchases(customer.id);
                    const row = [
                        `"${customer.name}"`,
                        `"${customer.phone}"`,
                        `"${customer.email || ''}"`,
                        `"${customer.status === 'active' ? 'نشط' : 'غير نشط'}"`,
                        `"${customer.notes || ''}"`,
                        purchases.count,
                        purchases.total,
                        `"${new Date(customer.createdAt).toLocaleDateString('ar-JO')}"`
                    ].join(',');
                    csvContent += row + "\n";
                });
                
                csvContent += "\n=== بيانات المبيعات ===\n";
                csvContent += "العميل,المبلغ,التاريخ,الوصف,تاريخ التسجيل\n";
                
                sales.forEach(sale => {
                    const customer = customers.find(c => c.id === sale.customerId);
                    const row = [
                        `"${customer ? customer.name : 'عميل محذوف'}"`,
                        parseFloat(sale.amount),
                        `"${new Date(sale.date).toLocaleDateString('ar-JO')}"`,
                        `"${sale.description || ''}"`,
                        `"${new Date(sale.createdAt).toLocaleDateString('ar-JO')}"`
                    ].join(',');
                    csvContent += row + "\n";
                });
                
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", `databuddy_export_${Date.now()}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                showNotification('تم تصدير البيانات إلى CSV بنجاح!', 'success');
                closeModal('exportModal');
            } catch (error) {
                console.error('CSV export error:', error);
                showNotification('خطأ في تصدير ملف CSV!', 'error');
            }
        }

        function importFromExcel(event) {
            const file = event.target.files[0];
            if (!file) return;

            if (typeof XLSX === 'undefined') {
                showNotification('⚠️ مكتبة Excel غير متوفرة. جاري تحميلها...', 'error');
                loadSheetJS();
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    let importedCustomers = [];
                    let importedSales = [];

                    // قراءة ورقة العملاء
                    if (workbook.Sheets['العملاء']) {
                        const customerSheet = XLSX.utils.sheet_to_json(workbook.Sheets['العملاء']);
                        importedCustomers = customerSheet.map(row => ({
                            id: 'c_' + Date.now() + Math.random().toString(36).substr(2, 9),
                            name: row['الاسم'] || '',
                            phone: row['الهاتف']?.toString() || '',
                            email: row['البريد الإلكتروني'] || '',
                            status: row['الحالة'] === 'نشط' ? 'active' : 'inactive',
                            notes: row['ملاحظات'] || '',
                            createdAt: new Date().toISOString()
                        }));
                    }

                    // قراءة ورقة المبيعات
                    if (workbook.Sheets['المبيعات']) {
                        const salesSheet = XLSX.utils.sheet_to_json(workbook.Sheets['المبيعات']);
                        importedSales = salesSheet.map(row => {
                            const customerName = row['العميل'];
                            const customer = importedCustomers.find(c => c.name === customerName) || customers.find(c => c.name === customerName);
                            return {
                                id: 's_' + Date.now() + Math.random().toString(36).substr(2, 9),
                                customerId: customer ? customer.id : '',
                                amount: row['المبلغ']?.toString() || '0',
                                date: row['التاريخ'] ? new Date(row['التاريخ']).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                                description: row['الوصف'] || '',
                                createdAt: new Date().toISOString()
                            };
                        }).filter(sale => sale.customerId);
                    }

                    if (importedCustomers.length > 0) {
                        customers = [...customers, ...importedCustomers];
                    }
                    
                    if (importedSales.length > 0) {
                        sales = [...sales, ...importedSales];
                    }

                    saveData();
                    renderCustomers();
                    renderSales();
                    updateDashboard();
                    updateCharts();
                    
                    showNotification(`تم استيراد ${importedCustomers.length} عميل و ${importedSales.length} عملية بيع من Excel!`, 'success');
                    closeModal('importModal');
                    
                } catch (error) {
                    console.error('Error importing Excel:', error);
                    showNotification('خطأ في استيراد ملف Excel!', 'error');
                }
            };
            reader.readAsArrayBuffer(file);
        }

        function importFromCSV(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const csvData = e.target.result;
                    // هنا يمكنك إضافة كود معالجة CSV
                    showNotification('وظيفة استيراد CSV قيد التطوير', 'info');
                    closeModal('importModal');
                } catch (error) {
                    console.error('Error importing CSV:', error);
                    showNotification('خطأ في استيراد ملف CSV!', 'error');
                }
            };
            reader.readAsText(file, 'UTF-8');
        }

        // إغلاق النوافذ بالضغط خارجها
        document.addEventListener('click', function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.classList.remove('active');
            }
        });
        