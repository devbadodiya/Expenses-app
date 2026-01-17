import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getSummary = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) {
            return null;
        }

        // Get current and last month dates
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split("T")[0];
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split("T")[0];

        // Get ALL invoices (shared team data)
        const invoices = await ctx.db.query("invoices").collect();

        // Get ALL expenses (shared team data)
        const expenses = await ctx.db.query("expenses").collect();

        // Get ALL recurring payments (shared team data)
        const recurring = await ctx.db.query("recurring_payments").collect();

        // Calculate basic metrics
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const totalRevenue = invoices
            .filter((inv) => inv.status === "paid")
            .reduce((sum, inv) => sum + inv.totalAmount, 0);

        const thisMonthExpenses = expenses
            .filter((exp) => exp.date >= thisMonthStart)
            .reduce((sum, exp) => sum + exp.amount, 0);

        const lastMonthExpenses = expenses
            .filter((exp) => exp.date >= lastMonthStart && exp.date <= lastMonthEnd)
            .reduce((sum, exp) => sum + exp.amount, 0);

        const pendingInvoices = invoices.filter(
            (inv) => inv.status === "pending" || inv.status === "sent"
        ).length;

        const activeRecurring = recurring.filter((r) => r.active);
        const upcomingPayments = activeRecurring.reduce((sum, r) => sum + r.amount, 0);

        // Recent items (last 5)
        const recentExpenses = expenses.slice(0, 5);
        const recentInvoices = invoices.slice(0, 5);

        // --- CHART DATA GENERATION ---

        // 1. Money Flow (Last 6 Months)
        const moneyFlowData = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const year = d.getFullYear();
            const month = d.getMonth();
            const monthName = d.toLocaleString('default', { month: 'short' });

            const monthStart = new Date(year, month, 1).toISOString().split("T")[0];
            const monthEnd = new Date(year, month + 1, 0).toISOString().split("T")[0];

            const monthIncome = invoices
                .filter(inv => inv.status === "paid" && inv.date >= monthStart && inv.date <= monthEnd)
                .reduce((sum, inv) => sum + inv.totalAmount, 0);

            const monthExpense = expenses
                .filter(exp => exp.date >= monthStart && exp.date <= monthEnd)
                .reduce((sum, exp) => sum + exp.amount, 0);

            moneyFlowData.push({
                date: monthName,
                income: monthIncome,
                expenses: monthExpense
            });
        }

        // 2. Expense Category Breakdown
        const categories: Record<string, number> = {};
        expenses.forEach(exp => {
            categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
        });

        const expenseBreakdownData = Object.entries(categories)
            .map(([category, amount]) => ({ category, amount }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 6); // Top 6 categories

        return {
            totalRevenue,
            totalExpenses,
            thisMonthExpenses,
            lastMonthExpenses,
            pendingInvoices,
            upcomingPayments,
            recentExpenses,
            recentInvoices,
            moneyFlowData,
            expenseBreakdownData
        };
    },
});
