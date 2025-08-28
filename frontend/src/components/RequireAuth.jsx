import { useContext, useEffect }                from "react";
import { Navigate }                             from "react-router-dom";
import { AuthContext }                          from "./context/Auth";

export const RequireAuth = ({ children }) => {
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user) {
        document.title = "تسجيل الدخول مطلوب | متجرك الإلكتروني";

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
            metaDesc.setAttribute("content", "يجب تسجيل الدخول للوصول إلى هذه الصفحة.");
        } else {
            const newMeta   = document.createElement("meta");
            newMeta.name    = "description";
            newMeta.content = "يجب تسجيل الدخول للوصول إلى هذه الصفحة.";
            document.head.appendChild(newMeta);
        }
        }
    }, [user]);

    if (!user) {
        return <Navigate to="/account/login" replace />;
    }

    return children;
};