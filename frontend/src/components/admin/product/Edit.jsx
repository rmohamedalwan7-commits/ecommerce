/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState }              from 'react';
import Layout                                                       from '../../common/Layout';
import { Link, useNavigate, useParams }                             from 'react-router-dom';
import { Sidebar }                                                  from '../../common/Sidebar';
import JoditEditor                                                  from 'jodit-react';
import { useForm }                                                  from 'react-hook-form';
import { toast }                                                    from 'react-toastify';
import { adminToken, apiUrl }                                       from '../../common/http';

const Edit = ({ placeholder }) => {
    const editor                            = useRef(null);
    const [content, setContent]             = useState('');
    const [disable, setDisable]             = useState(false);
    const [categories, setCategories]       = useState([]);
    const [brands, setBrands]               = useState([]);
    const [sizesChecked, setSizesChecked]   = useState([]);
    const [sizes, setSizes]                 = useState([]);
    const [productImages, setProductImages] = useState([]);
    const navigate                          = useNavigate();
    const params                            = useParams();

    const config = useMemo(() => ({
        readonly: false,
        placeholder: placeholder || ''
    }), [placeholder]);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: async () => {
        const res = await fetch(`${apiUrl}/products/${params.id}`, {
            method                          : 'GET',
            headers                         : {
            'Content-type'                  : 'application/json',
            'Accept'                        : 'application/json',
            'Authorization'                 : `Bearer ${adminToken()}`
            }
        });
        const result = await res.json();
        setProductImages(result.data.product_images);
        setSizesChecked(result.productSizes);
        reset({
            title                   : result.data.title,
            category                : result.data.category_id,
            brand                   : result.data.brand_id,
            sku                     : result.data.sku,
            qty                     : result.data.qty,
            short_description       : result.data.short_description,
            description             : result.data.description,
            price                   : result.data.price,
            compare_price           : result.data.compare_price,
            barcode                 : result.data.barcode,
            status                  : result.data.status,
            is_featured             : result.data.is_featured,
        });
        }
    });

    useEffect(() => {
        document.title = 'تعديل المنتج | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        fetchCategories();
        fetchBrands();
        fetchSizes();
    }, []);

    const fetchCategories = async () => {
        const res = await fetch(`${apiUrl}/categories`, {
        method                  : 'GET',
        headers                 : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${adminToken()}`
        }
        });
        const result = await res.json();
        setCategories(result.data);
    };

    const fetchBrands = async () => {
        const res = await fetch(`${apiUrl}/brands`, {
        method                      : 'GET',
        headers                     : {
            'Content-type'          : 'application/json',
            'Accept'                : 'application/json',
            'Authorization'         : `Bearer ${adminToken()}`
        }
        });
        const result = await res.json();
        setBrands(result.data);
    };

    const fetchSizes = async () => {
        const res = await fetch(`${apiUrl}/sizes`, {
        method                  : 'GET',
        headers                 : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${adminToken()}`
        }
        });
        const result = await res.json();
        setSizes(result.data);
    };

    const handleFile = async (e) => {
        const file = e?.target?.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("image", file);
        formData.append("product_id", params.id);
        setDisable(true);

        let res;
        try {
        res = await fetch(`${apiUrl}/save-product-image`, {
            method                  : 'POST',
            headers                 : {
            'Accept'                : 'application/json',
            'Authorization'         : `Bearer ${adminToken()}`
            },
            body                    : formData
        });
        } catch (networkError) {
        toast.error('تعذر الاتصال بالخادم. حاول مرة أخرى.');
        setDisable(false);
        if (e?.target) e.target.value = "";
        return;
        }

        let raw = '';
        try {
        raw = await res.text();
        } catch (_) {
        raw = '';
        }

        let result = {};
        try {
        result = raw ? JSON.parse(raw) : {};
        } catch (_) {
        result = { message: raw };
        }

        if (!res.ok || result.status !== 200) {
        const message =
            result?.message ||
            (result?.errors?.image && Array.isArray(result.errors.image)
            ? result.errors.image[0]
            : null) ||
            (result?.errors && typeof result.errors === 'object'
            ? (() => {
                try {
                const first = Object.values(result.errors).flat()[0];
                return typeof first === 'string' ? first : null;
                } catch {
                return null;
                }
            })()
            : null) ||
            'فشل رفع الصورة.';

        toast.error(message);
        setDisable(false);
        if (e?.target) e.target.value = "";
        return;
        }

        setProductImages([...productImages, result.data]);
        setDisable(false);
        if (e?.target) e.target.value = "";
    };

    const changeImage = async (image) => {
        const res = await fetch(`${apiUrl}/change-product-default-image?product_id=${params.id}&image=${image}`, {
        method                          : 'GET',
        headers                         : {
            'Content-type'              : 'application/json',
            'Accept'                    : 'application/json',
            'Authorization'             : `Bearer ${adminToken()}`
        }
        });
        const result = await res.json();
        if (result.status === 200) {
        toast.success("تم تعيين الصورة كافتراضية");
        } else {
        toast.error("حدث خطأ أثناء تعيين الصورة");
        }
    };

    const deleteImage = async (id) => {
        if (confirm("هل أنت متأكد أنك تريد حذف الصورة؟")) {
        const res = await fetch(`${apiUrl}/delete-product-image/${id}`, {
            method                  : 'DELETE',
            headers                 : {
            'Content-type'          : 'application/json',
            'Accept'                : 'application/json',
            'Authorization'         : `Bearer ${adminToken()}`
            }
        });
        const result = await res.json();
        if (result.status === 200) {
            setProductImages(productImages.filter(img => img.id !== id));
            toast.success("تم حذف الصورة بنجاح");
        } else {
            toast.error("تعذر حذف الصورة");
        }
        }
    };

    const saveProduct = async (data) => {
        const formData = {
        ...data,
        description: content,
        sizes: sizesChecked
        };
        setDisable(true);

        const res = await fetch(`${apiUrl}/products/${params.id}`, {
        method                      : 'PUT',
        headers                     : {
            'Content-type'          : 'application/json',
            'Accept'                : 'application/json',
            'Authorization'         : `Bearer ${adminToken()}`
        },
        body: JSON.stringify(formData)
        });
        const result = await res.json();
        setDisable(false);

        if (result.status === 200) {
        toast.success("تم تعديل المنتج بنجاح");
        navigate('/admin/products');
        } else {
        const formErrors = result.errors;
        Object.keys(formErrors).forEach((field) => {
            setError(field, { message: formErrors[field][0] });
        });
        }
    };

        return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">تعديل المنتج</h4>
                    <Link to="/admin/products" className='btn btn-secondary'>العودة</Link>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <form onSubmit={handleSubmit(saveProduct)}>
                        <div className="card shadow-sm border-0">
                            <div className="card-body p-4">
                                <div className="mb-3">
                                    <label className='form-label'>اسم المنتج</label>
                                    <input
                                    {...register('title', { required: 'اسم المنتج مطلوب' })}
                                    type="text"
                                    className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                                    placeholder="مثال: هاتف ذكي"
                                    />
                                    {errors.title && <p className='invalid-feedback'>{errors.title.message}</p>}
                                </div>

                                <div className="row">
                                    <div className="col-md-6">
                                    <label className='form-label'>التصنيف</label>
                                    <select
                                        {...register('category', { required: 'يرجى اختيار التصنيف' })}
                                        className={`form-control ${errors.category ? 'is-invalid' : ''}`}
                                    >
                                        <option value="">اختر التصنيف</option>
                                        {categories.map(category => (
                                        <option key={`category-${category.id}`} value={category.id}>{category.name}</option>
                                        ))}
                                    </select>
                                    {errors.category && <p className='invalid-feedback'>{errors.category.message}</p>}
                                    </div>

                                    <div className="col-md-6">
                                    <label className='form-label'>العلامة التجارية</label>
                                    <select {...register('brand')} className='form-control'>
                                        <option value="">اختر العلامة التجارية</option>
                                        {brands.map(brand => (
                                        <option key={`brand-${brand.id}`} value={brand.id}>{brand.name}</option>
                                        ))}
                                    </select>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className='form-label'>وصف مختصر</label>
                                    <textarea
                                    {...register('short_description')}
                                    className='form-control'
                                    placeholder='اكتب وصفاً مختصراً للمنتج'
                                    rows={3}
                                    ></textarea>
                                </div>

                                <div className="mb-3">
                                    <label className='form-label'>الوصف الكامل</label>
                                    <JoditEditor
                                    ref={editor}
                                    value={content}
                                    config={config}
                                    tabIndex={1}
                                    onBlur={newContent => setContent(newContent)}
                                    />
                                </div>

                                <h3 className='py-3 border-bottom mb-3'>التسعير</h3>
                                <div className="row">
                                    <div className="col-md-6">
                                    <label className='form-label'>السعر</label>
                                    <input
                                        {...register('price', { required: 'السعر مطلوب' })}
                                        className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                                        type="text"
                                        placeholder='مثال: 1500 ج.م'
                                    />
                                    {errors.price && <p className='invalid-feedback'>{errors.price.message}</p>}
                                    </div>

                                    <div className="col-md-6">
                                    <label className='form-label'>السعر قبل الخصم</label>
                                    <input
                                        {...register('compare_price')}
                                        type="text"
                                        placeholder='مثال: 1800 ج.م'
                                        className='form-control'
                                    />
                                    </div>
                                </div>

                                <h3 className='py-3 border-bottom mb-3'>المخزون</h3>
                                <div className="row">
                                    <div className="col-md-6">
                                    <label className='form-label'>رمز المنتج (SKU)</label>
                                    <input
                                        {...register('sku', { required: 'رمز المنتج مطلوب' })}
                                        className={`form-control ${errors.sku ? 'is-invalid' : ''}`}
                                        type="text"
                                        placeholder='مثال: PRD-001'
                                    />
                                    {errors.sku && <p className='invalid-feedback'>{errors.sku.message}</p>}
                                    </div>

                                    <div className="col-md-6">
                                    <label className='form-label'>الباركود</label>
                                    <input
                                        {...register('barcode')}
                                        type="text"
                                        placeholder='مثال: 123456789'
                                        className='form-control'
                                    />
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-6">
                                    <label className='form-label'>الكمية المتوفرة</label>
                                    <input
                                        {...register('qty')}
                                        type="text"
                                        placeholder='مثال: 50'
                                        className='form-control'
                                    />
                                    </div>

                                    <div className="col-md-6">
                                    <label className='form-label'>الحالة</label>
                                    <select
                                        {...register('status', { required: 'يرجى اختيار الحالة' })}
                                        className={`form-control ${errors.status ? 'is-invalid' : ''}`}
                                    >
                                        <option value="">اختر الحالة</option>
                                        <option value="1">نشط</option>
                                        <option value="0">محظور</option>
                                    </select>
                                    {errors.status && <p className='invalid-feedback'>{errors.status.message}</p>}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className='form-label'>هل المنتج مميز؟</label>
                                    <select
                                    {...register('is_featured', { required: 'يرجى تحديد ما إذا كان المنتج مميزاً' })}
                                    className={`form-control ${errors.is_featured ? 'is-invalid' : ''}`}
                                    >
                                    <option value="yes">نعم</option>
                                    <option value="no">لا</option>
                                    </select>
                                    {errors.is_featured && <p className='invalid-feedback'>{errors.is_featured.message}</p>}
                                </div>
                                <div className="mb-3">
                                <label className='form-label'>المقاسات المتوفرة</label>
                                <div>
                                {sizes.map(size => (
                                    <div className="form-check form-check-inline" key={`psize-${size.id}`}>
                                    <input
                                        {...register("sizes")}
                                        checked={sizesChecked.includes(size.id)}
                                        onChange={(e) => {
                                        if (e.target.checked) {
                                            setSizesChecked([...sizesChecked, size.id]);
                                        } else {
                                            setSizesChecked(sizesChecked.filter(sid => sid !== size.id));
                                        }
                                        }}
                                        className="form-check-input"
                                        type="checkbox"
                                        value={size.id}
                                        id={`size-${size.id}`}
                                    />
                                    <label className="form-check-label" htmlFor={`size-${size.id}`}>
                                        {size.name}
                                    </label>
                                    </div>
                                ))}
                                </div>
                                </div>
                                <h3 className='py-3 border-bottom mb-3'>معرض الصور</h3>
                                <div className="mb-3">
                                    <label className='form-label'>رفع صورة</label>
                                    <input
                                    onChange={handleFile}
                                    type="file"
                                    className='form-control'
                                    />
                                </div>
                                <div className="row">
                                    {productImages.map((productImage, index) => (
                                    <div className="col-md-3 mb-4" key={`image-${index}`}>
                                        <div className='card shadow-sm'>
                                        <img src={productImage.image_url} alt={`صورة المنتج ${index + 1}`} className='w-100' />
                                        </div>
                                        <button
                                        type='button'
                                        className='btn btn-danger mt-2 w-100'
                                        onClick={() => deleteImage(productImage.id)}
                                        >
                                        حذف الصورة
                                        </button>
                                        <button
                                        type='button'
                                        className='btn btn-secondary mt-2 w-100'
                                        onClick={() => changeImage(productImage.image)}
                                        >
                                        تعيين كافتراضية
                                        </button>
                                    </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button disabled={disable} type='submit' className='btn btn-primary mt-4 mb-5 w-100'>
                            حفظ التعديلات
                        </button>
                    </form>
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default Edit;