/**
 * MESSAGE PROVIDER ABSTRACTION
 * This allows swapping between different SMS/WhatsApp providers (Twilio, Gupshup, etc.)
 */

export interface IMessageProvider {
    sendSMS(to: string, body: string): Promise<boolean>;
    sendWhatsApp(to: string, body: string): Promise<boolean>;
}

class MockMessageProvider implements IMessageProvider {
    async sendSMS(to: string, body: string): Promise<boolean> {
        console.log(`[MOCK SMS] To: ${to} | Body: ${body}`);
        return true;
    }

    async sendWhatsApp(to: string, body: string): Promise<boolean> {
        console.log(`[MOCK WhatsApp] To: ${to} | Body: ${body}`);
        return true;
    }
}

export class TwilioMessageProvider implements IMessageProvider {
    async sendSMS(to: string, body: string): Promise<boolean> {
        // Implementation for Twilio SMS
        console.log(`[Twilio SMS Stub] To: ${to} | Body: ${body}`);
        return true;
    }

    async sendWhatsApp(to: string, body: string): Promise<boolean> {
        // Implementation for Twilio WhatsApp
        console.log(`[Twilio WhatsApp Stub] To: ${to} | Body: ${body}`);
        return true;
    }
}

// Default to Mock for now, can be configured via env
export const messagingProvider: IMessageProvider = new MockMessageProvider();
