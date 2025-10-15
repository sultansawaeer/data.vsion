class KeyGenerator {
    constructor() {
        this.secret = "DATABUDDY_SECRET_2024";
    }
    
    generateKey(clientCode) {
        if (!clientCode || typeof clientCode !== 'string') {
            throw new Error('كود التفعيل غير صالح');
        }
        
        const cleanCode = clientCode.trim();
        
        const licenseKey = btoa(cleanCode + this.secret);
        
        return {
            clientCode: cleanCode,
            licenseKey: licenseKey,
            timestamp: new Date().toISOString()
        };
    }
    
    validateKey(licenseKey, clientCode) {
        try {
            const decoded = atob(licenseKey);
            const expected = clientCode + this.secret;
            return decoded === expected;
        } catch (error) {
            return false;
        }
    }
    
    interactiveGenerate() {
        const clientCode = prompt('أدخل كود التفعيل من العميل:');
        if (clientCode) {
            try {
                const result = this.generateKey(clientCode);
                console.log('🎯 تم إنشاء المفتاح بنجاح!');
                console.log('📋 كود العميل:', result.clientCode);
                console.log('🔑 مفتاح التفعيل:', result.licenseKey);
                console.log('⏰ وقت الإنشاء:', result.timestamp);
                
                navigator.clipboard.writeText(result.licenseKey).then(() => {
                    console.log('✅ تم نسخ المفتاح إلى الحافظة!');
                    alert('✅ تم إنشاء المفتاح ونسخه تلقائياً!\n\nالكود: ' + result.clientCode + '\nالمفتاح: ' + result.licenseKey);
                });
                
                return result;
            } catch (error) {
                console.error('❌ خطأ:', error.message);
                alert('❌ خطأ: ' + error.message);
            }
        }
    }
}

const keyGenerator = new KeyGenerator();
