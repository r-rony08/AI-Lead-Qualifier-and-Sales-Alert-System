exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "error", message: "Method not allowed" }),
    };
  }

  const secret = process.env.AUTOMATION_SECRET;
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!secret || !webhookUrl) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "error",
        message: "Server configuration error",
        missing: {
          AUTOMATION_SECRET: !secret,
          N8N_WEBHOOK_URL: !webhookUrl,
        },
      }),
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");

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

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-automation-secret": secret,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          status: "error",
          message: data.message || "Upstream workflow error",
        }),
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        status: "received",
        message: data.message || "Thank you. Your request has been received.",
      }),
    };
  } catch (error) {
    // n8n-এ রিকোয়েস্ট পাঠানোর পর AI প্রসেসিংয়ে বেশি সময় লাগলে timeout হতে পারে
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return {
        statusCode: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          status: "received",
          message: "Thank you. Your request has been received.",
        }),
      };
    }

    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        status: "error",
        message: "Function error: " + error.message,
      }),
    };
  }
};