// عنوان واجهة برمجة التطبيقات (API)
export const apiUrl = 'http://127.0.0.1:8000/api';

/**
 * دالة مساعدة لتحليل بيانات JSON من localStorage بأمان
 * @param {string} key - اسم المفتاح داخل localStorage
 * @returns {object|null} - البيانات المحللة أو null إذا فشل التحليل
 */
const safeParse = (key) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        console.error(`خطأ أثناء تحليل ${key} من localStorage:`, error);
        return null;
    }
};

/**
 * جلب رمز الدخول الخاص بالمدير من localStorage
 * @returns {string|null} - رمز الدخول أو null إذا لم يكن موجودًا
 */
export const adminToken = () => {
    const data = safeParse('adminInfo');
    return data?.token || null;
};

/**
 * جلب رمز الدخول الخاص بالمستخدم من localStorage
 * @returns {string|null} - رمز الدخول أو null إذا لم يكن موجودًا
 */
export const userToken = () => {
    const data = safeParse('userInfo');
    return data?.token || null;
};

export const STRIPE_PUBLIC_KEY='pk_test_51S0gGHHM9HEc3KdRGHgbb6uJkHcLbAnOVlAh2HFe7TEnEa1lV9prNDzxVMDxCvDJS7qtoW7PVyVAQK8Z1rPizRxj005bOmyHvV'
