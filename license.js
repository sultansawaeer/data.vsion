class LicenseManager {
    constructor() {
        this.licenseKey = this.getStoredLicense();
        this.serverFingerprint = this.generateFingerprint();
        this.isActivated = this.validateLicense();
        
        if (!this.isActivated) {
            this.showActivationScreen();
        } else {
            this.initializeApp();
        }
    }

    generateFingerprint() {
        const data = {
            domain: window.location.hostname,
            path: window.location.pathname,
            origin: window.location.origin,
            timestamp: Math.floor(Date.now() / 1000 / 3600 / 24) // يتغير يومياً
        };
        return btoa(JSON.stringify(data));
    }

    getStoredLicense() {
        return localStorage.getItem('databuddy_license');
    }

    validateLicense() {
        if (!this.licenseKey) {
            return false;
        }
        
        try {
            const decoded = atob(this.licenseKey);
            const fingerprint = decoded.replace("DATABUDDY_SECRET_2024", "");
            const currentFingerprint = this.serverFingerprint;
            
            return fingerprint === currentFingerprint;
        } catch (error) {
            return false;
        }
    }

    showActivationScreen() {
        if (sessionStorage.getItem('activation_in_progress') === 'true') {
            return;
        }
        
        document.body.style.cssText = `
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background: linear-gradient(135deg, #0a0a0f 0%, #1a1a24 100%);
            color: white;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
        `;
        
        document.body.innerHTML = `
            <div style="
                text-align: center;
                padding: 40px;
                border: 2px solid #c9a961;
                border-radius: 20px;
                max-width: 600px;
                width: 100%;
                background: linear-gradient(135deg, rgba(26, 26, 36, 0.95) 0%, rgba(24, 24, 31, 0.98) 100%);
                box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5);
                backdrop-filter: blur(10px);
            ">
                <div style="font-size: 48px; margin-bottom: 20px;">🔒</div>
                <h1 style="color: #c9a961; margin-bottom: 10px; font-size: 28px;">تفعيل DataBuddy</h1>
                <p style="margin-bottom: 30px; opacity: 0.8; font-size: 16px;">الرجاء التواصل مع المطور لتفعيل النظام</p>
                
                <div style="
                    background: rgba(45, 45, 58, 0.8);
                    padding: 20px;
                    border-radius: 12px;
                    margin: 25px 0;
                    border: 1px solid rgba(201, 169, 97, 0.3);
                ">
                    <p style="margin-bottom: 10px; color: #c9a961; font-weight: bold;">كود التفعيل:</p>
                    <div style="
                        background: rgba(0, 0, 0, 0.4);
                        padding: 15px;
                        border-radius: 8px;
                        border: 1px solid #c9a961;
                        margin-bottom: 15px;
                    ">
                        <strong style="word-break: break-all; font-size: 14px; font-family: monospace;">${this.serverFingerprint}</strong>
                    </div>
                    <small style="opacity: 0.6;">انسخ هذا الكود وأرسله للمطور</small>
                </div>
                
                <div style="margin: 25px 0;">
                    <input type="text" 
                           id="activationKey" 
                           placeholder="أدخل مفتاح التفعيل هنا..." 
                           style="
                                width: 100%;
                                padding: 15px;
                                border: 2px solid #2d2d3a;
                                border-radius: 10px;
                                background: rgba(45, 45, 58, 0.8);
                                color: white;
                                font-size: 16px;
                                text-align: center;
                                transition: all 0.3s ease;
                           "
                           onfocus="this.style.borderColor='#c9a961'; this.style.boxShadow='0 0 20px rgba(201, 169, 97, 0.3)';"
                           onblur="this.style.borderColor='#2d2d3a'; this.style.boxShadow='none';"
                    >
                </div>
                
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    <button onclick="licenseManager.activateEnteredKey()" 
                            style="
                                background: linear-gradient(135deg, #c9a961 0%, #a8894d 100%);
                                color: black;
                                padding: 15px 35px;
                                border: none;
                                border-radius: 10px;
                                cursor: pointer;
                                font-size: 16px;
                                font-weight: bold;
                                transition: all 0.3s ease;
                                min-width: 150px;
                            "
                            onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 10px 20px rgba(201, 169, 97, 0.4)';"
                            onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none';"
                    >
                        🔑 تفعيل
                    </button>
                    
                    <button onclick="licenseManager.copyActivationCode()" 
                            style="
                                background: transparent;
                                color: #c9a961;
                                padding: 15px 25px;
                                border: 2px solid #c9a961;
                                border-radius: 10px;
                                cursor: pointer;
                                font-size: 14px;
                                transition: all 0.3s ease;
                            "
                            onmouseover="this.style.background='rgba(201, 169, 97, 0.1)';"
                            onmouseout="this.style.background='transparent';"
                    >
                        📋 نسخ الكود
                    </button>

                    <button onclick="licenseManager.showHelp()" 
                            style="
                                background: transparent;
                                color: #8b5cf6;
                                padding: 15px 25px;
                                border: 2px solid #8b5cf6;
                                border-radius: 10px;
                                cursor: pointer;
                                font-size: 14px;
                                transition: all 0.3s ease;
                            "
                            onmouseover="this.style.background='rgba(139, 92, 246, 0.1)';"
                            onmouseout="this.style.background='transparent';"
                    >
                        ❓ مساعدة
                    </button>
                </div>
                
                <div style="margin-top: 25px; padding: 15px; background: rgba(45, 45, 58, 0.5); border-radius: 8px;">
                    <p style="font-size: 12px; opacity: 0.7; margin: 0;">
                        💡 أرسل كود التفعيل للمطور وسيرسل لك مفتاح التفعيل
                    </p>
                </div>

                <!-- قسم المساعدة (مخفي بشكل افتراضي) -->
                <div id="helpSection" style="display: none; margin-top: 20px; padding: 20px; background: rgba(45, 45, 58, 0.8); border-radius: 12px; text-align: right;">
                    <h3 style="color: #8b5cf6; margin-bottom: 15px;">❓ تعليمات التفعيل</h3>
                    <ol style="text-align: right; padding-right: 20px; margin: 0;">
                        <li style="margin-bottom: 10px;">انقر على "نسخ الكود"</li>
                        <li style="margin-bottom: 10px;">أرسل الكود للمطور عبر الواتساب أو البريد</li>
                        <li style="margin-bottom: 10px;">المطور سيرسل لك مفتاح التفعيل</li>
                        <li style="margin-bottom: 10px;">الصق المفتاح في الحقل الأعلى وانقر "تفعيل"</li>
                        <li>إذا خرجت من الموقع، عُد وستظهر هذه الشاشة مرة أخرى حتى التفعيل</li>
                    </ol>
                    <button onclick="licenseManager.hideHelp()" style="margin-top: 15px; background: #8b5cf6; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;">
                        إغلاق التعليمات
                    </button>
                </div>
            </div>
        `;
    }

    activateEnteredKey() {
        const keyInput = document.getElementById('activationKey');
        const key = keyInput.value.trim();
        
        if (!key) {
            this.showMessage('الرجاء إدخال مفتاح التفعيل!', 'error');
            return;
        }
        
        sessionStorage.setItem('activation_in_progress', 'true');
        
        if (this.activateLicense(key)) {
            this.showMessage('✅ تم التفعيل بنجاح! جاري إعادة التحميل...', 'success');
            setTimeout(() => {
                sessionStorage.removeItem('activation_in_progress');
                location.reload();
            }, 2000);
        } else {
            this.showMessage('❌ مفتاح التفعيل غير صحيح! تأكد من المفتاح وحاول مرة أخرى.', 'error');
            keyInput.style.borderColor = '#fb7185';
            keyInput.style.boxShadow = '0 0 20px rgba(251, 113, 133, 0.3)';
            sessionStorage.removeItem('activation_in_progress');
        }
    }

    activateLicense(key) {
        try {
            const decoded = atob(key);
            const fingerprint = decoded.replace("DATABUDDY_SECRET_2024", "");
            const currentFingerprint = this.serverFingerprint;
            
            if (fingerprint === currentFingerprint) {
                localStorage.setItem('databuddy_license', key);
                localStorage.setItem('databuddy_activated', 'true');
                localStorage.setItem('databuddy_activation_date', new Date().toISOString());
                return true;
            }
        } catch (error) {
            console.error('خطأ في فك تشفير المفتاح:', error);
        }
        return false;
    }

    copyActivationCode() {
        const tempInput = document.createElement('textarea');
        tempInput.value = this.serverFingerprint;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        
        this.showMessage('✅ تم نسخ كود التفعيل! يمكنك الآن إرساله للمطور.', 'success');
    }

    showHelp() {
        const helpSection = document.getElementById('helpSection');
        helpSection.style.display = 'block';
    }

    hideHelp() {
        const helpSection = document.getElementById('helpSection');
        helpSection.style.display = 'none';
    }

    initializeApp() {
        console.log('✅ DataBuddy مفعل ومستعد للاستخدام!');
        
        this.addLicenseManagement();
    }

    addLicenseManagement() {
        setTimeout(() => {
            const navTabs = document.querySelector('.nav-tabs');
            if (navTabs) {
                const licenseBtn = document.createElement('button');
                licenseBtn.className = 'tab-btn';
                licenseBtn.innerHTML = '🔐 الترخيص';
                licenseBtn.onclick = () => this.showLicenseInfo();
                navTabs.appendChild(licenseBtn);
            }
        }, 1000);
    }

    showLicenseInfo() {
        const activationDate = localStorage.getItem('databuddy_activation_date');
        const domain = window.location.hostname;
        
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            backdrop-filter: blur(10px);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;
        
        modal.innerHTML = `
            <div style="
                background: linear-gradient(135deg, var(--dark-700) 0%, var(--dark-600) 100%);
                padding: 30px;
                border-radius: 20px;
                border: 1px solid rgba(201, 169, 97, 0.3);
                max-width: 500px;
                width: 90%;
                text-align: center;
            ">
                <h2 style="color: var(--primary); margin-bottom: 20px;">🔐 معلومات الترخيص</h2>
                
                <div style="text-align: right; margin-bottom: 20px;">
                    <p><strong>الحالة:</strong> <span style="color: var(--success);">✅ مفعل</span></p>
                    <p><strong>النطاق:</strong> ${domain}</p>
                    <p><strong>تاريخ التفعيل:</strong> ${activationDate ? new Date(activationDate).toLocaleString('ar-JO') : 'غير معروف'}</p>
                </div>
                
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="
                            background: var(--primary);
                            color: var(--dark);
                            padding: 12px 30px;
                            border: none;
                            border-radius: 10px;
                            cursor: pointer;
                            font-weight: bold;
                        ">
                    إغلاق
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    showMessage(message, type = 'info') {
        const existingMessage = document.getElementById('licenseMessage');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.id = 'licenseMessage';
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'error' ? 'rgba(251, 113, 133, 0.9)' : 
                         type === 'success' ? 'rgba(45, 212, 191, 0.9)' : 'rgba(201, 169, 97, 0.9)'};
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            font-weight: bold;
            z-index: 10000;
            backdrop-filter: blur(10px);
            border: 1px solid ${type === 'error' ? '#fb7185' : 
                             type === 'success' ? '#2dd4bf' : '#c9a961'};
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        `;
        
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 4000);
    }

    deactivate() {
        localStorage.removeItem('databuddy_license');
        localStorage.removeItem('databuddy_activated');
        localStorage.removeItem('databuddy_activation_date');
        sessionStorage.removeItem('activation_in_progress');
        location.reload();
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            transform: translate(-50%, -100px);
            opacity: 0;
        }
        to {
            transform: translate(-50%, 0);
            opacity: 1;
        }
    }
    
    #licenseMessage {
        animation: slideDown 0.3s ease;
    }
`;
document.head.appendChild(style);

const licenseManager = new LicenseManager();