import React, { useEffect } from 'react';

const Loader = () => {
    useEffect(() => {
        // تحسين SEO: ضبط عنوان ووصف عند ظهور شاشة التحميل
        document.title = 'جاري التحميل...';
        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "جاري تحميل المحتوى، يرجى الانتظار لحظات.";
        document.head.appendChild(newMeta);
        }

        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
    }, []);

    return (
        <div className="text-center py-5" aria-label="جاري التحميل">
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                <span className="visually-hidden">جاري التحميل...</span>
            </div>
            <p className="mt-3 text-muted">يرجى الانتظار، جاري تحميل البيانات...</p>
        </div>
    );
};

export default Loader;