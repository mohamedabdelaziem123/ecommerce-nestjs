import { BadRequestException, Injectable } from '@nestjs/common';
import type { Request } from 'express';

import { Stripe } from 'stripe';

@Injectable()
export class PaymentService {
  private stripe: Stripe;
  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET as string);
  }

  async checkOutSession({
    customer_email,
    discounts = [],
    metadata = {},
    line_items = [],
    cancel_url = process.env.CANCEL_URL,
    success_url = process.env.SUCCESS_URL,
    mode = 'payment',
  }: Stripe.Checkout.SessionCreateParams): Promise<
    Stripe.Response<Stripe.Checkout.Session>
  > {
    const session = await this.stripe.checkout.sessions.create({
      customer_email,
      discounts,
      metadata,

      line_items,
      cancel_url,
      success_url,
      mode,
    });

    return session;
  }

  async createCoupon({
    percent_off,
    duration,
    currency,
  }: Stripe.CouponCreateParams): Promise<Stripe.Response<Stripe.Coupon>> {
    const coupon = await this.stripe.coupons.create({
      percent_off,
      duration,
      currency,
    });

    return coupon;
  }

  async webhooks(req: Request) {
    const sig = req.headers['stripe-signature'];

    const event = this.stripe.webhooks.constructEvent(
      req.body,
      sig as string,
      process.env.STRIPE_WEBHOOK_SECRET as string,
    );

    if (event.type !== 'checkout.session.completed') {
      throw new BadRequestException('fail to checkout');
    }

    return event;
  }

  async confirmIntent(intentId: string) {
    const RetrivedIntent = await this.RetriveIntent(intentId);

    if (RetrivedIntent.status !== 'requires_confirmation') {
      throw new BadRequestException('fail to find the intent');
    }

    const confirmedIntent = await this.stripe.paymentIntents.confirm(intentId);

    return confirmedIntent;
  }

  async Refund(intentId: string): Promise<Stripe.Response<Stripe.Refund>> {
    const RetrivedIntent = await this.RetriveIntent(intentId);

    if (RetrivedIntent.status !== 'succeeded') {
      throw new BadRequestException('fail to find the intent');
    }

    const refund = await this.stripe.refunds.create({
      payment_intent: intentId,
    });

    return refund;
  }

  async RetriveIntent(
    intentId: string,
  ): Promise<Stripe.Response<Stripe.PaymentIntent>> {
    const RetrivedIntent = await this.stripe.paymentIntents.retrieve(intentId);

    console.log(RetrivedIntent);

    return RetrivedIntent;
  }
  async createpaymentMethod(
    data: Stripe.PaymentMethodCreateParams,
  ): Promise<Stripe.Response<Stripe.PaymentMethod>> {
    const paymentMethod = await this.stripe.paymentMethods.create(data);

    return paymentMethod;
  }
  async createpaymentIntent(
    data: Stripe.PaymentIntentCreateParams,
  ): Promise<Stripe.Response<Stripe.PaymentIntent>> {
    const Intent = await this.stripe.paymentIntents.create(data);

    return Intent;
  }
}
