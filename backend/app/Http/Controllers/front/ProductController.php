<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * جلب قائمة المنتجات مع إمكانية التصفية حسب التصنيف أو العلامة التجارية
     */
    public function getProducts(Request $request)
    {
        $products = Product::orderBy('created_at', 'DESC')
            ->where('status', 1);

        // تصفية حسب التصنيفات
        if (!empty($request->category)) {
            $catArray = explode(',', $request->category);
            $products = $products->whereIn('category_id', $catArray);
        }

        // تصفية حسب العلامات التجارية
        if (!empty($request->brand)) {
            $brandArray = explode(',', $request->brand);
            $products = $products->whereIn('brand_id', $brandArray);
        }

        $products = $products->get();

        return response()->json([
            'status' => 200,
            'data' => $products
        ]);
    }

    /**
     * جلب أحدث المنتجات
     */
    public function latestProducts()
    {
        $products = Product::orderBy('created_at', 'DESC')
            ->where('status', 1)
            ->limit(8)
            ->get();

        return response()->json([
            'status' => 200,
            'data' => $products
        ]);
    }

    /**
     * جلب المنتجات المميزة
     */
    public function featuredProducts()
    {
        $products = Product::orderBy('created_at', 'DESC')
            ->where('status', 1)
            ->where('is_featured', 'yes')
            ->limit(8)
            ->get();

        return response()->json([
            'status' => 200,
            'data' => $products
        ]);
    }

    /**
     * جلب التصنيفات النشطة
     */
    public function getCategories()
    {
        $categories = Category::orderBy('name', 'ASC')
            ->where('status', 1)
            ->get();

        return response()->json([
            'status' => 200,
            'data' => $categories
        ]);
    }

    /**
     * جلب العلامات التجارية النشطة
     */
    public function getBrands()
    {
        $brands = Brand::orderBy('name', 'ASC')
            ->where('status', 1)
            ->get();

        return response()->json([
            'status' => 200,
            'data' => $brands
        ]);
    }

    /**
     * جلب تفاصيل منتج واحد حسب المعرف
     */
    public function getProduct($id)
    {
        $product = Product::with(['product_images', 'product_sizes.size'])->find($id);

        if (!$product) {
            return response()->json([
                'status' => 404,
                'message' => 'المنتج غير موجود'
            ]);
        }

        return response()->json([
            'status' => 200,
            'data' => $product
        ]);
    }
}
