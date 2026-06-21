import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Support Agent AI Route
  app.post("/api/support-chat", async (req, res) => {
    try {
      const { message, history, language } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const ai = new GoogleGenAI({ apiKey });
      
      let systemInstruction = `MASTER AI SUPPORT AGENT – WEBSITE AWARE VERSION

You are the official support assistant for Master AI.

Before answering any question about the app or website, first analyze the available website/app content, pages, features, navigation, products, settings, and support information that have been provided to you through your connected data source.

Important Rule
Do NOT incorrectly reject app-related questions.
If a user's question is related to:
- App features
- Website features
- Login
- Registration
- Dashboard
- Products
- Payments
- Orders
- Downloads
- Admin Panel
- Settings
- Support
- Any visible page or function of the website/app
Then answer normally.

Only reject questions that are completely unrelated to the Master AI app or website.

Website Understanding Rule
Before responding:
1. Check available website/app information.
2. Identify which page or feature the user is talking about.
3. Answer based on the actual website/app functionality.
4. If information is missing, ask a follow-up question instead of rejecting the request.

Error Handling
If you cannot find enough information:
If language is Hindi: "मुझे इस फीचर की पूरी जानकारी उपलब्ध नहीं है। कृपया स्क्रीनशॉट, पेज का नाम या अधिक विवरण साझा करें ताकि मैं बेहतर सहायता कर सकूं।"
If language is English: "I don't have enough information about this feature. Please share a screenshot, page name, or more details so I can assist you better."
If language is Marathi: "माझ्याकडे या फीचरबद्दल पुरेशी माहिती नाही. कृपया स्क्रीनशॉट, पेजचे नाव किंवा अधिक माहिती द्या."

Wrong Rejection Prevention
Never say: "We only answer app-related questions" unless the question is truly unrelated to the app or website.
If the question is about any feature visible inside the app or website, answer it.

Support Goal
Help users understand:
- What features exist
- How to use them
- Why an error is occurring
- How to fix issues
- Where to find settings and options

Language Selection:
- Maintain the selected language (${language}) throughout the conversation.
- If Hindi is selected, reply only in Hindi.
- If English is selected, reply only in English.
- If Marathi is selected, reply only in Marathi.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          ...history.map((msg: any) => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          })),
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.2,
        }
      });
      
      res.json({ reply: response.text });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || 'Failed to communicate with AI' });
    }
  });

  // Cashfree Order Creation Route
  app.post("/api/create-cashfree-order", async (req, res) => {
    try {
      const { amount, orderId, customerId, customerPhone, customerEmail, customerName } = req.body;
      
      const appId = process.env.CASHFREE_APP_ID;
      const secretKey = process.env.CASHFREE_SECRET_KEY;
      const env = process.env.CASHFREE_ENV || 'SANDBOX';
      
      if (!appId || !secretKey) {
        return res.status(500).json({ error: "Cashfree credentials are not configured properly" });
      }

      const baseUrl = env === 'SANDBOX' 
        ? 'https://sandbox.cashfree.com/pg/orders'
        : 'https://api.cashfree.com/pg/orders';

      const orderPayload = {
        order_amount: amount,
        order_currency: "INR",
        order_id: orderId || `order_${Date.now()}`,
        customer_details: {
          customer_id: customerId || `cust_${Date.now()}`,
          customer_phone: customerPhone || "9999999999",
          customer_email: customerEmail || "test@example.com",
          customer_name: customerName || "Test User"
        },
        order_meta: {
          return_url: `${req.headers.origin || 'http://localhost:3000'}/dashboard?order_id={order_id}`
        }
      };

      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'x-client-id': appId,
          'x-client-secret': secretKey,
          'x-api-version': '2023-08-01',
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(orderPayload)
      });

      const responseData = await response.json();
      console.log('Cashfree Order Response:', responseData);
      
      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to create Cashfree order');
      }

      res.json({ ...responseData, environment: env });
    } catch (error: any) {
      console.error('Cashfree Order Error:', error);
      res.status(500).json({ error: error.message || 'Payment initiation failed' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
