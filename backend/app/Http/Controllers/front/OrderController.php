<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ShippingCharge;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Stripe\Stripe;
use Stripe\PaymentIntent;

class OrderController extends Controller
{
    public function saveOrder(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'      => ['required', 'regex:/^[\p{Arabic}a-zA-Z\s]+$/u', 'min:3', 'max:50'],
            'email'     => ['nullable', 'email'],
            'mobile'    => ['required', 'regex:/^01[0-9]{9}$/'],
            'address'   => [
                'required',
                'string',
                'min:5',
                'max:255',
                function ($attribute, $value, $fail) {
                    $hasNumber = preg_match('/\d+/', $value);
                    $hasText   = preg_match('/[^\d\s]+/u', $value);
                    if (!$hasNumber || !$hasText) {
                        $fail('العنوان يجب أن يحتوي على اسم شارع ورقم منزل أو عمارة');
                    }
                }
            ],
            'zip'               => ['required', 'digits:5'],
            'state'             => ['required', 'string'],
            'city'              => ['required', 'string'],
            'sub_total'         => ['required', 'numeric', 'min:0'],
            'cart'              => ['required', 'array', 'min:1'],
            'status'            => ['required', 'in:قيد المراجعة,تم الشحن,تم التسليم,ملغي'],
            'payment_status'    => ['required', 'in:مدفوع,غير مدفوع'],

        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }

        $cleanAddress = preg_replace('/\s+/', ' ', trim($request->address));

        $shipping = ShippingCharge::getChargeFor($request->state, 50);

        $grandTotal = $request->sub_total + $shipping - ($request->discount ?? 0);

        $order                      = new Order();
        $order->name                = trim($request->name);
        $order->email               = $request->email;
        $order->address             = $cleanAddress;
        $order->mobile              = trim($request->mobile);
        $order->state               = trim($request->state);
        $order->zip                 = trim($request->zip);
        $order->city                = trim($request->city);
        $order->subtotal            = $request->sub_total;
        $order->discount            = $request->discount ?? 0;
        $order->shipping            = $shipping;
        $order->grand_total         = $grandTotal;
        $order->payment_status      = $request->payment_status;
        $order->payment_method      = $request->payment_method;
        $order->status              = $request->status;
        $order->user_id             = $request->user()->id;
        $order->save();

        foreach ($request->cart as $item) {
            $orderItem                      = new OrderItem();
            $orderItem->order_id            = $order->id;
            $orderItem->price               = $item['qty'] * $item['price'];
            $orderItem->unit_price          = $item['price'];
            $orderItem->qty                 = $item['qty'];
            $orderItem->product_id          = $item['product_id'];
            $orderItem->size                = $item['size'];
            $orderItem->name                = $item['title'];
            $orderItem->save();
        }

        return response()->json([
            'status'        => 200,
            'id'            => $order->id,
            'message'       => 'تم إنشاء الطلب بعد التحقق وتنظيف البيانات واحتساب الشحن تلقائيًا'
        ], 200);
    }

    public function createPaymentIntent(Request $request) {
        try {
            if ($request->amount > 0) {
                Stripe::setApiKey(env('STRIPE_SECRET_KEY'));
                $paymentIntent = PaymentIntent::create([
                    'amount'                        => $request->amount,
                    'currency'                      => 'USD',
                    'payment_method_types'          => ['card']
                ]);
                $clientSecret = $paymentIntent->client_secret;
                return response()->json([
                    'status'                => 200,
                    'clientSecret'          => $clientSecret
                ]);
            } else {
                return response()->json([
                    'status'        => 400,
                    'message'       => 'Amount must be greator than 0'
                ]);
            }

        } catch (\Exception $e) {
            return response()->json([
                'status'        => 500,
                'error'         => $e->getMessage()
            ]);
        }
    }

}
