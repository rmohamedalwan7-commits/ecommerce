import React, { useEffect } from 'react';

/**
 * مكون لعرض رسالة عند عدم توفر بيانات
 * @param {string} text - النص المعروض للمستخدم
 */
const Nostate = ({ text = 'لا توجد بيانات متاحة حالياً' }) => {
    useEffect(() => {
        // تحسين SEO: ضبط عنوان ووصف الصفحة عند عرض الحالة الفارغة
        document.title = 'لا توجد بيانات | متجر إلكتروني';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "لم يتم العثور على بيانات لعرضها في الوقت الحالي.";
        document.head.appendChild(newMeta);
        }
    }, []);

    return (
        <div className="text-center py-5" aria-label="رسالة عدم توفر بيانات">
            <div className="alert alert-warning" role="alert">
                {text}
            </div>
        </div>
    );
};

export default Nostate;
