exports.handler = async (event) => {
  // শুধু POST অ্যালাউ করব
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ status: "error", message: "Method not allowed" }),
    };
  }

  const secret = process.env.AUTOMATION_SECRET;
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!secret || !webhookUrl) {
    return {
      statusCode: 500,
      body: JSON.stringify({ status: "error", message: "Server configuration error" }),
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");

    // Honeypot চেক (বট হলে সফল দেখিয়ে দিব)
    if (body.website) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "received",
          message: "Thank you. Your request has been received.",
        }),
      };
    }

    // n8n-এ ফরওয়ার্ড
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-automation-secret": secret,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));

    return {
      statusCode: response.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*", // প্রয়োজন হলে নির্দিষ্ট ডোমেইন দিন
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "error",
        message: "Something went wrong. Please try again later.",
      }),
    };
  }
};