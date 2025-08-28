<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\ShippingCharge;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ShippingController extends Controller
{
    public function getShipping(Request $request) {
    $state = trim($request->get('state'));

    if (!$state) {
        return response()->json([
            'status'        => 400,
            'message'       => 'اسم المحافظة مطلوب لحساب الشحن'
        ], 400);
    }

    $shipping = ShippingCharge::where('state', $state)->first();

    if (!$shipping) {
        return response()->json([
            'status'        => 404,
            'message'       => 'لا توجد بيانات شحن لهذه المحافظة'
        ], 404);
    }

    return response()->json([
        'status'    => 200,
        'data'      => $shipping
    ], 200);
}


    public function updateShipping(Request $request) {
        $validator = Validator::make($request->all(), [
            'shipping_charge' => 'required|numeric',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'    => 400,
                'errors'    => $validator->errors()
            ], 400);
        }

        ShippingCharge::updateOrInsert([
            'id'                => 1
        ],[
            'shipping_charge'   => $request->shipping_charge
        ]);

        return response()->json([
                'status'        => 200,
                'message'       => 'Shipping saved successfully.'
            ], 200);
    }
}
