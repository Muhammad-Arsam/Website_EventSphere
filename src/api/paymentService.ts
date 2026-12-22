import axios from 'axios';
import API from './api.config';
import { CheckoutStatus, PaymentSettings, PaymentSettingsRequest } from '@/types/payment.types';

// No token and no redirect to /signin: buyers are usually visitors.
const publicClient = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL, timeout: 15000 });

const toError = (error: unknown, fallback: string) =>
  new Error((axios.isAxiosError(error) && error.response?.data?.detail) || fallback);

const settingsUrl = (orgId: string, action: string) => `/api/organization/${orgId}/${action}`;

export const paymentService = {
  getStatus: async (tracker: string): Promise<CheckoutStatus> =>
    (await publicClient.get<CheckoutStatus>('/api/public/checkout/status', { params: { tracker } })).data,

  getSettings: async (orgId: string): Promise<PaymentSettings> => {
    try {
      return (await API.get<PaymentSettings>(settingsUrl(orgId, 'get-payment-settings'))).data;
    } catch (e) {
      throw toError(e, 'Could not load payment settings.');
    }
  },

  saveSettings: async (orgId: string, body: PaymentSettingsRequest): Promise<PaymentSettings> => {
    try {
      return (await API.put<PaymentSettings>(settingsUrl(orgId, 'save-payment-settings'), body)).data;
    } catch (e) {
      throw toError(e, 'Could not save payment settings.');
    }
  },

  removeSettings: async (orgId: string): Promise<void> => {
    try {
      await API.delete(settingsUrl(orgId, 'remove-payment-settings'));
    } catch (e) {
      throw toError(e, 'Could not remove payment settings.');
    }
  },
};
