import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const BASE_URL = 'https://sandbox.safaricom.co.ke';

@Injectable()
export class MpesaService {
  constructor(private config: ConfigService) {}

  async stkPush(phone: string, amount: number) {
    const shortcode = this.env('MPESA_SHORTCODE');
    const timestamp = new Date(Date.now() + 3 * 60 * 60 * 1000)
      .toISOString()
      .replace(/\D/g, '')
      .slice(0, 14);
    const password = Buffer.from(
      shortcode + this.env('MPESA_PASSKEY') + timestamp,
    ).toString('base64');

    const res = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${await this.getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: phone,
        PartyB: shortcode,
        PhoneNumber: phone,
        CallBackURL: `${this.env('MPESA_CALLBACK_URL')}/payments/callback/${this.env('MPESA_CALLBACK_SECRET')}`,
        AccountReference: 'AgriTrust',
        TransactionDesc: 'Repayment',
      }),
    });
    const data = (await res.json()) as {
      CheckoutRequestID?: string;
      errorMessage?: string;
    };
    if (!data.CheckoutRequestID) {
      throw new BadGatewayException(
        data.errorMessage ?? 'M-Pesa request failed',
      );
    }
    return data.CheckoutRequestID;
  }

  private async getToken() {
    const auth = Buffer.from(
      `${this.env('MPESA_CONSUMER_KEY')}:${this.env('MPESA_CONSUMER_SECRET')}`,
    ).toString('base64');
    const res = await fetch(
      `${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${auth}` } },
    );
    if (!res.ok) throw new BadGatewayException('M-Pesa login failed');
    const data = (await res.json()) as { access_token: string };
    return data.access_token;
  }

  private env(name: string) {
    return this.config.getOrThrow<string>(name);
  }
}
