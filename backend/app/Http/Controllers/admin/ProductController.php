<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductSize;
use App\Models\TempImage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class ProductController extends Controller
{
    // This method will return all the products
    public function index() {
        $products = Product::orderBy('created_at', 'DESC')->with(['product_images','product_sizes'])->get();
        return response()->json([
            'status'        => 200,
            'data'          => $products
        ],200);
    }

    // This method will store a new product
    public function store(Request $request) {
        // Validate the request
        $validator = Validator::make($request->all(),[
            'title'             => 'required',
            'price'             => 'required|numeric',
            'category'          => 'required|integer',
            'sku'               => 'required|unique:products,sku',
            'is_featured'       => 'required',
            'status'            => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 400,
                'errors'  => $validator->errors()
            ],400);
        }

        // Store the product
        $product                        = new Product();
        $product->title                 = $request->title;
        $product->price                 = $request->price;
        $product->compare_price         = $request->compare_price;
        $product->category_id           = $request->category;
        $product->brand_id              = $request->brand;
        $product->sku                   = $request->sku;
        $product->qty                   = $request->qty;
        $product->description           = $request->description;
        $product->short_description     = $request->short_description;
        $product->status                = $request->status;
        $product->is_featured           = $request->is_featured;
        $product->barcode               = $request->barcode;
        $product->save();

        if (!empty($request->sizes)) {
            foreach ($request->sizes as $sizeId) {
                $productSize                    = new ProductSize();
                $productSize->size_id           = $sizeId;
                $productSize->product_id        = $product->id;
                $productSize->save();
            }
        }

        // Save the product images

        if(!empty($request->gallery)) {
            foreach ($request->gallery as $key => $tempImageId) {
                $tempImage = TempImage::find($tempImageId);

                // Large Thumbnail
                $extArray       = explode('.',$tempImage->name);
                $ext            = end($extArray);
                $rand           = rand(1000,10000);
                $imageName      = $product->id.'-'.$rand.time().'.'.$ext;
                $manager        = new ImageManager(Driver::class);
                $img            = $manager->read(public_path('uploads/temp/'.$tempImage->name));
                $img->scaleDown(1200);
                $img->save(public_path('uploads/products/large/'.$imageName));

                // Small Thumbnail
                $manager        = new ImageManager(Driver::class);
                $img            = $manager->read(public_path('uploads/temp/'.$tempImage->name));
                $img->coverDown(400,460);
                $img->save(public_path('uploads/products/small/'.$imageName));

                $productImage                   = new ProductImage();
                $productImage->image            = $imageName;
                $productImage->product_id       = $product->id;
                $productImage->save();

                if ($key == 0) {
                    $product->image = $imageName;
                    $product->save();
                }
            }
        }

        return response()->json([
            'status'        => 200,
            'message'       => 'Product has been created successfully'
        ],200);
    }

    // This method will return a single product
    public function show($id) {

        $product = Product::with(['product_images','product_sizes'])->find($id);

        if ($product == null) {
            return response()->json([
                'status'        => 404,
                'message'       => 'Product not found'
            ],404);
        }
        $productSizes = $product->product_sizes()->pluck('size_id');
        return response()->json([
            'status'        => 200,
            'data'          => $product,
            'productSizes'  => $productSizes
        ],200);

    }

    // This method will update a product
    public function update($id, Request $request) {
        $product = Product::find($id);

        if ($product == null) {
            return response()->json([
                'status'        => 404,
                'message'       => 'Product not found'
            ],404);
        }

        // Validate the request
        $validator = Validator::make($request->all(),[
            'title'             => 'required',
            'price'             => 'required|numeric',
            'category'          => 'required|integer',
            'sku'               => 'required|unique:products,sku,'.$id.',id',
            'is_featured'       => 'required',
            'status'            => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 400,
                'errors'  => $validator->errors()
            ],400);
        }

        // update the product
        $product->title                 = $request->title;
        $product->price                 = $request->price;
        $product->compare_price         = $request->compare_price;
        $product->category_id           = $request->category;
        $product->brand_id              = $request->brand;
        $product->sku                   = $request->sku;
        $product->qty                   = $request->qty;
        $product->description           = $request->description;
        $product->short_description     = $request->short_description;
        $product->status                = $request->status;
        $product->is_featured           = $request->is_featured;
        $product->barcode               = $request->barcode;
        $product->save();

        if (!empty($request->sizes)) {
            ProductSize::where('product_id',$product->id)->delete();
            foreach ($request->sizes as $sizeId) {
                $productSize                    = new ProductSize();
                $productSize->size_id           = $sizeId;
                $productSize->product_id        = $product->id;
                $productSize->save();
            }
        }

        return response()->json([
            'status'        => 200,
            'message'       => 'Product has been Updated successfully'
        ],200);
    }

    // This method will delete a product
    public function destroy($id) {
        $product = Product::with('product_images')->find($id);

        if ($product == null) {
            return response()->json([
                'status'        => 404,
                'message'       => 'Product not found'
            ],404);
        }

        $product->delete();

        $productImages = $product->product_images;
        if ($productImages && $productImages->count() > 0) {
            foreach ($productImages as $productImage) {
                File::delete(public_path('uploads/products/large/'.$productImage->image));
                File::delete(public_path('uploads/products/small/'.$productImage->image));
            }
        }

        return response()->json([
            'status'        => 200,
            'message'       => 'Product has been deleted successfully'
        ],200);
    }
    public function saveProductImage(Request $request) {
        // Validate the request
        $validator      = Validator::make($request->all(),[
            'image'         => 'required|image|mimes:jpeg,png,jpg,gif',
            'product_id'    => 'required|integer|exists:products,id',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'status'    => 400,
                'errors'    => $validator->errors()
            ],400);
        }

        $image          = $request->file('image');
        $productId      = (int) $request->input('product_id');
        $imageName      = $productId.'-'.time().'.'.$image->extension();

        // Large thumbnail
        $manager        = new ImageManager(Driver::class);

        // Ensure directories exist
        if (!File::exists(public_path('uploads/products/large'))) {
            File::makeDirectory(public_path('uploads/products/large'), 0755, true);
        }
        if (!File::exists(public_path('uploads/products/small'))) {
            File::makeDirectory(public_path('uploads/products/small'), 0755, true);
        }

        $img            = $manager->read($image->getPathname());
        $img->scaleDown(1200);
        $img->save(public_path('uploads/products/large/'.$imageName));

        // Small thumbnail
        $manager        = new ImageManager(Driver::class);
        $img            = $manager->read($image->getPathname());
        $img->coverDown(400,460);
        $img->save(public_path('uploads/products/small/'.$imageName));

        // Insert a record in product_images table
        $productImage                   = new ProductImage();
        $productImage->image            = $imageName;
        $productImage->product_id       = $productId;
        $productImage->save();

        // If product has no default image yet, set this upload as default
        $product = Product::find($productId);
        if ($product && empty($product->image)) {
            $product->image = $imageName;
            $product->save();
        }

        return response()->json([
            'status'    => 200,
            'message'   => 'Image has been uploaded successfully',
            'data'      => [
                'id'            => $productImage->id,
                'image'         => $productImage->image,
                'product_id'    => $productImage->product_id,
                'image_url'     => url('uploads/products/small/'.$imageName),
            ],
        ],200);
    }
    public function updateDefaultImage(Request $request) {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|integer|exists:products,id',
            'image'      => 'required|string',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors(),
            ], 400);
        }

        $product = Product::find($request->product_id);
        if (!$product) {
            return response()->json([
                'status'  => 404,
                'message' => 'Product not found',
            ], 404);
        }

        // Ensure file exists before setting default
        $smallPath = public_path('uploads/products/small/'.$request->image);
        if (!File::exists($smallPath)) {
            return response()->json([
                'status'  => 400,
                'message' => 'Selected image file not found on server',
            ], 400);
        }

        $product->image = $request->image;
        $product->save();

        return response()->json([
            'status'  => 200,
            'message' => 'Product default image changed successfully',
            'data'    => $product->fresh(),
        ], 200);
    }
    public function deleteProductImage($id) {
        $productImage = ProductImage::find($id);
        if ($productImage == null) {
            return response()->json([
                'status'    => 404,
                'message'   => 'Image not found',
            ],404);
        }

        // If this image is the product's current default, switch to another available image
        $product = Product::find($productImage->product_id);
        $wasDefault = $product && $product->image === $productImage->image;

        File::delete(public_path('uploads/products/large/'.$productImage->image));
        File::delete(public_path('uploads/products/small/'.$productImage->image));

        $productImage->delete();

        if ($wasDefault && $product) {
            $replacement = ProductImage::where('product_id', $product->id)->orderBy('id', 'asc')->first();
            $product->image = $replacement ? $replacement->image : null;
            $product->save();
        }

        return response()->json([
            'status'    => 200,
            'message'   => 'Product image deleted successfully',
        ],200);
    }
}
