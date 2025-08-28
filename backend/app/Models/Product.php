<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $appends = ['image_url'];

    public function getImageUrlAttribute() {
        // Prefer explicit default image on product
        if (!empty($this->image)) {
            return asset('/uploads/products/small/'.$this->image);
        }

        // Fallback: use the first gallery image if available
        $firstImage = $this->product_images()->orderBy('id','asc')->first();
        if ($firstImage && !empty($firstImage->image)) {
            return asset('/uploads/products/small/'.$firstImage->image);
        }

        return "";
    }

    function product_images() {
        return $this->hasMany(ProductImage::class);
    }

    function product_sizes() {
        return $this->hasMany(ProductSize::class);
    }
}
