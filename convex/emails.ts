"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { Resend } from "resend";

const NOTIFY_EMAILS = [
  "lumioaiceo@gmail.com",
  "dbadodiya09@gmail.com",
];

export const sendNotification = action({
  args: {
    type: v.string(), // "expense" | "invoice" | "recurring"
    subject: v.string(),
    body: v.string(),
    amount: v.optional(v.number()),
    category: v.optional(v.string()),
    payee: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY;
    if (!apiKey) {
      console.error("RESEND_API_KEY not found");
      return { success: false, error: "Missing API key" };
    }

    const resend = new Resend(apiKey);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; border-radius: 12px 12px 0 0; }
            .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; }
            .badge { display: inline-block; padding: 4px 12px; background: ${args.type === 'expense' ? '#ef4444' : args.type === 'invoice' ? '#10b981' : '#f59e0b'}; color: white; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
            .amount { font-size: 32px; font-weight: 700; color: #111; margin: 16px 0; }
            .detail { background: white; padding: 16px; border-radius: 8px; margin: 12px 0; border: 1px solid #e2e8f0; }
            .footer { text-align: center; padding: 20px; color: #94a3b8; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 24px;">Flowly Finance</h1>
              <p style="margin: 8px 0 0; opacity: 0.9;">Team Notification</p>
            </div>
            <div class="content">
              <span class="badge">${args.type}</span>
              <h2 style="margin: 16px 0 8px;">${args.subject}</h2>
              ${args.amount ? `<div class="amount">$${args.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>` : ''}
              <div class="detail">
                <p style="margin: 0;">${args.body}</p>
                ${args.category ? `<p style="margin: 8px 0 0; color: #64748b;"><strong>Category:</strong> ${args.category}</p>` : ''}
                ${args.payee ? `<p style="margin: 8px 0 0; color: #64748b;"><strong>Payee:</strong> ${args.payee}</p>` : ''}
              </div>
              <p style="color: #64748b; font-size: 14px;">
                This is an automated notification from your Flowly Finance dashboard.
              </p>
            </div>
            <div class="footer">
              Flowly Finance &copy; 2026 | Powered by Convex
            </div>
          </div>
        </body>
      </html>
    `;

    const results = [];

    // For general notifications, send to team list
    for (const email of NOTIFY_EMAILS) {
      try {
        const result = await resend.emails.send({
          from: "Flowly Finance <noreply@cosauralabs.com>",
          to: email,
          subject: `[Flowly] ${args.subject}`,
          html: htmlContent,
        });
        results.push({ email, success: true, id: result.data?.id });
      } catch (error: any) {
        console.error(`Failed to send to ${email}:`, error);
        results.push({ email, success: false, error: error.message });
      }
    }

    return { success: true, results };
  },
});

export const sendInvoice = action({
  args: {
    invoiceNumber: v.string(),
    customerName: v.string(),
    amount: v.number(),
    dueDate: v.string(),
    invoiceUrl: v.string(), // Link to public invoice view if we had one, or just dashboard link
    toEmail: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY;
    if (!apiKey) return { success: false, error: "Missing API key" };
    const resend = new Resend(apiKey);

    const htmlContent = `
            <!DOCTYPE html>
            <html>
                <body style="font-family: sans-serif; line-height: 1.6; color: #333; background: #f4f4f5; padding: 40px 0;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px;">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <div style="width: 40px; height: 40px; background: #000; color: #fff; font-weight: bold; border-radius: 8px; line-height: 40px; margin: 0 auto 16px;">F</div>
                            <h2 style="margin: 0;">New Invoice from Flowly</h2>
                        </div>
                        
                        <div style="background: #f8fafc; padding: 24px; border-radius: 12px; margin-bottom: 24px;">
                            <p style="margin: 0; color: #64748b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Amount Due</p>
                            <h1 style="margin: 8px 0 0; font-size: 48px; letter-spacing: -0.02em;">$${args.amount.toFixed(2)}</h1>
                            <p style="margin: 8px 0 0; color: #64748b;">Due by ${args.dueDate}</p>
                        </div>

                        <p style="font-size: 16px; margin-bottom: 24px;">
                            Hello ${args.customerName},<br/><br/>
                            Here is invoice <strong>#${args.invoiceNumber}</strong>. Please find the details attached or click the button below to view it online.
                        </p>

                        <a href="${args.invoiceUrl}" style="display: block; width: 100%; padding: 16px 0; background: #000; color: #fff; text-decoration: none; text-align: center; border-radius: 8px; font-weight: 600; margin-bottom: 32px;">
                            View Invoice
                        </a>

                        <p style="color: #94a3b8; font-size: 14px; text-align: center; margin: 0;">
                            Flowly Finance Inc.<br/>
                            123 Business Street, San Francisco, CA
                        </p>
                    </div>
                </body>
            </html>
        `;

    // Send to provided email
    const sendTo = args.toEmail;

    try {
      await resend.emails.send({
        from: "Flowly Accounts <noreply@cosauralabs.com>",
        to: sendTo,
        subject: `Invoice #${args.invoiceNumber} from Flowly`,
        html: htmlContent,
      });
      return { success: true, emailSentTo: sendTo };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
});

export const sendRecurringReminder = action({
  args: {
    paymentName: v.string(),
    amount: v.number(),
    currency: v.string(),
    dueDate: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY;
    if (!apiKey) {
      console.error("RESEND_API_KEY not found");
      return { success: false, error: "Missing API key" };
    }

    const resend = new Resend(apiKey);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f59e0b; color: white; padding: 30px; border-radius: 12px 12px 0 0; }
            .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; }
            .amount { font-size: 32px; font-weight: 700; color: #111; margin: 16px 0; }
            .due-date { background: #fef3c7; padding: 16px; border-radius: 8px; margin: 12px 0; border: 1px solid #fcd34d; }
            .footer { text-align: center; padding: 20px; color: #94a3b8; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 24px;">⏰ Payment Reminder</h1>
            </div>
            <div class="content">
              <h2 style="margin: 0 0 8px;">${args.paymentName}</h2>
              <div class="amount">${args.currency}${args.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
              <div class="due-date">
                <strong>Due Date:</strong> ${args.dueDate}
              </div>
              <p style="color: #64748b; font-size: 14px;">
                This recurring payment is coming up. Please ensure sufficient funds are available.
              </p>
            </div>
            <div class="footer">
              Flowly Finance &copy; 2026 | Powered by Convex
            </div>
          </div>
        </body>
      </html>
    `;

    const results = [];

    for (const email of NOTIFY_EMAILS) {
      try {
        const result = await resend.emails.send({
          from: "Flowly Finance <noreply@cosauralabs.com>",
          to: email,
          subject: `[Flowly] Payment Reminder: ${args.paymentName}`,
          html: htmlContent,
        });
        results.push({ email, success: true, id: result.data?.id });
      } catch (error: any) {
        console.error(`Failed to send to ${email}:`, error);
        results.push({ email, success: false, error: error.message });
      }
    }

    return { success: true, results };
  },
});
