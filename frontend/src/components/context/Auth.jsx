import { createContext, useState, useEffect } from "react";

/**
 * السياق العام لحالة تسجيل دخول المستخدم
 */
export const AuthContext = createContext();

/**
 * مكون مزوّد لحالة تسجيل الدخول الخاصة بالمستخدم
 * @param {ReactNode} children - المكونات الفرعية التي تحتاج الوصول للسياق
 */
export const AuthProvider = ({ children }) => {
    // تهيئة متزامنة من localStorage لتفادي إعادة التوجيه قبل التحميل
    const [user, setUser] = useState(() => {
        try {
            const raw = localStorage.getItem('userInfo');
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            console.error("خطأ أثناء قراءة بيانات المستخدم من localStorage:", error);
            return null;
        }
    });

    // تحميل/مزامنة احتياطية عند أول تحميل (في حال تغيّر التخزين)
    useEffect(() => {
        try {
            const raw = localStorage.getItem('userInfo');
            const parsed = raw ? JSON.parse(raw) : null;
            setUser(parsed);
        } catch (error) {
            console.error("خطأ أثناء تحليل بيانات المستخدم من localStorage:", error);
            setUser(null);
        }
    }, []);

    /**
     * تسجيل الدخول وتحديث الحالة
     * @param {object} user - بيانات المستخدم
     */
    const login = (user) => {
        try {
            localStorage.setItem('userInfo', JSON.stringify(user));
            setUser(user);
        } catch (error) {
            console.error("فشل حفظ بيانات المستخدم في localStorage:", error);
        }
    };

    /**
     * تسجيل الخروج وحذف البيانات
     */
    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};