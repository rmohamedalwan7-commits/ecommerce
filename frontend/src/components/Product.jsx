/* eslint-disable no-unused-vars */
import React, { useContext, useEffect, useState }                                   from 'react';
import Layout                                                                       from './common/Layout';
import { Link, useParams }                                                          from 'react-router-dom';
import { Swiper, SwiperSlide }                                                      from 'swiper/react';
import { Thumbs, FreeMode, Navigation }                                             from 'swiper/modules';
import { Rating }                                                                   from 'react-simple-star-rating';
import Tab                                                                          from 'react-bootstrap/Tab';
import Tabs                                                                         from 'react-bootstrap/Tabs';
import { apiUrl }                                                                   from './common/http';
import { CartContext }                                                              from './context/Cart';
import { toast }                                                                    from 'react-toastify';
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import SEO                                                                          from './common/SEO';

const Product = () => {
    const [thumbsSwiper, setThumbsSwiper]           = useState(null);
    const [rating, setRating]                       = useState(4);
    const [product, setProduct]                     = useState([]);
    const [productImages, setProductImages]         = useState([]);
    const [productSizes, setProductSizes]           = useState([]);
    const [sizeSelected, setSizeSelected]           = useState(null);
    const params                                    = useParams();
    const { addToCart }                             = useContext(CartContext);

    const fetchProduct = () => {
        fetch(`${apiUrl}/get-product/${params.id}`, {
        method                              : 'GET',
        headers                             : {
            'Content-type'                  : 'application/json',
            'Accept'                        : 'application/json',
        }
        })
        .then(res => res.json())
        .then(result => {
            if (result.status === 200) {
            setProduct(result.data);
            setProductImages(result.data.product_images);
            setProductSizes(result.data.product_sizes);
            } else {
            toast.error("تعذر تحميل بيانات المنتج، يرجى المحاولة لاحقًا");
            }
        });
    };

    const handleAddToCart = () => {
        if (productSizes.length > 0) {
        if (sizeSelected === null) {
            toast.error("الرجاء اختيار المقاس قبل الإضافة إلى السلة");
        } else {
            addToCart(product, sizeSelected);
            toast.success("تمت إضافة المنتج إلى السلة بنجاح 🎉");
        }
        } else {
        addToCart(product, null);
        toast.success("تمت إضافة المنتج إلى السلة بنجاح 🎉");
        }
    };

    useEffect(() => {
        fetchProduct();

        // إعدادات اللغة والاتجاه
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        // تحسين SEO
        document.title = `${product.title_ar || "تفاصيل المنتج"} | اسم الموقع`;

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
        metaDesc.setAttribute("content", product.description_ar || "وصف المنتج");
        } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = product.description_ar || "وصف المنتج";
        document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
        const keywordsMeta = document.createElement("meta");
        keywordsMeta.name = "keywords";
        keywordsMeta.content = `${product.title_ar}, شراء ${product.title_ar}, سعر ${product.title_ar}`;
        document.head.appendChild(keywordsMeta);
        }
    }, [product]);

    return (
        <Layout>
        <div className='container product-detail'>
            <div className="row">
                <div className="col-md-12">
                    <nav aria-label="breadcrumb">
                        <ol className='breadcrumb'>
                            <li className='breadcrumb-item'><Link to="/">الرئيسية</Link></li>
                            <li className='breadcrumb-item'><Link to="/shop">المتجر</Link></li>
                            <li className='breadcrumb-item active' aria-current="page">{product.title_ar || "اسم المنتج"}</li>
                        </ol>
                    </nav>
                </div>
            </div>

            <div className="row mb-5">
                <div className="col-md-5">
                    <div className="row">
                        <div className="col-2">
                            <Swiper
                            style={{
                                '--swiper-navigation-color': '#000',
                                '--swiper-pagination-color': '#000',
                            }}
                            onSwiper={setThumbsSwiper}
                            loop={true}
                            direction="vertical"
                            spaceBetween={10}
                            slidesPerView={6}
                            freeMode={true}
                            watchSlidesProgress={true}
                            modules={[FreeMode, Navigation, Thumbs]}
                            className="mySwiper mt-2"
                            >
                            {productImages && productImages.map(product_image => (
                                <SwiperSlide key={`image-sm-${product_image.id}`}>
                                <div className='content'>
                                    <img
                                    src={product_image.image_url}
                                    alt={`صورة المنتج: ${product.title_ar || 'منتج بدون اسم'}`}
                                    height={100}
                                    className='w-100'
                                    />
                                </div>
                                </SwiperSlide>
                            ))}
                            </Swiper>
                        </div>

                        <div className="col-10">
                            <SEO
                                title={`${product.title_ar || product.title || 'تفاصيل المنتج'} | اسم الموقع`}
                                description={(product.description && String(product.description).slice(0, 150)) || 'تفاصيل المنتج من متجرنا'}
                                canonical={typeof window !== 'undefined' ? window.location.href : ''}
                                image={product.image_url || (productImages[0] && productImages[0].image_url) || ''}
                            />
                            <Swiper
                            style={{
                                '--swiper-navigation-color': '#000',
                                '--swiper-pagination-color': '#000',
                            }}
                            loop={true}
                            spaceBetween={0}
                            navigation={true}
                            thumbs={thumbsSwiper ? { swiper: thumbsSwiper } : undefined}
                            modules={[FreeMode, Navigation, Thumbs]}
                            className="mySwiper2"
                            >
                            {productImages && productImages.map(product_image => (
                                <SwiperSlide key={`image-${product_image.id}`}>
                                <div className='content'>
                                    <img
                                    src={product_image.image_url}
                                    alt={`صورة المنتج: ${product.title_ar || 'منتج بدون اسم'}`}
                                    className='w-100'
                                    style={{ maxHeight: '640px', objectFit: 'contain' }}
                                    />
                                </div>
                                </SwiperSlide>
                            ))}
                            </Swiper>
                        </div>
                    </div>
                </div>

                <div className="col-md-7">
                    <h2>{product.title_ar || product.title}</h2>
                    <div className='d-flex'>
                        <Rating
                            size={20}
                            readonly
                            initialValue={rating}
                        />
                        <span className='pt-1 ps-2'>10 تقييمات</span>
                    </div>

                    <div className="price h3 py-3">
                        {product.price} ج.م &nbsp;
                        {product.compare_price && (
                            <span className='text-decoration-line-through text-muted'>
                            {product.compare_price} ج.م
                            </span>
                        )}
                    </div>

                    <div>
                        {product.short_description_ar || product.short_description}
                    </div>

                    <div className='pt-3'>
                        <strong>اختر المقاس</strong>
                        <div className='sizes pt-2'>
                            {productSizes.length === 0 && (
                            <p className="text-muted">لا توجد مقاسات متاحة لهذا المنتج.</p>
                            )}
                            {productSizes && productSizes.map(product_size => (
                            <button
                                key={`p-size-${product_size.id}`}
                                onClick={() => setSizeSelected(product_size.size.name)}
                                className={`btn btn-size me-2 ${sizeSelected === product_size.size.name ? 'active' : ''}`}
                                aria-label={`اختر المقاس ${product_size.size.name}`}
                            >
                                {product_size.size.name}
                            </button>
                            ))}
                        </div>
                    </div>

                    <div className="add-to-cart my-4">
                        <button
                            onClick={handleAddToCart}
                            className='btn btn-primary text-uppercase'
                        >
                            أضف إلى السلة
                        </button>
                    </div>

                    <hr />
                    <div>
                        <strong>رمز المنتج (SKU): </strong> {product.sku}
                    </div>
                </div>
            </div>

            <div className='row pb-5'>
                <div className='col-md-12'>
                    <Tabs
                    defaultActiveKey="description"
                    id="uncontrolled-tab-example"
                    className='mb-3'
                    >
                    <Tab eventKey="description" title="الوصف">
                        <div dangerouslySetInnerHTML={{ __html: product.description_ar || product.description }} />
                    </Tab>
                    <Tab eventKey="reviews" title="المراجعات (10)">
                        <p>لا توجد مراجعات فعلية بعد.</p>
                    </Tab>
                    </Tabs>
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default Product;