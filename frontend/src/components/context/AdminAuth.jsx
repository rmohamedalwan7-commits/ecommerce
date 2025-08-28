import { createContext, useState, useEffect } from "react";

/**
 * السياق العام لحالة تسجيل دخول المدير
 */
export const AdminAuthContext = createContext();

/**
 * مكون مزوّد لحالة تسجيل الدخول الخاصة بالمدير
 * @param {ReactNode} children - المكونات الفرعية التي تحتاج الوصول للسياق
 */
export const AdminAuthProvider = ({ children }) => {
    // تهيئة متزامنة من localStorage لتفادي إعادة التوجيه قبل التحميل
    const [user, setUser] = useState(() => {
        try {
            const raw = localStorage.getItem('adminInfo');
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            console.error("خطأ أثناء قراءة بيانات المدير من localStorage:", error);
            return null;
        }
    });

    // تحميل/مزامنة احتياطية عند أول تحميل
    useEffect(() => {
        try {
            const raw = localStorage.getItem('adminInfo');
            const parsed = raw ? JSON.parse(raw) : null;
            setUser(parsed);
        } catch (error) {
            console.error("خطأ أثناء تحليل بيانات المدير من localStorage:", error);
            setUser(null);
        }
    }, []);

    /**
     * تسجيل الدخول وتحديث الحالة
     * @param {object} user - بيانات المدير
     */
    const login = (user) => {
        try {
            localStorage.setItem('adminInfo', JSON.stringify(user));
            setUser(user);
        } catch (error) {
            console.error("فشل حفظ بيانات المدير في localStorage:", error);
        }
    };

    /**
     * تسجيل الخروج وحذف البيانات
     */
    const logout = () => {
        localStorage.removeItem('adminInfo');
        setUser(null);
    };

    return (
        <AdminAuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AdminAuthContext.Provider>
    );
};
