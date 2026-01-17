import { action } from "./_generated/server";
import { v } from "convex/values";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Use Gemini 2.0 Flash model
const MODEL_NAME = "gemini-3-flash-preview";

export const categorizeExpense = action({
    args: {
        payee: v.string(),
        description: v.optional(v.string()),
        amount: v.number(),
    },
    handler: async (ctx, args) => {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        const prompt = `You are an expense categorization assistant. Based on the following expense details, suggest a single category from this list:
- Travel
- Meals & Entertainment
- Office Supplies
- Software & Subscriptions
- Marketing
- Professional Services
- Utilities
- Rent
- Insurance
- Miscellaneous

Expense Details:
- Payee/Merchant: ${args.payee}
- Description: ${args.description || "Not provided"}
- Amount: $${args.amount}

Respond with ONLY the category name, nothing else.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    },
});

export const analyzeReceipt = action({
    args: {
        fileBase64: v.string(),
        mimeType: v.string(),
    },
    handler: async (ctx, args) => {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        const prompt = `You are a receipt/invoice/document analysis assistant. Analyze this document and extract the following information. Return ONLY a JSON object with these fields:

{
  "payee": "string - the merchant/store name or company",
  "amount": number - the total amount (just the number, no currency symbol),
  "date": "string - the date in YYYY-MM-DD format",
  "category": "string - one of: Travel, Meals & Entertainment, Office Supplies, Software & Subscriptions, Marketing, Professional Services, Utilities, Rent, Insurance, Miscellaneous",
  "description": "string - brief description of the purchase or service"
}

If you cannot determine a field, use null. Return ONLY the JSON object, no additional text.`;

        const filePart = {
            inlineData: {
                data: args.fileBase64,
                mimeType: args.mimeType,
            },
        };

        const result = await model.generateContent([prompt, filePart]);
        const response = await result.response;
        const text = response.text().trim();

        try {
            const jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(jsonText);
        } catch {
            return { error: "Failed to parse document", raw: text };
        }
    },
});

export const analyzeInvoice = action({
    args: {
        invoiceText: v.string(),
    },
    handler: async (ctx, args) => {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        const prompt = `You are an invoice analysis assistant. Extract key information from the following invoice text and return it as JSON:

Invoice Text:
${args.invoiceText}

Return a JSON object with these fields (use null if not found):
{
  "invoiceNumber": string or null,
  "customerName": string or null,
  "date": string (ISO format) or null,
  "dueDate": string (ISO format) or null,
  "totalAmount": number or null,
  "currency": string or null,
  "items": [{"description": string, "quantity": number, "unitPrice": number, "amount": number}] or []
}

Respond with ONLY the JSON object, no additional text.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonText = response.text().trim();

        try {
            return JSON.parse(jsonText);
        } catch {
            return { error: "Failed to parse invoice", raw: jsonText };
        }
    },
});

export const getFinancialInsights = action({
    args: {
        totalRevenue: v.number(),
        totalExpenses: v.number(),
        topExpenseCategories: v.array(v.object({
            category: v.string(),
            amount: v.number(),
        })),
        pendingInvoices: v.number(),
        recurringPayments: v.number(),
    },
    handler: async (ctx, args) => {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        const prompt = `You are a financial advisor assistant. Based on the following business financial summary, provide 3 brief, actionable insights:

Financial Summary:
- Total Revenue: $${args.totalRevenue}
- Total Expenses: $${args.totalExpenses}
- Net Profit: $${args.totalRevenue - args.totalExpenses}
- Pending Invoices Count: ${args.pendingInvoices}
- Monthly Recurring Payments: $${args.recurringPayments}
- Top Expense Categories: ${args.topExpenseCategories.map(c => `${c.category}: $${c.amount}`).join(", ")}

Provide exactly 3 short insights (1-2 sentences each) that would help the business owner. Format as a numbered list.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    },
});
