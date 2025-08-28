<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::with('items.product')
            ->select(
                'id',
                'name',
                'email',
                'mobile',
                'state',
                'city',
                'grand_total',
                'subtotal',
                'discount',
                'shipping',
                'status',
                'payment_status',
                'created_at'
            )
            ->orderBy('created_at', 'DESC')
            ->get();

        return response()->json([
            'status'        => 200,
            'data'          => $orders
        ], 200);
    }

    public function detail($id)
    {
        $order = Order::with('items.product')->find($id);

        if (!$order) {
            return response()->json([
                'status'        => 404,
                'message'       => 'Order not found',
                'data'          => []
            ], 404);
        }

        return response()->json([
            'status'        => 200,
            'data'          => $order
        ], 200);
    }
    public function updateOrder($id, Request $request)
    {
        $request->validate([
            'status'                => 'required|in:pending,shipped,delivered,canceled',
            'payment_status'        => 'required|in:paid,unpaid'
        ]);

        $order = Order::find($id);

        if (!$order) {
            return response()->json([
                'status'            => 404,
                'message'           => 'Order not found.'
            ], 404);
        }

        $statusMapping = [
            'pending'           => 'قيد المراجعة',
            'shipped'           => 'تم الشحن',
            'delivered'         => 'تم التسليم',
            'canceled'          => 'ملغي'
        ];

        $paymentStatusMapping = [
            'paid'              => 'مدفوع',
            'unpaid'            => 'غير مدفوع'
        ];

        $order->status                      = $statusMapping[$request->status] ?? $request->status;
        $order->payment_status              = $paymentStatusMapping[$request->payment_status] ?? $request->payment_status;
        $order->save();

        return response()->json([
            'status'            => 200,
            'message'           => 'Order updated successfully.',
            'data'              => $order->load('items.product')
        ], 200);
    }
}
